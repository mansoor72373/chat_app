import httpClient from './http';
import type { ChatPayload, ChatJobTicket, ChatPollData, Thread } from '../types/chat';

const chat = {
  sendMessage: (payload: ChatPayload) =>
    httpClient.post<{ data: ChatJobTicket }>('/api/user/query', payload),

  pollByKuid: (kuid: string) =>
    httpClient.get<{ data: ChatPollData }>(`/api/chat-by-kuid/${kuid}`),

  pollByThreadId: (threadId: number) =>
    httpClient.get<{ data: ChatPollData }>(`/api/chat/${threadId}`),

  stopChat: (chatId: number) =>
    httpClient.delete(`/api/stop-chat/${chatId}`),

  listThreads: () =>
    httpClient.get<{ data: Thread[] }>('/api/threads'),

  getRecentHistory: (threadId: number) =>
    httpClient.get<{ data: ChatPollData[] }>(`/api/thead/recent-chat?threadId=${threadId}`),

  deleteThread: (threadId: number) =>
    httpClient.delete('/api/thread', { data: { threadId } }),

  bulkDeleteHistory: (threadIds: number[]) =>
    httpClient.delete('/api/chat-history', { data: { threadIds } }),

  uploadDocument: (file: File) => {
    const form = new FormData();
    form.append('file', file);
    return httpClient.post<{ data: { fileId: string; fileName: string } }>('/api/upload', form, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
  },
};

export default chat;
