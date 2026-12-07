import '@testing-library/jest-dom/vitest';

if (typeof window !== 'undefined') {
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
