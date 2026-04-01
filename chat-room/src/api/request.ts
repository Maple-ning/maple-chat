import { message } from 'ant-design-vue';
import axios, { type InternalAxiosRequestConfig } from 'axios';

import { appConfig } from '@/config';

export const http = axios.create({
  baseURL: appConfig.apiBaseUrl,
  timeout: appConfig.requestTimeout,
});

const MUTATION_METHODS = new Set(['post', 'put', 'patch', 'delete']);

const isMutationRequest = (config?: InternalAxiosRequestConfig) => {
  const method = config?.method?.toLowerCase();
  return !!method && MUTATION_METHODS.has(method);
};

const getErrorMessage = (error: unknown) => {
  const err = error as { response?: { data?: { message?: string } }; message?: string };
  return err?.response?.data?.message || err?.message || '操作失败，请稍后重试';
};

http.interceptors.response.use(
  (response) => response,
  (error) => {
    const original = error?.config as InternalAxiosRequestConfig | undefined;
    if (isMutationRequest(original)) {
      message.error(getErrorMessage(error));
    }
    return Promise.reject(error);
  },
);
