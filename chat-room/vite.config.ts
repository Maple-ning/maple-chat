import { fileURLToPath, URL } from 'node:url';

import tailwindcss from '@tailwindcss/vite';
import vue from '@vitejs/plugin-vue';
import { AntDesignVueResolver } from 'unplugin-vue-components/resolvers';
import Components from 'unplugin-vue-components/vite';
import { defineConfig, loadEnv } from 'vite';

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '');
  const appTitle = env.VITE_APP_TITLE || '聊天室';

  return {
    base: '/chat/',
    server: {
      proxy: {
        '/api-chat': {
          target: 'http://127.0.0.1:3002',
          changeOrigin: true,
          rewrite: (p) => p.replace(/^\/api-chat/, '/api'),
        },
        '/api/chat-socket': { target: 'http://127.0.0.1:3002', ws: true },
      },
    },
    plugins: [
      {
        name: 'html-app-title',
        transformIndexHtml(html) {
          return html.replace(/__APP_TITLE__/g, appTitle);
        },
      },
      vue(),
      tailwindcss(),
      Components({
        dts: 'src/components.d.ts',
        resolvers: [AntDesignVueResolver({ importStyle: false })],
      }),
    ],
    resolve: {
      alias: {
        '@': fileURLToPath(new URL('./src', import.meta.url)),
      },
    },
  };
});
