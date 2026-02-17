import { defineConfig } from 'vite';
import { svelte } from '@sveltejs/vite-plugin-svelte';

/**
 * Vite config for residencial-mfe-svelte-poc.
 *
 * Dev mode:  `npm run dev` — mounts AnunciosWidget directly into #app via src/main.ts.
 *
 * Production build: `npm run build` → runs build.mjs (native federation with esbuild adapter).
 * This produces dist/remoteEntry.json compatible with @angular-architects/native-federation 21.x
 * used by the residencial-shell.
 */
export default defineConfig({
  plugins: [svelte()],
  server: {
    port: 4205,
    cors: true,
  },
  preview: {
    port: 4205,
    cors: true,
  },
});
