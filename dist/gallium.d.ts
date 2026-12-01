// Types for the browser script (dist/gallium.js), which sets window.Gallium. Copied to dist/gallium.d.ts by the build.
import type * as GalliumModule from './index.js';

declare global {
  interface Window {
    Gallium: typeof GalliumModule;
  }
  /** The browser script's global. */
  const Gallium: typeof GalliumModule;
}

export {};
