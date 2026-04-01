export const appConfig = {
  apiBaseUrl: import.meta.env.VITE_API_BASE_URL || '/api-chat',
  /** 同域下博客前台路径，用于「返回站点」链接 */
  mainSitePath: import.meta.env.VITE_MAIN_SITE_PATH || '/blog/',
  requestTimeout: 15_000,
  appTitle: import.meta.env.VITE_APP_TITLE || '聊天室',
} as const;
