const fs = require('fs');
const path = require('path');

const baseDir = path.join(__dirname, 'quran_pages');
const outputFile = path.join(__dirname, 'imageMap.js');

let output = `// Auto-generated image map\nexport const imageMap = {\n`;

fs.readdirSync(baseDir).forEach((surahNumber) => {
  const surahDir = path.join(baseDir, surahNumber);
  if (!fs.statSync(surahDir).isDirectory()) return;

  fs.readdirSync(surahDir).forEach((filename) => {
    const match = filename.match(/-(\d+)\.jpg$/);
    if (!match) return;

    const pageNumber = match[1];
    const key = `${surahNumber}-${pageNumber}`;
    const relativePath = `./quran_pages/${surahNumber}/${filename}`.replace(/\\/g, '/');
    output += `  '${key}': require('${relativePath}'),\n`;
  });
});

output += `};\n`;

fs.writeFileSync(outputFile, output, 'utf8');
console.log(`✅ imageMap.js has been generated with all required paths.`);
