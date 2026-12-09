import { defineConfig } from 'cf/config';

export default defineConfig({
  worker: {
    name: 'galliumui',
    compatibilityDate: '2026-12-09',
    domains: ['galliumui.dev', 'www.galliumui.dev'],
  },
});
