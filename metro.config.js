const { getDefaultConfig } = require('expo/metro-config');

const config = getDefaultConfig(__dirname);
const existing = config.resolver.blockList;
config.resolver.blockList = [
  ...(existing ? Array.isArray(existing) ? existing : [existing] : []),
  /[\\/]\.local[\\/]/,
  /[\\/]artifacts[\\/]/,
  /[\\/]quran_pages[\\/]/,
];
config.maxWorkers = 2;
module.exports = config;
