import { http } from '../request';

export interface ChatRoomCreated {
  id: number;
  shareCode: string;
  title: string;
}

export interface ChatJoinResult {
  roomId: number;
  title: string;
  shareCode: string;
}

export interface ChatMessageRow {
  id: number;
  roomId: number;
  senderName: string;
  content: string | null;
  imageUrl: string | null;
  createdAt: string;
}

export const createChatRoomApi = async (title?: string): Promise<ChatRoomCreated> => {
  const { data } = await http.post<ChatRoomCreated>('/chat/rooms', { title });
  return data;
};

export const joinChatRoomApi = async (shareCode: string): Promise<ChatJoinResult> => {
  const { data } = await http.post<ChatJoinResult>('/chat/join', { shareCode });
  return data;
};

export const fetchChatMessagesApi = async (
  roomId: number,
  shareCode: string,
  afterId = 0,
): Promise<ChatMessageRow[]> => {
  const { data } = await http.get<ChatMessageRow[]>(`/chat/rooms/${roomId}/messages`, {
    params: { shareCode, afterId },
  });
  return data;
};

export const uploadChatImageApi = async (
  roomId: number,
  shareCode: string,
  file: File,
): Promise<string> => {
  const fd = new FormData();
  fd.append('file', file);
  fd.append('shareCode', shareCode);
  const { data } = await http.post<{ url: string }>(`/chat/rooms/${roomId}/upload`, fd, {
    headers: { 'Content-Type': 'multipart/form-data' },
  });
  return data.url;
};
