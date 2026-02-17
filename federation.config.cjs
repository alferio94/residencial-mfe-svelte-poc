const { withNativeFederation, shareAll } = require('@softarc/native-federation/build');

/**
 * Native Federation config for residencial-mfe-svelte-poc (Svelte 5).
 *
 * Svelte has no shared singleton counterpart in the Angular shell, so we do
 * NOT share it — it gets bundled inside the exposed './Component' chunk.
 * This avoids resolution mismatches between the esbuild adapter and the
 * shell's @softarc/native-federation-runtime 3.x.
 *
 * The Angular shell loads this remote via:
 *   loadRemoteModule({ remoteName: 'mfe-svelte', exposedModule: './Component' })
 */
module.exports = withNativeFederation({
  name: 'mfe-svelte',

  exposes: {
    './Component': './src/main.ts',
  },

  shared: {},
});
