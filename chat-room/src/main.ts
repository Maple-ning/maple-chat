import './assets/styles/main.css';
import 'ant-design-vue/dist/reset.css';

import { createApp } from 'vue';

import { appConfig } from '@/config';

import App from './App.vue';
import router from './router';

document.title = appConfig.appTitle;

createApp(App).use(router).mount('#app');
