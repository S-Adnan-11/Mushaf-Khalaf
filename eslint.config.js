const { defineConfig } = require('eslint/config');
const expoConfig = require('eslint-config-expo/flat');

module.exports = defineConfig([
  expoConfig,
  { ignores: ['.local/**', 'artifacts/**', 'android/**', 'ios/**', 'src/data/pageAssets.ts', 'src/data/glyphPageAssets.ts', 'screens/**', 'App.js', 'imageMap.js'] },
]);
