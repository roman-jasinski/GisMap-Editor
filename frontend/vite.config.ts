import { defineConfig, loadEnv } from "vite";
import react from "@vitejs/plugin-react";

// https://vitejs.dev/config/
export default defineConfig(({ mode }) => {
  // Load env file based on `mode` in the current working directory.
  const env = loadEnv(mode, process.cwd(), '');
  
  return {
    plugins: [react()],
    server: {
      port: 3000,
      host: '0.0.0.0',
      proxy: {
        "/api": {
          target: "http://localhost:8000",
          changeOrigin: true,
          secure: false,
        },
      },
    },
    build: {
      outDir: "dist",
      sourcemap: true,
    },
    define: {
      // Make environment variables available to the app
      'import.meta.env.VITE_BYPASS_AUTH': JSON.stringify(env.VITE_BYPASS_AUTH || 'true'),
      'import.meta.env.VITE_MOCK_AUTH': JSON.stringify(env.VITE_MOCK_AUTH || 'false'),
    },
  };
});
