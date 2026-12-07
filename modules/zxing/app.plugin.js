const { withPodfile } = require('expo/config-plugins')

const POD = "  pod 'zxing-cpp', :podspec => '../modules/zxing/vendor/zxing-cpp.podspec'\n"

module.exports = (config) =>
  withPodfile(config, (mod) => {
    const { contents } = mod.modResults
    if (!contents.includes("pod 'zxing-cpp'")) {
      const updated = contents.replace(/^\s*use_expo_modules!.*\n/m, (line) => line + POD)
      if (updated === contents) throw new Error('zxing: could not find use_expo_modules! in the Podfile')
      mod.modResults.contents = updated
    }
    return mod
  })
