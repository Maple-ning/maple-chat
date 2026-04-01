import { createRouter, createWebHistory } from 'vue-router';

import { appConfig } from '@/config';

const routes = [
  {
    path: '/',
    name: 'lobby',
    component: () => import('@/pages/Lobby.vue'),
    meta: { title: '大厅' },
  },
  {
    path: '/room/:roomId',
    name: 'room',
    component: () => import('@/pages/Room.vue'),
    meta: { title: '房间' },
  },
];

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes,
});

router.afterEach((to) => {
  const t = (to.meta?.title as string) || '聊天';
  document.title = `${t} - ${appConfig.appTitle}`;
});

export default router;
