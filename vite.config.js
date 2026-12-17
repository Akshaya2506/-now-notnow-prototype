import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// base: './' makes the build work on GitHub Pages under /now-notnow-ai-prototype/
export default defineConfig({
  plugins: [react()],
  base: './',
});
