<script setup lang="ts">
import { message } from 'ant-design-vue';
import { ref } from 'vue';
import { useRouter } from 'vue-router';

import { createChatRoomApi, joinChatRoomApi } from '@/api/modules/chat';

const router = useRouter();
const creating = ref(false);
const joining = ref(false);
const newTitle = ref('');
const joinCode = ref('');

const codeStorageKey = (roomId: number) => `chat_room_code_${roomId}`;

const createRoom = async () => {
  creating.value = true;
  try {
    const data = await createChatRoomApi(newTitle.value.trim() || undefined);
    sessionStorage.setItem(codeStorageKey(data.id), data.shareCode);
    message.success(`房间已创建，分享码：${data.shareCode}`);
    await router.push({ name: 'room', params: { roomId: String(data.id) } });
  } catch {
    message.error('创建失败，请稍后重试');
  } finally {
    creating.value = false;
  }
};

const joinRoom = async () => {
  const code = joinCode.value.replace(/\s+/g, '').toUpperCase();
  if (code.length < 4) {
    message.warning('请输入分享码');
    return;
  }
  joining.value = true;
  try {
    const data = await joinChatRoomApi(code);
    sessionStorage.setItem(codeStorageKey(data.roomId), data.shareCode);
    await router.push({ name: 'room', params: { roomId: String(data.roomId) } });
  } catch {
    message.error('分享码无效或房间不存在');
  } finally {
    joining.value = false;
  }
};
</script>

<template>
  <section class="mx-auto max-w-lg space-y-8">
    <div>
      <h1 class="text-2xl font-bold text-gray-900 dark:text-gray-100">聊天室</h1>
      <p class="mt-2 text-sm text-gray-600 dark:text-gray-300">
        新建房间会生成<strong>分享码</strong>，只有知道分享码的人才能进入同一房间聊天，支持文字与图片。
      </p>
    </div>

    <a-card title="新建房间">
      <div class="grid gap-3">
        <a-input v-model:value="newTitle" placeholder="房间名称（可选）" allow-clear />
        <a-button type="primary" :loading="creating" block @click="createRoom">创建并进入</a-button>
      </div>
    </a-card>

    <a-card title="加入房间">
      <div class="grid gap-3">
        <a-input
          v-model:value="joinCode"
          placeholder="输入 8 位分享码"
          allow-clear
          class="font-mono uppercase"
          @press-enter="joinRoom"
        />
        <a-button type="primary" :loading="joining" block @click="joinRoom">加入</a-button>
      </div>
    </a-card>

    <p class="text-xs text-gray-500 dark:text-gray-400">
      提示：分享码为 8 位大写字母与数字；输入时会自动去掉空格并转为大写。若消息发不出去，请在 Nginx 中为
      <code class="rounded bg-gray-100 px-1 dark:bg-gray-800">/api/chat-socket/</code>
      配置 WebSocket 反代。
    </p>
  </section>
</template>
