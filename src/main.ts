import AnunciosWidget from './AnunciosWidget.svelte';
import { mount, unmount } from 'svelte';

/**
 * mountAnuncios
 *
 * Federation entry point — default export consumed by the Angular shell's
 * AnunciosSvelteComponent via loadRemoteModule({ remoteName: 'mfe-svelte', exposedModule: './Component' }).
 *
 * @param el - The host HTMLElement to mount the Svelte component into.
 * @returns A cleanup function that unmounts the component when called.
 */
export default function mountAnuncios(el: HTMLElement): () => void {
  const instance = mount(AnunciosWidget, { target: el });
  return () => unmount(instance);
}

// Standalone dev mode — mount into #root or #app when running via `npm run dev`
if (typeof document !== 'undefined') {
  const devRoot = document.getElementById('root') ?? document.getElementById('app');
  if (devRoot) {
    mountAnuncios(devRoot);
  }
}
