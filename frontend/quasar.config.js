/* eslint-env node */

/*
 * This file runs in a Node context (it has webpack's Node runtime and its
 * modules are loaded with CommonJS).
 *
 * https://webpack.js.org/api/node/
 */

module.exports = function (ctx) {
  return {
    boot: [],

    css: ['app.scss'],

    extras: [
      'material-icons',
      'material-icons-outlined',
      'roboto-font',
    ],

    build: {
      vueRouterMode: 'history',

      extendViteConf(viteConf) {
        viteConf.optimizeDeps = viteConf.optimizeDeps || {}
        viteConf.optimizeDeps.exclude = ['@stripe/stripe-js']
      },

      vitePlugins: [
        // [
        //   '@rollup/plugin-dynamic-import-vars',
        //   {
        //     warnOnError: true
        //   }
        // ]
      ]
    },

    devServer: {
      open: true,
      port: 8080,
      proxy: {
        '/api': {
          target: 'http://localhost:8000',
          changeOrigin: true,
        },
      },
    },

    framework: {
      config: {},
      iconSet: 'material-icons',
      plugins: [],
    },

    animations: [],

    pwa: {
      workboxMode: 'generateSW',
      injectPwaMetaTags: true,
      swFilename: 'sw.js',
      manifestFilename: 'manifest.json',
      useCredentialsForManifestTag: false,
      // useFilenameHashes: true,
      // extendGenerateSWOptions (cfg) {}
      // extendInjectManifestOptions (cfg) {},
      // extendManifestJson (json) {}
      // extendPWACustomSWCode (code) {}
    },

    cordova: {},

    capacitor: {
      hideSplashscreen: true,
    },

    ssr: {
      // ssrPwaHtmlFilename: 'offline.html',

      // extendSSRWebserverConf (esbuildConf) {},
      // extendPackageJson (json) {},

      pwa: false,

      // manualStoreHydration: true,
      // manualPostHydrationTrigger: true,

      prodPort: 3000,
      middlewares: [
        'render',
        // 'static',
        // 'compression'
      ],
    },

    // Full list of options: https://quasar.dev/quasar-cli-vite/developing-cordova-apps/configuring-cordova
    // Full list of options: https://quasar.dev/quasar-cli-vite/developing-capacitor-apps/configuring-capacitor
    // Full list of options: https://quasar.dev/quasar-cli-vite/developing-pwa/configuring-pwa

    // Full list of options: https://quasar.dev/quasar-cli-vite/developing-ssr/configuring-ssr

    // Full list of options: https://quasar.dev/quasar-cli-vite/quasar-config-js
  }
}
