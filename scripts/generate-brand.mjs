import fs from 'node:fs/promises';
import { Buffer } from 'node:buffer';
import sharp from 'sharp';

await fs.mkdir('assets/brand', { recursive: true });
const mark = `<g fill="none" stroke="#E3CD91" stroke-linecap="round" stroke-linejoin="round"><path stroke-width="12" d="M256 178C220 150 177 144 132 151V319C176 311 218 320 256 347C294 320 336 311 380 319V151C335 144 292 150 256 178Z"/><path stroke-width="9" d="M256 184V341M158 184C185 182 212 190 230 201M158 219C185 217 212 225 230 236M282 201C300 190 327 182 354 184M282 236C300 225 327 217 354 219"/><path stroke-width="4" opacity=".55" d="M256 90L284 118L324 118L324 146M188 146L188 118L228 118Z M256 418L228 390H188V362M324 362V390H284Z"/></g>`;
for (const [name, size, bg, inset] of [['icon',1024,true,0],['adaptive-icon',1024,false,55],['splash',512,false,0]]) {
  const svg=`<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="0 0 512 512">${bg?'<rect width="512" height="512" fill="#123F35"/>':''}<g transform="translate(${inset} ${inset}) scale(${(512-2*inset)/512})">${mark}</g></svg>`;
  await sharp(Buffer.from(svg)).png().toFile(`assets/brand/${name}.png`);
}
