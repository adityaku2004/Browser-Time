import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import fs from 'fs';
import path from 'path';
import { defineConfig } from 'vite';

function githubPagesFallbackPlugin(outDir: string) {
  return {
    name: 'github-pages-spa-fallback',
    closeBundle() {
      const indexFile = path.join(outDir, 'index.html');
      const notFoundFile = path.join(outDir, '404.html');
      const noJekyllFile = path.join(outDir, '.nojekyll');

      if (fs.existsSync(indexFile)) {
        fs.copyFileSync(indexFile, notFoundFile);
      }
      fs.writeFileSync(noJekyllFile, '');
    },
  };
}

export default defineConfig(() => {
  const outDir = path.resolve(__dirname, 'docs-dist');

  return {
    root: path.resolve(__dirname, 'docs-site'),
    base: process.env.DOCS_BASE_PATH || './',
    plugins: [react(), tailwindcss(), githubPagesFallbackPlugin(outDir)],
    resolve: {
      alias: {
        '@docs': path.resolve(__dirname, 'docs'),
        '@site': path.resolve(__dirname, 'docs-site/src'),
      },
    },
    build: {
      outDir,
      emptyOutDir: true,
      rollupOptions: {
        output: {
          manualChunks: {
            'react-vendor': ['react', 'react-dom', 'react-dom/client'],
            'icons-vendor': ['lucide-react'],
          },
        },
      },
    },
    server: {
      hmr: process.env.DISABLE_HMR !== 'true',
      watch: process.env.DISABLE_HMR === 'true' ? null : {},
    },
  };
});
