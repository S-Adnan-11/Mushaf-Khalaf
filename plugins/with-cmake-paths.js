const { withProjectBuildGradle } = require('expo/config-plugins');

// Keep native object filenames below Windows path limits, including in dependencies.
module.exports = function withCmakePaths(config) {
  return withProjectBuildGradle(config, result => {
    const marker = '// Mushaf: bounded native object paths';
    if (!result.modResults.contents.includes(marker)) {
      const literalPath = value => value?.replace(/\\/g, '/').replace(/'/g, "\\'");
      const staging = literalPath(process.env.MUSHAF_NATIVE_BUILD_ROOT);
      const ninja = literalPath(process.env.MUSHAF_NINJA_PATH);
      const block = `\n${marker}
subprojects { subproject ->
  ['com.android.library', 'com.android.application'].each { pluginId ->
    subproject.plugins.withId(pluginId) {
      subproject.android.defaultConfig.externalNativeBuild.cmake.arguments.add('-DCMAKE_OBJECT_PATH_MAX=240')
      ${ninja ? `subproject.android.defaultConfig.externalNativeBuild.cmake.arguments.add('-DCMAKE_MAKE_PROGRAM=${ninja}')` : ''}
      ${staging ? `subproject.android.externalNativeBuild.cmake.buildStagingDirectory = new File('${staging}', subproject.name)` : ''}
    }
  }
}
`;
      result.modResults.contents = result.modResults.contents.replace('apply plugin: "expo-root-project"', block + '\napply plugin: "expo-root-project"');
    }
    return result;
  });
};
