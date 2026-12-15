import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// base './' lets the built site run from any path, for example GitHub Pages
export default defineConfig({ base: './', plugins: [react()] });
