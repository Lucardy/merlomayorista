import { defineConfig, loadEnv } from 'vite'
import react from '@vitejs/plugin-react-swc'

// https://vitejs.dev/config/
export default defineConfig(({ command, mode }) => {
  // Cargar las variables de entorno basadas en el modo
  const env = loadEnv(mode, process.cwd(), '')
  const isDevelopment = mode === 'development'
  
  return {
    plugins: [react()],
    base: isDevelopment ? '/' : (env.VITE_BASENAME || '/'),
    server: {
      port: 5173,
      open: true,
      host: true, // Permite acceso desde otros dispositivos
      hmr: {
        overlay: true, // Muestra errores en overlay
      },
      headers: {
        'Cache-Control': 'no-cache, no-store, must-revalidate',
        'Pragma': 'no-cache',
        'Expires': '0'
      },
      proxy: isDevelopment ? {
        '/api': {
          target: 'http://localhost',
          changeOrigin: true,
          secure: false,
          rewrite: (path) => path.replace(/^\/api/, '/merlomayorista/api'),
          logLevel: 'debug'
        }
      } : {}
    },
    build: {
      outDir: 'dist',
      assetsDir: 'assets',
      minify: 'terser',
      sourcemap: isDevelopment,
      assetsInlineLimit: 4096,
      rollupOptions: {
        output: {
          manualChunks: {
            vendor: ['react', 'react-dom', 'react-router-dom'],
            ui: ['react-icons']
          }
        }
      }
    },
    define: {
      __APP_ENV__: JSON.stringify(env.VITE_APP_ENV),
      __APP_DEBUG__: JSON.stringify(env.VITE_APP_DEBUG === 'true'),
      __APP_TITLE__: JSON.stringify(env.VITE_APP_TITLE)
    }
  }
})
