const { defineConfig } = require('@zto/zmi')

module.exports = defineConfig({
  appId: 'road-network-collector-h5',
  presets: require.resolve('@zto/zmi-presets-h5'),
  sso: false,
  adapter: {
    enabled: true,
  },
  zcat: {
    autoTrace: true,
  },
  layout: true, // 启用ZMI框架内置的布局
  firstScreenSkeleton: true, // 开启首屏骨架屏
})
