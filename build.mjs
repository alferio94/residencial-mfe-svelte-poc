/**
 * build.mjs
 *
 * Custom build script for residencial-mfe-svelte-poc using @softarc/native-federation
 * with the esbuild adapter.
 *
 * Produces dist/remoteEntry.json compatible with @angular-architects/native-federation 21.x
 * used by the residencial-shell.
 *
 * The Svelte component is compiled with esbuild via the svelte/vite plugin — esbuild
 * handles .svelte files natively through its transform pipeline after we register the
 * svelte-plugin for esbuild.
 *
 * Usage: node build.mjs
 */

import { createRequire } from 'module';
import { fileURLToPath } from 'url';
import path from 'path';
import fs from 'fs';

const require = createRequire(import.meta.url);
const __dirname = path.dirname(fileURLToPath(import.meta.url));

const {
  setBuildAdapter,
  buildForFederation,
  loadFederationConfig,
  getExternals,
  setLogLevel,
} = require('@softarc/native-federation/build');

const { createEsBuildAdapter } = require('@softarc/native-federation-esbuild');

// Configure log level
setLogLevel('info');

// esbuild plugin to compile .svelte files at build time
const sveltePlugin = {
  name: 'svelte-esbuild',
  setup(build) {
    // Intercept .svelte file imports
    build.onLoad({ filter: /\.svelte$/ }, async (args) => {
      const { compile } = await import('svelte/compiler');
      const source = fs.readFileSync(args.path, 'utf8');

      const { js, warnings } = compile(source, {
        filename: args.path,
        generate: 'client',
        css: 'injected',
        dev: false,
      });

      for (const w of warnings) {
        console.warn('[svelte]', w.message);
      }

      return {
        contents: js.code,
        loader: 'js',
      };
    });
  },
};

// Set the esbuild adapter with Svelte support
setBuildAdapter(
  createEsBuildAdapter({
    plugins: [sveltePlugin],
    loader: {
      '.ts': 'ts',
      '.js': 'js',
      '.css': 'text',
    },
  })
);

// All paths (outputPath, federationConfig, tsConfig) must be relative to workspaceRoot
// because @softarc/native-federation does path.join(workspaceRoot, path) internally.
const outputPath = 'dist';
const absoluteOutputPath = path.join(__dirname, outputPath);

// Ensure output directory exists
if (!fs.existsSync(absoluteOutputPath)) {
  fs.mkdirSync(absoluteOutputPath, { recursive: true });
}

const fedOptions = {
  workspaceRoot: __dirname,
  outputPath,
  federationConfig: 'federation.config.cjs',
  tsConfig: 'tsconfig.json',
  verbose: false,
  watch: false,
  dev: false,
};

console.log('[mfe-svelte] Loading federation config...');
const config = await loadFederationConfig(fedOptions);

console.log('[mfe-svelte] Resolving externals...');
const externals = getExternals(config);

console.log('[mfe-svelte] Building federation artefacts...');
await buildForFederation(config, fedOptions, externals);

console.log('[mfe-svelte] Build complete. Output: dist/remoteEntry.json');
