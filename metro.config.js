const { getDefaultConfig, mergeConfig } = require('@react-native/metro-config');
const { withSentryConfig } = require('@sentry/react-native/metro');

/**
 * Metro configuration
 * https://reactnative.dev/docs/metro
 *
 * @type {import('@react-native/metro-config').MetroConfig}
 */
const config = {
  resolver: {
    blockList: [
      /.*\/android\/.*/,
      /.*\/ios\/.*/,
    ],
  },
};

// Sentry stamps each bundle with a debug ID so crashes match the right source map
module.exports = withSentryConfig(mergeConfig(getDefaultConfig(__dirname), config));
