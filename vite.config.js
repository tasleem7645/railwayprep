import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';

export default defineConfig({
  plugins: [react(), tailwindcss()],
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
