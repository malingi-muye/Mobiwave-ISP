import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import path from 'path';
import {defineConfig} from 'vite';

import { cloudflare } from "@cloudflare/vite-plugin";

export default defineConfig(() => {
  return {
    plugins: [react(), tailwindcss(), cloudflare()],
    build: {
      rollupOptions: {
        output: {
          manualChunks(id) {
            if (id.includes('node_modules')) {
              if (id.includes('/firebase/auth') || id.includes('@firebase/auth')) return 'firebase-auth-vendor';
              if (id.includes('/firebase/firestore') || id.includes('@firebase/firestore')) return 'firebase-firestore-vendor';
              if (id.includes('/firebase/app') || id.includes('@firebase/app')) return 'firebase-app-vendor';
              if (id.includes('/firebase/')) return 'firebase-vendor';
              if (id.includes('/motion/')) return 'motion-vendor';
              if (id.includes('/lucide-react/')) return 'icons-vendor';
              if (id.includes('/react-dom/') || id.includes('/react/')) return 'react-vendor';
            }
          },
        },
      },
    },
    resolve: {
      alias: {
        '@': path.resolve(__dirname, '.'),
      },
    },
    server: {
      // HMR is disabled in AI Studio via DISABLE_HMR env var.
      // Do not modifyâfile watching is disabled to prevent flickering during agent edits.
      hmr: process.env.DISABLE_HMR !== 'true',
      // Disable file watching when DISABLE_HMR is true to save CPU during agent edits.
      watch: process.env.DISABLE_HMR === 'true' ? null : {},
    },
  };
});