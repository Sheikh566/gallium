import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// @sheikh566/gallium is linked from the repo root (file:../..), so its dist would otherwise
// pick up the root's own copy of React. dedupe makes everything share this app's React.
export default defineConfig({
  plugins: [react()],
  resolve: { dedupe: ['react', 'react-dom'] },
  server: { port: 5174 }
});
