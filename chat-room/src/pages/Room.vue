<script setup lang="ts">
import { message } from 'ant-design-vue';
import { computed, nextTick, onMounted, onUnmounted, ref, shallowRef } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import { io, type Socket } from 'socket.io-client';

import { fetchChatMessagesApi, uploadChatImageApi, type ChatMessageRow } from '@/api/modules/chat';
import { resolveApiUrl } from '@/utils/apiUrl';

const NICK_KEY = 'chat_display_name';
const codeKey = (id: string) => `chat_room_code_${id}`;

const route = useRoute();
const router = useRouter();
const roomIdStr = computed(() => String(route.params.roomId || ''));

const shareCode = ref('');
const nickname = ref(typeof localStorage !== 'undefined' ? localStorage.getItem(NICK_KEY) || '' : '');
const messages = ref<ChatMessageRow[]>([]);
const text = ref('');
const listRef = ref<HTMLElement | null>(null);
const fileInputRef = ref<HTMLInputElement | null>(null);
const uploading = ref(false);
const socketRef = shallowRef<Socket | null>(null);
const socketConnected = ref(false);

const scrollBottom = () => {
  nextTick(() => {
    const el = listRef.value;
    if (el) el.scrollTop = el.scrollHeight;
  });
};

const imageSrc = (url: string | null) => (url ? resolveApiUrl(url) : '');

onMounted(async () => {
  const id = roomIdStr.value;
  const code = sessionStorage.getItem(codeKey(id)) || '';
  if (!code) {
    message.warning('请先输入分享码加入房间');
    await router.replace({ name: 'lobby' });
    return;
  }
  shareCode.value = code;

  try {
    messages.value = await fetchChatMessagesApi(Number(id), code, 0);
    scrollBottom();
  } catch {
    sessionStorage.removeItem(codeKey(id));
    message.error('分享码无效或无法加载消息');
    await router.replace({ name: 'lobby' });
    return;
  }

  const s = io(typeof window !== 'undefined' ? window.location.origin : '', {
    path: '/api/chat-socket/',
    transports: ['websocket', 'polling'],
  });
  socketRef.value = s;

  const runJoin = () => {
    socketRef.value?.emit(
      'join',
      {
        roomId: Number(id),
        shareCode: code,
        nickname: nickname.value.trim().slice(0, 32) || '匿名',
      },
      (res?: { ok?: boolean; message?: string }) => {
        if (!res?.ok) {
          message.error(res?.message || '加入失败');
          void router.replace({ name: 'lobby' });
        }
      },
    );
  };

  s.on('connect', () => {
    socketConnected.value = true;
    runJoin();
  });
  s.on('disconnect', () => {
    socketConnected.value = false;
  });

  s.on('message', (row: ChatMessageRow) => {
    if (Number(row.roomId) !== Number(id)) return;
    if (messages.value.some((m) => m.id === row.id)) return;
    messages.value.push(row);
    scrollBottom();
  });
});

onUnmounted(() => {
  const s = socketRef.value;
  s?.removeAllListeners();
  s?.disconnect();
  socketRef.value = null;
  socketConnected.value = false;
});

const persistNick = () => {
  localStorage.setItem(NICK_KEY, nickname.value.trim().slice(0, 32) || '匿名');
};

const sendText = () => {
  const t = text.value.trim();
  const s = socketRef.value;
  if (!t || !s?.connected) return;
  persistNick();
  s.emit(
    'message',
    {
      roomId: Number(roomIdStr.value),
      shareCode: shareCode.value,
      text: t,
      nickname: nickname.value.trim().slice(0, 32) || '匿名',
    },
    (ack?: { ok?: boolean; message?: string }) => {
      if (!ack?.ok) message.error(ack?.message || '发送失败');
    },
  );
  text.value = '';
};

const triggerPickImage = () => fileInputRef.value?.click();

const onFileChange = async (e: Event) => {
  const el = e.target as HTMLInputElement;
  const file = el.files?.[0];
  el.value = '';
  const s = socketRef.value;
  if (!file || !s?.connected) return;
  uploading.value = true;
  try {
    const url = await uploadChatImageApi(Number(roomIdStr.value), shareCode.value, file);
    persistNick();
    s.emit(
      'message',
      {
        roomId: Number(roomIdStr.value),
        shareCode: shareCode.value,
        text: '',
        imageUrl: url,
        nickname: nickname.value.trim().slice(0, 32) || '匿名',
      },
      (ack?: { ok?: boolean; message?: string }) => {
        if (!ack?.ok) message.error(ack?.message || '发送失败');
      },
    );
  } catch {
    message.error('图片上传失败');
  } finally {
    uploading.value = false;
  }
};
</script>

<template>
  <section class="flex h-[calc(100vh-140px)] min-h-[420px] flex-col gap-3">
    <div class="flex flex-wrap items-center gap-2">
      <a-button type="link" class="!px-0" @click="router.push({ name: 'lobby' })">← 返回大厅</a-button>
      <span class="text-sm text-gray-500 dark:text-gray-400">房间 #{{ roomIdStr }}</span>
    </div>

    <div class="flex flex-wrap items-end gap-2 border-b border-gray-200 pb-3 dark:border-gray-700">
      <div class="min-w-[140px] flex-1">
        <div class="mb-1 text-xs text-gray-500 dark:text-gray-400">昵称</div>
        <a-input
          v-model:value="nickname"
          placeholder="在本房间显示的名字"
          :maxlength="32"
          @blur="persistNick"
        />
      </div>
    </div>

    <div
      ref="listRef"
      class="flex-1 space-y-3 overflow-y-auto rounded-lg border border-gray-200 bg-white p-4 dark:border-gray-700 dark:bg-gray-900"
    >
      <div v-if="messages.length === 0" class="py-12 text-center text-sm text-gray-400">暂无消息，来说两句吧</div>
      <div
        v-for="m in messages"
        :key="m.id"
        class="rounded-lg bg-gray-50 px-3 py-2 dark:bg-gray-800/80"
      >
        <div class="flex flex-wrap items-baseline gap-2 text-xs text-gray-500 dark:text-gray-400">
          <span class="font-medium text-gray-800 dark:text-gray-200">{{ m.senderName }}</span>
          <span>{{ m.createdAt }}</span>
        </div>
        <p v-if="m.content" class="mt-1 whitespace-pre-wrap text-sm text-gray-800 dark:text-gray-100">
          {{ m.content }}
        </p>
        <a
          v-if="m.imageUrl"
          :href="imageSrc(m.imageUrl)"
          target="_blank"
          rel="noreferrer noopener"
          class="mt-2 inline-block"
        >
          <img
            :src="imageSrc(m.imageUrl)"
            alt=""
            class="max-h-48 max-w-full rounded-md border border-gray-200 object-contain dark:border-gray-600"
          />
        </a>
      </div>
    </div>

    <div class="flex flex-wrap gap-2">
      <a-input
        v-model:value="text"
        class="min-w-[200px] flex-1"
        placeholder="输入消息，Enter 发送"
        @press-enter="sendText"
      />
      <input
        ref="fileInputRef"
        type="file"
        accept="image/jpeg,image/png,image/gif,image/webp"
        class="hidden"
        @change="onFileChange"
      />
      <a-button :disabled="!socketConnected" :loading="uploading" @click="triggerPickImage">
        图片
      </a-button>
      <a-button type="primary" :disabled="!socketConnected" @click="sendText">发送</a-button>
    </div>
  </section>
</template>
