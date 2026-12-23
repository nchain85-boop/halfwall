import { defineConfig } from 'vite';

// Relative paths, so the site works from any folder.
export default defineConfig({ base: './', build: { rollupOptions: { input: { index: 'index.html', studio: 'studio.html' } } } });
