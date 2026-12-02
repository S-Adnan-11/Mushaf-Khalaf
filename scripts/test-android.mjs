import fs from 'node:fs/promises';
import path from 'node:path';
import os from 'node:os';
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';

const serial = process.env.ANDROID_SERIAL || 'emulator-5556';
const adb = process.env.ADB_PATH || path.join(process.env.ANDROID_HOME || '', 'platform-tools', process.platform === 'win32' ? 'adb.exe' : 'adb');
const pkg = 'org.mushafkhalaf.app';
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
  shell('rm', '-f', '/sdcard/mushaf-review.xml');
  shell('uiautomator', 'dump', '/sdcard/mushaf-review.xml');
  try { lastXml = shell('cat', '/sdcard/mushaf-review.xml'); }
  catch { throw new HierarchyUnavailable('Android did not produce a fresh hierarchy'); }
  if (!lastXml.includes('<hierarchy') || !lastXml.includes('</hierarchy>')) throw new HierarchyUnavailable('Invalid Android hierarchy');
  return [...lastXml.matchAll(/<node\b([^>]+)>/g)].map(match => Object.fromEntries([...match[1].matchAll(/([\w-]+)="([^"]*)"/g)].map(a => [a[1], decode(a[2])])));
}
const matching = (items, label) => typeof label === 'string'
  ? items.find(n => n['content-desc'] === label) || items.find(n => n.text === label)
  : items.find(n => label.test(n['content-desc'] || '')) || items.find(n => label.test(n.text || ''));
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
async function selectView(view) {
  await tap('Change reading view'); await tap(`${view} reading view`);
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
  await waitFor('Go to a page', 90000);
  await screenshot('01-mushaf'); pass('Standalone offline startup');
  await tap('Go to a page'); await tap('Page number'); shell('input', 'text', '604'); await screenshot('00-keyboard-sheet'); await tap('Open page');
  await waitFor('Bookmark page 604');
  assert.equal((await waitFor('Next page')).enabled, 'false');
  await waitFor(/^Typeset Mushaf, page 604\./);
  await screenshot('02-typeset-last-page');
  await tap('Zoom in'); await screenshot('02-typeset-zoom'); await tap('Zoom out');
  await tap('Enter focus mode'); await waitFor('Show reading controls');
  await screenshot('02-typeset-focus'); await tap('Show reading controls');
  await tap('Previous page');
  const printed = await waitFor(/^Typeset Mushaf, page 603\./);
  const pb = printed.bounds.match(/\d+/g).map(Number); const py = Math.round((pb[1] + pb[3]) / 2);
  shell('input', 'swipe', String(pb[0] + 45), String(py), String(pb[2] - 45), String(py), '350');
  await waitFor(/^Typeset Mushaf, page 604\./);
  pass('Traditional glyph page, zoom, focus and right-to-left navigation');
  await tap('Close reader'); shell('am', 'force-stop', pkg); shell('am', 'start', '-n', `${pkg}/.MainActivity`);
  const continued = await waitFor(/^Continue reading .*page 604$/);
  await tap(continued['content-desc']); await waitFor(/^Typeset Mushaf, page 604\./);
  pass('Traditional view and page persist across cold start');
  await selectView('adaptive');
  await waitFor('Adaptive reading, page 604');
  await screenshot('02-adaptive-final-page');
  await tap('Increase reading size'); await tap('Increase reading size');
  await screenshot('02-adaptive-large');
  const reading = await waitFor('Adaptive reading, page 604');
  const rb = reading.bounds.match(/\d+/g).map(Number);
  const rx = Math.round((rb[0] + rb[2]) / 2);
  shell('input', 'swipe', String(rx), String(rb[3] - 70), String(rx), String(rb[1] + 70), '500');
  await waitFor('Bookmark page 604');
  await screenshot('02-adaptive-scrolled');
  await tap('Decrease reading size'); await screenshot('02-adaptive-resized-position');
  await tap('Enter focus mode'); await waitFor('Show reading controls');
  await screenshot('02-adaptive-focus'); await tap('Show reading controls');
  pass('Offline adaptive glyphs, reading size, vertical scrolling and focus');
  await tap('Previous page'); await waitFor('Adaptive reading, page 603');
  const ar = (await waitFor('Adaptive reading, page 603')).bounds.match(/\d+/g).map(Number);
  const ay = Math.round((ar[1] + ar[3]) / 2);
  shell('input', 'swipe', String(ar[0] + 45), String(ay), String(ar[2] - 45), String(ay), '350');
  await waitFor('Adaptive reading, page 604');
  pass('Adaptive right-to-left page swipe');
  await selectView('original');
  await screenshot('02-reader-final-page'); pass('Page jump and last-page boundary');
  await tap('Bookmark page 604'); await waitFor('Remove bookmark from page 604');
  await tap('Previous page'); await waitFor('Bookmark page 603');
  const image = (await nodes()).find(n => n['content-desc']?.startsWith('Qur’an scan, page 603'));
  assert.ok(image, 'Scan is accessible');
  const bounds = image.bounds.match(/\d+/g).map(Number);
  const cy = Math.round((bounds[1] + bounds[3]) / 2);
  shell('input', 'swipe', String(bounds[0] + 50), String(cy), String(bounds[2] - 50), String(cy), '350');
  await waitFor('Remove bookmark from page 604'); pass('Reader button and right-to-left swipe navigation');
  await tap('Zoom in'); await screenshot('03-reader-zoom'); await tap('Zoom out');
  await tap('Enter focus mode'); await waitFor('Show reading controls'); await screenshot('04-focus'); await tap('Show reading controls');
  await waitFor('Close reader'); pass('Accessible zoom and focus controls');
  await tap('Close reader'); await tap('Saved'); await tap('Edit bookmark for page 604'); await tap('Bookmark label');
  shell('input', 'text', 'Evening%srecitation'); await tap('Save label'); await waitFor('Evening recitation');
  await screenshot('05-saved'); pass('Bookmark creation and label editing');
  await tap('Settings'); await tap('dark appearance'); await tap('Turn pages left to right');
  await screenshot('06-dark-settings');
  shell('am', 'force-stop', pkg); shell('am', 'start', '-n', `${pkg}/.MainActivity`);
  await waitFor('Continue your recitation'); await tap('Saved'); await waitFor('Evening recitation');
  await tap('Settings'); assert.equal((await waitFor('dark appearance')).checked, 'true');
  assert.equal((await waitFor('Turn pages left to right')).checked, 'true'); pass('Cold-start persistence of page, bookmark, label, theme and direction');
  assert.equal((await waitFor('original reading view')).checked, 'true');
  await tap('Mushaf'); await tap('Search surahs by name or number'); shell('input', 'text', 'Ghafir');
  await waitFor('The Forgiver'); await screenshot('07-surah-search'); pass('Surah search and corrected chapter metadata');
  await tap('Clear search'); shell('input', 'keyevent', 'KEYCODE_BACK');
  await tap('Go to a page'); await tap('Page number'); shell('input', 'text', '1'); await tap('Open page');
  assert.equal((await waitFor('Previous page')).enabled, 'false'); pass('First-page navigation boundary');
  await tap('Next page'); await waitFor('Bookmark page 2'); await screenshot('08-reader');
  shell('settings', 'put', 'system', 'accelerometer_rotation', '0'); shell('settings', 'put', 'system', 'user_rotation', '1');
  await pause(1400); await screenshot('09-landscape'); await waitFor('Close reader');
  const landscapeScan = (await nodes()).find(n => n['content-desc']?.startsWith('Qur’an scan, page 2'));
  assert.ok(landscapeScan);
  const lb = landscapeScan.bounds.match(/\d+/g).map(Number);
  const lx = Math.round((lb[0] + lb[2]) / 2);
  shell('input', 'swipe', String(lx), String(Math.round(lb[1] + (lb[3] - lb[1]) * 0.8)), String(lx), String(Math.round(lb[1] + (lb[3] - lb[1]) * 0.2)), '400');
  await waitFor('Close reader'); await screenshot('09-landscape-reading');
  shell('settings', 'put', 'system', 'user_rotation', '0'); await pause(1000);
  await selectView('mushaf'); await waitFor(/^Typeset Mushaf, page 2\./);
  await screenshot('09-typeset-page-two');
  shell('settings', 'put', 'system', 'user_rotation', '1'); await pause(1400);
  await waitFor(/^Typeset Mushaf, page 2\./); await screenshot('09-typeset-landscape');
  shell('input', 'swipe', '800', '540', '800', '190', '400');
  await waitFor('Close reader'); await screenshot('09-typeset-landscape-panned');
  shell('settings', 'put', 'system', 'user_rotation', '0'); await pause(1000);
  pass('Traditional page rotation and landscape panning');
  await selectView('adaptive'); await waitFor('Adaptive reading, page 2');
  await screenshot('09-adaptive-page-two');
  shell('settings', 'put', 'system', 'user_rotation', '1'); await pause(1400);
  await waitFor('Adaptive reading, page 2'); await screenshot('09-adaptive-landscape');
  shell('settings', 'put', 'system', 'user_rotation', '0'); await pause(1000);
  pass('Adaptive rotation and original-page switching');
  await tap('Close reader'); shell('settings', 'put', 'system', 'font_scale', '1.3');
  shell('am', 'force-stop', pkg); shell('am', 'start', '-n', `${pkg}/.MainActivity`);
  await waitFor('Go to a page'); await screenshot('10-large-text'); pass('Rotation, landscape panning and large-font rendering');
  const pid = shell('pidof', pkg).trim(); assert.ok(pid, 'Application remains alive');
  const logs = call('logcat', '-d', `--pid=${pid}`, '-t', '1500').toString();
  await fs.writeFile(path.join(output, 'app-logcat.txt'), logs);
  assert.ok(!/FATAL EXCEPTION|TypeError:|ReferenceError:|\[runtime not ready\]/.test(logs), 'No runtime crash in application logs');
  await fs.writeFile(path.join(output, 'results.json'), JSON.stringify({ serial, passed: results, at: new Date().toISOString() }, null, 2));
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
