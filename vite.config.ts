import { defineConfig } from "vite";
import react from "@vitejs/plugin-react-swc";
import path from "path";
import { discoveryVitePlugin } from "./src/lib/discovery/discoveryVitePlugin";

// https://vitejs.dev/config/
export default defineConfig(({ mode }) => ({
  base: '/',
  server: {
    host: "0.0.0.0",
    port: 8080,
    watch: {
      ignored: [
        '**/.git/**',
        '**/dist/**',
        '**/dist-external/**',
        '**/reports/**',
        '**/docs/**',
        '**/backlink-engine/**',
        '**/android/**',
        '**/ios/**',
        '**/chrome-extension/**',
        '**/apps/**',
        '**/scratch/**',
        '**/scripts/**',
        '**/node_modules/**',
      ],
    },
  },
  plugins: [
    react(),
  ],
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "./src"),
      "fs": path.resolve(__dirname, "./src/lib/social-marketing/utils/browserFs.ts"),
      "path": path.resolve(__dirname, "./src/lib/social-marketing/utils/browserPath.ts"),
      "child_process": path.resolve(__dirname, "./src/lib/social-marketing/utils/browserChildProcess.ts"),
      "crypto": path.resolve(__dirname, "./src/lib/social-marketing/utils/browserCrypto.ts"),
    },
    dedupe: ["react", "react-dom", "react/jsx-runtime", "react/jsx-dev-runtime"],
  },
  define: {
    global: "globalThis",
  },
  optimizeDeps: {
    entries: ['index.html'],
    include: [
      'react',
      'react-dom',
      'react-dom/client',
      'react/jsx-runtime',
      'react/jsx-dev-runtime',
      'react-router-dom',
      '@tanstack/react-query',
      'lucide-react',
      'react-markdown',
      '@radix-ui/react-tooltip',
      '@radix-ui/react-popover',
      '@radix-ui/react-dialog',
      '@radix-ui/react-tabs',
      '@radix-ui/react-avatar',
      '@radix-ui/react-dropdown-menu',
      'clsx',
      'tailwind-merge',
    ],
  },
  esbuild: {
    drop: mode === 'production' ? ['console', 'debugger'] : [],
    legalComments: 'none',
  },
  build: {
    emptyOutDir: false,
    rollupOptions: {
      output: {
        manualChunks: (id) => {
          // 1. Vite internal helpers, dynamic import preloader, and synthetic modules
          // MUST ALWAYS be placed into core vendor first to prevent vendor subchunks
          // (like jspdf-vendor) from stealing __vitePreload.
          if (id.includes('vite/') || id.includes('commonjsHelpers') || id.startsWith('\0')) {
            return 'vendor';
          }
          // 2. High-volume static education catalog (isolated from core application)
          if (id.includes('indianInstitutionsCatalog') || id.includes('indianEducationService')) {
            return 'indian-education-catalog';
          }
          // 3. Heavy standalone PDF engines (loaded strictly on-demand for PDF generation)
          if (id.includes('node_modules/pdfjs-dist')) {
            return 'pdfjs-vendor';
          }
          // 4. Standalone heavy compute/rendering engines (loaded only when their specific route/tool is active)
          if (id.includes('node_modules/fabric')) {
            return 'fabric-vendor';
          }
          // 5. Heavy graphics, 3D, flow, and document export/OCR libraries loaded on-demand
          if (id.includes('node_modules/@react-three') || id.includes('node_modules/three')) {
            return 'three-vendor';
          }
          if (id.includes('node_modules/@xyflow')) {
            return 'xyflow-vendor';
          }
          if (id.includes('node_modules/@react-pdf')) {
            return 'react-pdf-vendor';
          }
          if (id.includes('node_modules/@aws-sdk')) {
            return 'aws-vendor';
          }
          if (id.includes('node_modules/@dnd-kit') || id.includes('node_modules/@hello-pangea')) {
            return 'dnd-vendor';
          }
          if (id.includes('node_modules/recharts')) {
            return 'recharts-vendor';
          }
          if (
            id.includes('node_modules/jspdf') ||
            id.includes('node_modules/html2canvas') ||
            id.includes('node_modules/docx') ||
            id.includes('node_modules/mammoth') ||
            id.includes('node_modules/jszip') ||
            id.includes('node_modules/tesseract.js') ||
            id.includes('node_modules/bluebird') ||
            id.includes('node_modules/file-saver')
          ) {
            return 'doc-export-vendor';
          }
          if (id.includes('node_modules/framer-motion')) {
            return 'motion-vendor';
          }
          if (id.includes('node_modules/@supabase')) {
            return 'supabase-vendor';
          }
          if (id.includes('node_modules/@radix-ui')) {
            return 'radix-vendor';
          }
          if (id.includes('node_modules/lucide-react')) {
            return 'icons-vendor';
          }
          if (
            id.includes('node_modules/react-markdown') ||
            id.includes('node_modules/remark-') ||
            id.includes('node_modules/rehype-') ||
            id.includes('node_modules/unified') ||
            id.includes('node_modules/micromark')
          ) {
            return 'markdown-vendor';
          }
          if (
            id.includes('node_modules/react/') ||
            id.includes('node_modules/react-dom/') ||
            id.includes('node_modules/scheduler/') ||
            id.includes('node_modules/react-router') ||
            id.includes('node_modules/@remix-run/router')
          ) {
            return 'react-core';
          }
          // 6. Remaining core vendor utilities
          if (id.includes('node_modules')) {
            return 'vendor';
          }
        },
        chunkFileNames: 'assets/[name]-[hash].js',
        entryFileNames: 'assets/[name]-[hash].js',
        assetFileNames: 'assets/[name]-[hash].[ext]',
      },
    },
    chunkSizeWarningLimit: 3000,
    sourcemap: false,
    minify: 'esbuild',
    cssCodeSplit: true,
    assetsInlineLimit: 4096,
  },
}));
