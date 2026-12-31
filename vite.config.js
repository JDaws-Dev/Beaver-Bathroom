import { defineConfig } from 'vite';
import { releaseAssets } from './scripts/release-assets.mjs';

export default defineConfig({
  plugins: [
    {
      name: 'travel-stop',
      config() {
        return { build: { copyPublicDir: false } };
      },
      generateBundle() {
        for (const [fileName, source] of releaseAssets()) {
          this.emitFile({ type: 'asset', fileName, source });
        }
      },
      transformIndexHtml: {
        order: 'pre',
        async handler(html, context) {
          if (!context.filename.endsWith('/index.html')) return html;
          const { readFile } = await import('node:fs/promises');
          return readFile(new URL('./blitz.html', import.meta.url), 'utf8');
        },
      },
    },
  ],
  // Use root path for Vercel, subdirectory for GitHub Pages
  base: process.env.VERCEL ? '/' : '/Beaver-Bathroom/',
});
