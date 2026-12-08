const { withXcodeProject } = require('expo/config-plugins')

const SETTINGS = {
  DEAD_CODE_STRIPPING: 'YES',
  LLVM_LTO: 'YES_THIN',
  GCC_OPTIMIZATION_LEVEL: 's',
  SWIFT_COMPILATION_MODE: 'wholemodule',
  SWIFT_OPTIMIZATION_LEVEL: '"-Osize"',
  STRIP_SWIFT_SYMBOLS: 'YES',
}

module.exports = (config) =>
  withXcodeProject(config, (mod) => {
    for (const entry of Object.values(mod.modResults.pbxXCBuildConfigurationSection())) {
      if (entry.name === 'Release' && entry.buildSettings?.PRODUCT_NAME) Object.assign(entry.buildSettings, SETTINGS)
    }
    return mod
  })
