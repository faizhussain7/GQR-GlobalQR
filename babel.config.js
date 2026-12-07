module.exports = function (api) {
  api.cache(true);
  // babel-preset-expo adds the Reanimated/Worklets plugin itself
  return { presets: ['babel-preset-expo'] };
};
