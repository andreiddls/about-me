import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { execSync } from 'node:child_process';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

function runPrerender() {
  execSync('node scripts/prerender.js', {
    cwd: __dirname,
    stdio: 'inherit',
  });
}

function prerenderPlugin() {
  return {
    name: 'prerender-html',
    buildStart() {
      runPrerender();
    },
    configureServer(server) {
      runPrerender();
      for (const target of ['data', 'index.template.html', 'cv.template.html', 'sc_platform.template.html', 'scripts']) {
        server.watcher.add(path.join(__dirname, target));
      }
      server.watcher.on('change', (file) => {
        if (/[\\/](data[\\/].*\.json|[^\\/]+\.template\.html|scripts[\\/](prerender|i18n)\.js)$/.test(file)) {
          runPrerender();
        }
      });
    },
  };
}

export default defineConfig({
  plugins: [prerenderPlugin(), react()],
  base: './',
  build: {
    rollupOptions: {
      input: {
        main: 'index.html',
        cv: 'cv.html',
        sc_platform: 'sc_platform.html',
        noverdo: 'noverdo.html',
        tatevi: 'tatevi.html',
        main_de: 'index.de.html',
        cv_de: 'cv.de.html',
        sc_platform_de: 'sc_platform.de.html',
        noverdo_de: 'noverdo.de.html',
        tatevi_de: 'tatevi.de.html',
      },
    },
  },
});