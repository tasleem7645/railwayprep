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
  process.env.VERCEL_GIT_COMMIT_SHA ||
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
    rollupOptions: {
      output: {
        manualChunks(id) {
          if (id.includes('node_modules')) {
            if (id.includes('@supabase/')) return 'vendor-supabase';
            if (id.includes('lucide-react')) return 'vendor-lucide';
            if (id.includes('katex')) return 'vendor-katex';
            if (id.includes('react-dom') || id.includes('/react/')) return 'vendor-react';
            return 'vendor-misc';
          }
          if (id.includes('preload-helper')) return 'vendor-react';
          if (id.includes('/src/data/ntpcUgTestsData')) return 'data-tests-ntpc-ug';
          if (id.includes('/src/data/ntpcGrad2024TestsData')) return 'data-tests-ntpc-g24';
          if (id.includes('/src/data/ntpcGradTestsData')) return 'data-tests-ntpc-g25';
          if (
            id.includes('/src/data/mockTestData') ||
            id.includes('/src/data/groupDTestsData') ||
            id.includes('/src/data/tech3TestsData') ||
            id.includes('/src/data/tradeTestsData')
          ) {
            return 'data-tests-core';
          }
          if (id.includes('/src/data/maths/ch')) return 'data-maths-chapters';
          if (id.includes('/src/data/railwaySyllabusData')) return 'data-syllabus';
          if (id.includes('/src/data/cheatsheetsData')) return 'data-cheatsheets';
          if (id.includes('/src/data/studyGuidesData')) return 'data-guides';
          if (id.includes('/src/data/repeatedPyqsBankData') || id.includes('/src/data/pyqWeightageStatsData')) {
            return 'data-pyq-bank';
          }
          if (id.includes('/src/components/QuestionContentRenderer') || id.includes('/src/utils/mathParser')) {
            return 'math-renderer';
          }
          if (id.includes('/src/components/ncert/NcertProReader')) return 'ncert-reader';
          if (id.includes('/src/components/maths/')) return 'labs-maths';
          if (
            id.includes('/src/data/ncert/ncertCatalog') ||
            id.includes('/src/data/maths/mathsCatalog') ||
            id.includes('/src/data/seoExpansionData') ||
            id.includes('/src/data/trafficToolsData') ||
            id.includes('/src/utils/cutoffCalculator') ||
            id.includes('/src/utils/pyqHelper') ||
            id.includes('/src/utils/ncertDataHelper')
          ) {
            return 'catalog-shared';
          }
          return undefined;
        },
      },
    },
  },
});
