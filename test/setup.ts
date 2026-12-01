// jsdom lacks the browser APIs the renderer and Dialog lean on. These stand-ins are just enough for behaviour tests.
import '@testing-library/jest-dom/vitest';

// The SSR test runs in Node, with no window at all.
if (typeof window !== 'undefined') {
  // matchMedia: nothing matches (no reduced motion, light scheme). Tests that need a match stub it themselves.
  if (!window.matchMedia) {
    window.matchMedia = (query: string) => ({
      matches: false, media: query, onchange: null,
      addEventListener() {}, removeEventListener() {}, addListener() {}, removeListener() {}, dispatchEvent: () => false
    }) as unknown as MediaQueryList;
  }

  class NoopObserver {
    observe() {}
    unobserve() {}
    disconnect() {}
    takeRecords() { return []; }
  }
  (globalThis as any).IntersectionObserver ??= NoopObserver;
  (globalThis as any).ResizeObserver ??= NoopObserver;

  // <dialog>: jsdom has the element but not showModal() or close().
  const D = HTMLDialogElement.prototype as any;
  if (!D.showModal) {
    D.showModal = function (this: HTMLDialogElement) { this.setAttribute('open', ''); };
    D.show = D.showModal;
    D.close = function (this: HTMLDialogElement) {
      if (!this.hasAttribute('open')) return;
      this.removeAttribute('open');
      this.dispatchEvent(new Event('close'));
    };
  }
}
