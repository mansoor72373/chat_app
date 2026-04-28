import { useRef } from 'react';
import { nanoid } from '@reduxjs/toolkit';
import { useAppDispatch, useAppSelector } from '../store/hooks';
import {
  addUserMessage,
  addAssistantPlaceholder,
  sendMessage,
  stopChat,
  clearMessages,
} from '../store/slices/chatSlice';
import chatService from '../services/chatService';

export function useChat() {
  const dispatch = useAppDispatch();
  const { messages, isStreaming, activeChatId, error } = useAppSelector((s) => s.chat);
  const activeThreadId = useAppSelector((s) => s.ui.activeThreadId);
  const submittingRef = useRef(false);

  const submit = async (query: string, file?: File | null) => {
    if ((!query.trim() && !file) || isStreaming || submittingRef.current) return;
    submittingRef.current = true;

    let fileId: string | null = null;
    let fileName: string | null = null;

    if (file) {
      try {
        const res = await chatService.uploadDocument(file);
        fileId = res.data.data.fileId;
        fileName = res.data.data.fileName;
      } catch {
        return;
      }
    }

    const displayContent = file
      ? `${query || 'Summarize this document'} \n\n📎 ${fileName}`
      : query;

    dispatch(addUserMessage({ content: displayContent, threadId: activeThreadId ?? undefined }));

    const assistantId = nanoid();
    dispatch(addAssistantPlaceholder({ id: assistantId }));

    try {
      await dispatch(
        sendMessage({
          userMessageId: assistantId,
          payload: {
            query: query || 'Summarize this document',
            ...(activeThreadId != null && { threadId: activeThreadId }),
            chat_history: [],
            language: 'ENGLISH',
            ...(fileId && { file_id: fileId }),
          },
        })
      );
    } finally {
      submittingRef.current = false;
    }
  };

  const stop = () => {
    if (activeChatId) dispatch(stopChat(activeChatId));
  };

  const clear = () => dispatch(clearMessages());

  return { messages, isStreaming, error, submit, stop, clear };
}
