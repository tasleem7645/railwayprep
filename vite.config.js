import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';
import fs from 'node:fs';
import path from 'node:path';

// Permanent instant-update system: every build gets a unique id. The same id
// is compiled into the JS bundle (__RP_BUILD_ID__), written to
// dist/version.json, stamped into index.html and into the service worker
// cache name. The running app polls /version.json (no-store); any mismatch
// means a newer deploy is live and the client refreshes itself.
const commitSha =
  process.env.CF_PAGES_COMMIT_SHA ||
  process.env.GITHUB_SHA ||
  '';
const BUILD_ID = `${commitSha ? commitSha.slice(0, 8) + '-' : ''}${Date.now().toString(36)}`;
const BUILT_AT = new Date().toISOString();

function buildVersionPlugin() {
  return {
    name: 'rp-build-version',
    transformIndexHtml(html) {
      return html.replace(
        '<meta name="theme-color"',
        `<meta name="rp-build" content="${BUILD_ID}" />\n    <meta name="theme-color"`
      );
    },
    generateBundle() {
      this.emitFile({
        type: 'asset',
        fileName: 'version.json',
        source: JSON.stringify({ version: BUILD_ID, builtAt: BUILT_AT }) + '\n',
      });
    },
    closeBundle() {
      // Stamp the build id into the copied service worker so every deploy
      // ships a byte-different sw.js with a fresh cache name; activation
      // purges every older shell cache.
      try {
        const swPath = path.resolve('dist/sw.js');
        if (fs.existsSync(swPath)) {
          const sw = fs.readFileSync(swPath, 'utf8').replaceAll('__RP_BUILD_ID__', BUILD_ID);
          fs.writeFileSync(swPath, sw);
        }
      } catch {}
    },
  };
}

export default defineConfig({
  plugins: [react(), tailwindcss(), buildVersionPlugin()],
  define: {
    __RP_BUILD_ID__: JSON.stringify(BUILD_ID),
  },
  server: {
    host: '0.0.0.0',
    port: 3000,
  },
  build: {
    // Skip console gzip-size calculation across 500+ test-data chunks so
    // Cloudflare Pages builds never OOM during "computing gzip size..."
    // (zero impact on output files or live edge Brotli/gzip compression).
    reportCompressedSize: false,
    rollupOptions: {
      maxParallelFileOps: 2,
      output: {
        manualChunks(id) {
          // Only vendor chunks are forced. Forcing app/data modules into
          // named chunks made Rollup hoist shared code into them, which
          // pulled KaTeX, the NCERT reader and PYQ data banks into the
          // homepage's initial preload list (~1.6 MB). Natural splitting
          // keeps route-only code in lazy chunks.
          if (id.includes('node_modules')) {
            if (id.includes('@supabase/')) return 'vendor-supabase';
            if (id.includes('katex')) return 'vendor-katex';
            if (id.includes('react-dom') || id.includes('/react/')) return 'vendor-react';
            // lucide-react + small misc deps split naturally per route
            // (SEO Batch 8): forcing them into upfront vendor chunks made
            // every landing page preload icons only lazy views use.
            return undefined;
          }
          if (id.includes('preload-helper')) return 'vendor-react';
          return undefined;
        },
      },
    },
  },
});
