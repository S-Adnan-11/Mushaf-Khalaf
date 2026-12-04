import fs from 'node:fs/promises';
import path from 'node:path';
import os from 'node:os';
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';

const serial = process.env.ANDROID_SERIAL || 'emulator-5556';
const adb = process.env.ADB_PATH || path.join(process.env.ANDROID_HOME || '', 'platform-tools', process.platform === 'win32' ? 'adb.exe' : 'adb');
const pkg = 'org.mushafkhalaf.app';
const hierarchyPath = '/data/local/tmp/mushaf-review.xml';
const output = process.env.MUSHAF_REVIEW_OUTPUT
  ? path.resolve(process.env.MUSHAF_REVIEW_OUTPUT)
  : await fs.mkdtemp(path.join(os.tmpdir(), 'mushaf-android-'));
const call = (...args) => execFileSync(adb, ['-s', serial, ...args], { timeout: 60000, maxBuffer: 8 * 1024 * 1024, stdio: ['ignore', 'pipe', 'pipe'] });
const shell = (...args) => call('shell', ...args).toString();
const pause = ms => new Promise(resolve => setTimeout(resolve, ms));
const decode = s => s.replace(/&quot;/g, '"').replace(/&apos;/g, "'").replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>');
let lastXml = '';
class HierarchyUnavailable extends Error {}
async function nodes() {
  shell('rm', '-f', hierarchyPath);
  shell('uiautomator', 'dump', hierarchyPath);
  try { lastXml = shell('cat', hierarchyPath); }
  catch { throw new HierarchyUnavailable('Android did not produce a fresh hierarchy'); }
  if (!lastXml.includes('<hierarchy') || !lastXml.includes('</hierarchy>')) throw new HierarchyUnavailable('Invalid Android hierarchy');
  const items = [...lastXml.matchAll(/<node\b([^>]+)>/g)].map(match => Object.fromEntries([...match[1].matchAll(/([\w-]+)="([^"]*)"/g)].map(a => [a[1], decode(a[2])])));
  const fullscreenTip = items.some(n => n.text === 'Viewing full screen');
  const acknowledge = fullscreenTip && items.find(n => n.text === 'Got it');
  if (acknowledge) {
    const b = acknowledge.bounds.match(/\d+/g).map(Number);
    shell('input', 'tap', String(Math.round((b[0] + b[2]) / 2)), String(Math.round((b[1] + b[3]) / 2)));
    await pause(350);
    return nodes();
  }
  return items;
}
const area = node => { const b = node.bounds.match(/-?\d+/g).map(Number); return Math.max(0, b[2] - b[0]) * Math.max(0, b[3] - b[1]); };
const matching = (items, label) => {
  const matches = field => items.filter(n => typeof label === 'string' ? n[field] === label : label.test(n[field] || ''));
  const described = matches('content-desc');
  return (described.length ? described : matches('text')).sort((a, b) => area(a) - area(b))[0];
};
async function waitFor(label, timeout = 45000) {
  const until = Date.now() + timeout;
  do {
    try {
      const item = matching(await nodes(), label);
      if (item) return item;
    } catch (error) { if (!(error instanceof HierarchyUnavailable)) throw error; }
    await pause(500);
  } while (Date.now() < until);
  throw Error(`UI label not found: ${label}`);
}
async function tap(label) {
  let item = await waitFor(label);
  let b = item.bounds.match(/-?\d+/g).map(Number);
  for (let attempt = 0; b[3] - b[1] < 32 && attempt < 6; attempt++) {
    const scroll = (await nodes()).filter(n => n.scrollable === 'true')
      .map(n => n.bounds.match(/-?\d+/g).map(Number)).find(r => r[3] - r[1] > 100);
    assert.ok(scroll, `No scrollable view can reveal ${label}`);
    const x = Math.round((scroll[0] + scroll[2]) / 2);
    const nearTop = scroll[1] + 100; const nearBottom = scroll[3] - 100;
    const below = b[1] >= scroll[3];
    shell('input', 'swipe', String(x), String(below ? nearBottom : nearTop), String(x), String(below ? nearTop : nearBottom), '400');
    item = await waitFor(label); b = item.bounds.match(/-?\d+/g).map(Number);
  }
  assert.ok(b[2] > b[0] && b[3] - b[1] >= 32, `${label} must be visible before tapping`);
  shell('input', 'tap', String(Math.round((b[0] + b[2]) / 2)), String(Math.round((b[1] + b[3]) / 2)));
  await pause(350);
}
async function screenshot(name) {
  await pause(500);
  await fs.writeFile(path.join(output, `${name}.png`), call('exec-out', 'screencap', '-p'));
}
async function revealSheetItem(label) {
  for (let attempt = 0; attempt < 8; attempt++) {
    const items = await nodes(), item = matching(items, label);
    if (item) { const b = item.bounds.match(/\d+/g).map(Number); if (b[3] - b[1] >= 32) return; }
    const scroll = items.find(n => n.scrollable === 'true');
    assert.ok(scroll, `A scrollable sheet must reveal ${label}`);
    const b = scroll.bounds.match(/\d+/g).map(Number), x = Math.round((b[0] + b[2]) / 2);
    shell('input', 'swipe', String(x), String(b[3] - 80), String(x), String(b[1] + 80), '400');
    await pause(350);
  }
  throw Error(`Sheet item is not reachable: ${label}`);
}
async function controls() {
  if (!matching(await nodes(), 'Close reader')) await tap(/^Typeset Mushaf, page \d+\./);
  await waitFor('Close reader');
}
async function adjust(label) {
  await controls(); await tap('Reading options'); await tap(label);
  if (matching(await nodes(), 'Close dialog')) await tap('Close dialog');
}
async function jumpPage(number) {
  const current = (await nodes()).find(n => /^Typeset Mushaf, page |^Loading Mushaf, page /.test(n['content-desc'] || ''));
  if (current) { await controls(); await tap(/^Page \d+ of 604\. Go to page$/); }
  else await tap('Go to a page');
  await tap('Page number'); shell('input', 'text', String(number)); await tap('Open page');
}
const results = [];
const pass = label => { results.push(label); console.log(`PASS ${label}`); };
assert.ok(serial.startsWith('emulator-'), 'Acceptance automation is restricted to virtual devices.');
assert.equal(shell('getprop', 'ro.kernel.qemu').trim(), '1', 'A virtual Android device is required.');
await fs.mkdir(output, { recursive: true });
const originalScale = shell('settings', 'get', 'system', 'font_scale').trim();
const originalRotation = shell('settings', 'get', 'system', 'user_rotation').trim();
const originalAutoRotation = shell('settings', 'get', 'system', 'accelerometer_rotation').trim();
try {
  if (process.argv.includes('--reset')) shell('pm', 'clear', pkg);
  shell('svc', 'wifi', 'disable'); shell('svc', 'data', 'disable');
  shell('input', 'keyevent', 'KEYCODE_WAKEUP'); shell('wm', 'dismiss-keyguard');
  shell('am', 'start', '-n', `${pkg}/.MainActivity`);
  await waitFor('Go to a page', 90000); await screenshot('01-mushaf'); pass('Standalone offline startup');
  await jumpPage(604); await waitFor(/^Typeset Mushaf, page 604\./); await screenshot('02-full-page-604');
  const quietBounds = (await waitFor(/^Typeset Mushaf, page 604\./)).bounds;
  await controls(); assert.equal((await waitFor('Next page')).enabled, 'false');
  assert.ok(area(await waitFor(/^Typeset Mushaf, page 604\./)) < area({ bounds: quietBounds }), 'Fullscreen gives the page the space occupied by normal controls');
  await tap('Reading options');
  assert.ok(!(await nodes()).some(n => /reading view$/.test(n['content-desc'] || '') || /Large text|Lettering size/.test(n.text || '')), 'Reading options contain no alternate views');
  await tap('Close dialog');
  await adjust('Zoom in'); await screenshot('03-zoom'); await adjust('Zoom out');
  await tap('Enter focus mode');
  assert.equal((await waitFor(/^Typeset Mushaf, page 604\./)).bounds, quietBounds, 'Fullscreen restores the complete page viewport');
  assert.ok(!matching(await nodes(), 'Close reader') && !matching(await nodes(), 'Next page'), 'Fullscreen contains only the reading surface');
  await screenshot('04-focus');
  const cutoutOverlay = 'com.android.internal.display.cutout.emulation.tall';
  if (shell('cmd', 'overlay', 'list').includes(`[ ] ${cutoutOverlay}`)) {
    try {
      shell('cmd', 'overlay', 'enable', '--user', '0', cutoutOverlay); await pause(1200);
      const withCutout = await waitFor(/^Typeset Mushaf, page 604\./);
      assert.ok(withCutout.bounds.match(/\d+/g).map(Number)[1] > quietBounds.match(/\d+/g).map(Number)[1], 'Fullscreen keeps reading below the display cutout');
      assert.ok(!matching(await nodes(), 'Close reader'), 'The cutout inset does not restore reader bars');
      await screenshot('04-focus-cutout'); pass('Fullscreen display-cutout safe area');
    } finally { shell('cmd', 'overlay', 'disable', '--user', '0', cutoutOverlay); await pause(1200); }
  } else console.log('SKIP display-cutout fixture is unavailable or already enabled');
  await controls();
  pass('Page-only fullscreen, normal controls, accessible zoom and fullscreen transitions');
  await tap('Previous page');
  const page603 = await waitFor(/^Typeset Mushaf, page 603\./);
  const b = page603.bounds.match(/\d+/g).map(Number), y = Math.round((b[1] + b[3]) / 2);
  shell('input', 'swipe', String(b[0] + 45), String(y), String(b[2] - 45), String(y), '350');
  await waitFor(/^Typeset Mushaf, page 604\./); pass('Prepared right-to-left page swipe and last-page boundary');
  await tap('Close reader'); shell('am', 'force-stop', pkg); shell('am', 'start', '-n', `${pkg}/.MainActivity`);
  const continued = await waitFor(/^Continue reading .*page 604$/); await tap(continued['content-desc']);
  await waitFor(/^Typeset Mushaf, page 604\./); await controls(); pass('Page survives cold start in the single Mushaf reader');
  await tap('Bookmark page 604'); await waitFor('Remove bookmark from page 604');
  await tap('Close reader'); await tap('Saved'); await tap('Edit bookmark for page 604'); await tap('Bookmark label');
  shell('input', 'text', 'Evening%srecitation'); await tap('Save label'); await waitFor('Evening recitation'); await screenshot('06-saved');
  pass('Bookmark creation and label editing');
  await tap('Settings'); await tap('dark appearance'); await tap('Turn pages left to right'); await screenshot('07-settings');
  shell('am', 'force-stop', pkg); shell('am', 'start', '-n', `${pkg}/.MainActivity`); await waitFor('Continue your recitation');
  await tap('Saved'); await waitFor('Evening recitation'); await tap('Settings');
  assert.equal((await waitFor('dark appearance')).checked, 'true');
  assert.equal((await waitFor('Turn pages left to right')).checked, 'true');
  assert.ok(!(await nodes()).some(n => /reading view$/.test(n['content-desc'] || '')), 'Settings contain no reading-view picker');
  pass('Cold-start persistence of bookmark, label, theme and reading direction');
  await tap('Mushaf'); await tap('Search surahs by name or number'); shell('input', 'text', 'Ghafir');
  await waitFor('The Forgiver'); await screenshot('08-search'); await tap('Clear search'); shell('input', 'keyevent', 'KEYCODE_BACK');
  pass('Surah search and corrected metadata');
  await jumpPage(1); await waitFor(/^Typeset Mushaf, page 1\./); await controls();
  assert.equal((await waitFor('Previous page')).enabled, 'false'); await screenshot('09-opening-1');
  await tap('Next page'); await waitFor(/^Typeset Mushaf, page 2\./); await screenshot('09-opening-2');
  await tap('Next page'); await waitFor(/^Typeset Mushaf, page 3\./);
  const p3 = (await waitFor(/^Typeset Mushaf, page 3\./)).bounds.match(/\d+/g).map(Number), p3y = Math.round((p3[1] + p3[3]) / 2);
  shell('input', 'swipe', String(p3[2] - 45), String(p3y), String(p3[0] + 45), String(p3y), '350');
  await waitFor(/^Typeset Mushaf, page 4\./); pass('Opening pages, first-page boundary and left-to-right swipe preference');
  await jumpPage(515); await waitFor(/^Typeset Mushaf, page 515\./); await screenshot('10-shared-page');
  shell('settings', 'put', 'system', 'accelerometer_rotation', '0'); shell('settings', 'put', 'system', 'user_rotation', '1');
  await pause(1400); const landscape = await waitFor(/^Typeset Mushaf, page 515\./); await screenshot('10-landscape');
  const lb = landscape.bounds.match(/\d+/g).map(Number), lx = Math.round((lb[0] + lb[2]) / 2);
  shell('input', 'swipe', String(lx), String(lb[3] - 40), String(lx), String(lb[1] + 40), '500');
  await waitFor(/^Typeset Mushaf, page 515\./); await screenshot('10-landscape-panned');
  shell('settings', 'put', 'system', 'user_rotation', '0'); await pause(1000); await waitFor(/^Typeset Mushaf, page 515\./);
  pass('Shared-surah page, rotation and landscape vertical panning');
  await tap('Close reader'); shell('settings', 'put', 'system', 'font_scale', '1.5'); await pause(900);
  await tap('Settings'); await screenshot('12-large-system-text');
  for (let i = 0; i < 6 && !matching(await nodes(), 'A guide to reading'); i++) {
    const scroll = (await nodes()).find(n => n.scrollable === 'true'); assert.ok(scroll, 'Settings must remain scrollable');
    const bounds = scroll.bounds.match(/\d+/g).map(Number), x = Math.round((bounds[0] + bounds[2]) / 2);
    shell('input', 'swipe', String(x), String(bounds[3] - 100), String(x), String(bounds[1] + 100), '400');
  }
  await tap('A guide to reading'); await screenshot('12-help-large-text'); await tap('Close dialog');
  pass('Large system text and reading guidance');
  await tap('About app'); await waitFor('Mushaf Khalaf app logo'); await screenshot('13-about-app');
  await revealSheetItem('Developer');
  assert.ok(!(await nodes()).some(n => /Made for quiet|Large text/.test(n.text || '')), 'Retired copy is absent');
  for (const [name, url] of [['GitHub', 'https://github.com/S-Adnan-11'], ['Website', 'https://s-adnan.dev']]) {
    await revealSheetItem(`S. Adnan, ${name}, opens in browser`);
    await tap(`S. Adnan, ${name}, opens in browser`); await pause(800);
    const activity = shell('dumpsys', 'activity', 'activities');
    assert.ok(activity.includes(url), `${name} must open the correct browser URL`);
    await fs.writeFile(path.join(output, `link-${name.toLowerCase()}.txt`), activity);
    shell('input', 'keyevent', 'KEYCODE_BACK'); await waitFor('About app');
  }
  await tap('Close dialog'); pass('About app, developer links and external browser intents');
  const pid = shell('pidof', pkg).trim(); assert.ok(pid, 'Application remains alive');
  const logs = call('logcat', '-d', `--pid=${pid}`, '-t', '1500').toString();
  await fs.writeFile(path.join(output, 'app-logcat.txt'), logs);
  assert.ok(!/FATAL EXCEPTION|TypeError:|ReferenceError:|\[runtime not ready\]/.test(logs), 'No runtime crash in application logs');
  await fs.writeFile(path.join(output, 'results.json'), JSON.stringify({ results, serial, package: pkg, completedAt: new Date().toISOString() }, null, 2));
  console.log(`${results.length} Android journeys passed. Screenshots: ${output}`);
} catch (error) {
  await fs.writeFile(path.join(output, 'failure.xml'), lastXml);
  await screenshot('failure').catch(() => {});
  throw error;
} finally {
  shell('settings', 'put', 'system', 'font_scale', originalScale === 'null' ? '1.0' : originalScale);
  shell('settings', 'put', 'system', 'user_rotation', originalRotation === 'null' ? '0' : originalRotation);
  shell('settings', 'put', 'system', 'accelerometer_rotation', originalAutoRotation === 'null' ? '1' : originalAutoRotation);
}
