import { defineConfig, type Plugin } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';

// GitHub Pages serves the app from /co-d-e/. Locally it runs from /.
const base = process.env.GITHUB_PAGES ? '/co-d-e/' : '/';

/** The pre-written content uses absolute '/assets/…' paths; prefix them with the base at build time. */
function assetBase(): Plugin {
  return {
    name: 'asset-base',
    transform(code, id) {
      if (base === '/' || !id.includes('/src/content/')) return null;
      return { code: code.replace(/(['"`])\/assets\//g, `$1${base}assets/`), map: null };
    },
  };
}

export default defineConfig({
  base,
  plugins: [react(), tailwindcss(), assetBase()],
});
