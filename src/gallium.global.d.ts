import type * as GalliumModule from './index.js';

declare global {
  interface Window {
    Gallium: typeof GalliumModule;
  }
  /** The browser script's global. */
  const Gallium: typeof GalliumModule;
}

export {};
