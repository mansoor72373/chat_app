import { createSlice, createAsyncThunk, type PayloadAction } from '@reduxjs/toolkit';
import { nanoid } from '@reduxjs/toolkit';
import chatService from '../../services/chatService';
import type { Message, ChatPayload } from '../../types/chat';
import { ChatStatus, POLL_INTERVAL_MS, MAX_POLL_TICKS } from '../../constants/chat';
import { addThread } from './threadsSlice';
import { setActiveThread } from './uiSlice';

interface ChatState {
  messages: Message[];
  activeKuid: string | null;
  activeChatId: number | null;
  isStreaming: boolean;
  error: string | null;
}

const initialState: ChatState = {
  messages: [],
  activeKuid: null,
  activeChatId: null,
  isStreaming: false,
  error: null,
};

let pollAborted = false;

export const sendMessage = createAsyncThunk(
  'chat/sendMessage',
  async (
    { payload, userMessageId }: { payload: ChatPayload; userMessageId: string },
    { dispatch, rejectWithValue }
  ) => {
    pollAborted = false;
    try {
      const res = await chatService.sendMessage(payload);
      const { kuid, threadId, id: chatId } = res.data.data;

      if (!payload.threadId) {
        dispatch(addThread({ id: threadId, title: payload.query.slice(0, 60), createdAt: new Date().toISOString() }));
        dispatch(setActiveThread(threadId));
      }

      // Start polling
      await poll({ kuid, chatId, assistantMessageId: userMessageId, dispatch });

      return { kuid, threadId, chatId };
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : 'Failed to send message';
      dispatch(setMessageError({ id: userMessageId, error: message }));
      return rejectWithValue(message);
    }
  }
);

async function poll({
  kuid,
  assistantMessageId,
  dispatch,
}: {
  kuid: string;
  chatId: number;
  assistantMessageId: string;
  dispatch: (action: unknown) => void;
}) {
  let ticks = 0;

  return new Promise<void>((resolve) => {
    const tick = async () => {
      if (pollAborted) { resolve(); return; }

      if (ticks++ >= MAX_POLL_TICKS) {
        dispatch(setMessageError({ id: assistantMessageId, error: 'Response timed out.' }));
        resolve();
        return;
      }

      try {
        const res = await chatService.pollByKuid(kuid);
        const { status, answer } = res.data.data;

        if (status === ChatStatus.PARTIAL && answer) {
          // Show partial answer while still polling
          try {
            const parsed = JSON.parse(answer);
            dispatch(chatSlice.actions.updateStreamingContent({ id: assistantMessageId, content: parsed.answer }));
          } catch { /* ignore */ }
        }

        if (status === ChatStatus.COMPLETE && answer) {
          const parsed = JSON.parse(answer);
          dispatch(chatSlice.actions.finalizeAssistantMessage({ id: assistantMessageId, content: parsed.answer }));
          resolve();
          return;
        }

        if (status === ChatStatus.ERROR) {
          dispatch(setMessageError({ id: assistantMessageId, error: 'The server returned an error.' }));
          resolve();
          return;
        }
      } catch {
        dispatch(setMessageError({ id: assistantMessageId, error: 'Polling failed.' }));
        resolve();
        return;
      }

      setTimeout(tick, POLL_INTERVAL_MS);
    };

    setTimeout(tick, POLL_INTERVAL_MS);
  });
}

export const stopChat = createAsyncThunk(
  'chat/stop',
  async (chatId: number, { dispatch }) => {
    pollAborted = true;
    if (chatId) await chatService.stopChat(chatId).catch(() => {});
    dispatch(chatSlice.actions.setStreaming(false));
  }
);

const chatSlice = createSlice({
  name: 'chat',
  initialState,
  reducers: {
    addUserMessage(state, action: PayloadAction<{ content: string; threadId?: number }>) {
      state.messages.push({
        id: nanoid(),
        role: 'user',
        content: action.payload.content,
        status: 'done',
        threadId: action.payload.threadId,
        createdAt: new Date().toISOString(),
      });
    },
    addAssistantPlaceholder(state, action: PayloadAction<{ id: string }>) {
      state.messages.push({
        id: action.payload.id,
        role: 'assistant',
        content: '',
        status: 'pending',
        createdAt: new Date().toISOString(),
      });
    },
    updateStreamingContent(state, action: PayloadAction<{ id: string; content: string }>) {
      const msg = state.messages.find((m) => m.id === action.payload.id);
      if (msg) {
        msg.content = action.payload.content;
        msg.status = 'streaming';
      }
    },
    finalizeAssistantMessage(state, action: PayloadAction<{ id: string; content: string }>) {
      const msg = state.messages.find((m) => m.id === action.payload.id);
      if (msg) {
        msg.content = action.payload.content;
        msg.status = 'done';
      }
      state.isStreaming = false;
      state.activeKuid = null;
      state.activeChatId = null;
    },
    setMessageError(state, action: PayloadAction<{ id: string; error: string }>) {
      const msg = state.messages.find((m) => m.id === action.payload.id);
      if (msg) {
        msg.content = action.payload.error;
        msg.status = 'error';
      }
      state.isStreaming = false;
    },
    setStreaming(state, action: PayloadAction<boolean>) {
      state.isStreaming = action.payload;
    },
    clearMessages(state) {
      state.messages = [];
      state.activeKuid = null;
      state.activeChatId = null;
      state.isStreaming = false;
      state.error = null;
    },
    setMessages(state, action: PayloadAction<Message[]>) {
      state.messages = action.payload;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(sendMessage.pending, (state) => {
        state.isStreaming = true;
        state.error = null;
      })
      .addCase(sendMessage.fulfilled, (state, action) => {
        if (action.payload) {
          state.activeKuid = action.payload.kuid;
          state.activeChatId = action.payload.chatId;
        }
        // isStreaming is set to false inside finalizeAssistantMessage / setMessageError
      })
      .addCase(sendMessage.rejected, (state, action) => {
        state.isStreaming = false;
        state.error = action.payload as string;
      });
  },
});

export const {
  addUserMessage,
  addAssistantPlaceholder,
  updateStreamingContent,
  setMessageError,
  clearMessages,
  setMessages,
} = chatSlice.actions;

export default chatSlice.reducer;
