import { defineConfig, loadEnv } from 'vite';
import react from '@vitejs/plugin-react';
import path from 'path';

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '');
  const forbiddenViteKeys = [
    'VITE_SUPABASE_SECRET_KEY',
    'VITE_SUPABASE_SERVICE_ROLE_KEY',
  ].filter((key) => env[key]?.trim());

  if (forbiddenViteKeys.length > 0) {
    throw new Error(
      `Remove server-only credentials from frontend environment variables: ${forbiddenViteKeys.join(', ')}`
    );
  }

  return {
    plugins: [react()],
    resolve: {
      alias: {
        '@': path.resolve(__dirname, './src'),
      },
    },
    server: {
      port: 5173,
      open: true,
    },
  };
});
