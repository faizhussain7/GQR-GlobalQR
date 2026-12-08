const { getDefaultConfig } = require('expo/metro-config')

const config = getDefaultConfig(__dirname)

// Release bundles drop debug logging. Warnings and errors stay.
config.transformer.minifierConfig = {
  ...config.transformer.minifierConfig,
  compress: {
    ...config.transformer.minifierConfig?.compress,
    pure_funcs: ['console.log', 'console.info', 'console.debug', 'console.trace'],
  },
}

// Load modules when first used. Expo advises this only together with tree shaking (see .env).
config.transformer.getTransformOptions = async () => ({
  transform: { experimentalImportSupport: true, inlineRequires: true },
})

module.exports = config
