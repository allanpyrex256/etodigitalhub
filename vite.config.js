import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { resolve } from 'node:path';

export default defineConfig({
  base: './',
  plugins: [react()],
  build: {
    rollupOptions: {
      input: {
        main: resolve(__dirname, 'index.html'),
        services: resolve(__dirname, 'services.html'),
        about: resolve(__dirname, 'about.html'),
        contact: resolve(__dirname, 'contact.html'),
        industries: resolve(__dirname, 'industries.html'),
        work: resolve(__dirname, 'work.html'),
        process: resolve(__dirname, 'process.html'),
        stack: resolve(__dirname, 'stack.html'),
        startProject: resolve(__dirname, 'start-project.html'),
        websiteDevelopmentUganda: resolve(__dirname, 'services/website-development-uganda/index.html'),
        appDevelopmentUganda: resolve(__dirname, 'services/app-development-uganda/index.html'),
        softwareDevelopmentUganda: resolve(__dirname, 'services/software-development-uganda/index.html'),
      },
    },
  },
});
