import { createSlice, createAsyncThunk, type PayloadAction } from '@reduxjs/toolkit';
import chatService from '../../services/chatService';
import type { Thread } from '../../types/chat';

interface ThreadsState {
  items: Thread[];
  loading: boolean;
  fetched: boolean;
  error: string | null;
}

const initialState: ThreadsState = {
  items: [],
  loading: false,
  fetched: false,
  error: null,
};

export const fetchThreads = createAsyncThunk(
  'threads/fetchAll',
  async (_, { rejectWithValue }) => {
    try {
      const res = await chatService.listThreads();
      return res.data.data;
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : 'Failed to load threads';
      return rejectWithValue(message);
    }
  },
  {
    condition: (_, { getState }) => {
      const { threads } = getState() as { threads: ThreadsState };
      return !threads.fetched && !threads.loading;
    },
  }
);

export const deleteThread = createAsyncThunk(
  'threads/delete',
  async (threadId: number, { rejectWithValue }) => {
    try {
      await chatService.deleteThread(threadId);
      return threadId;
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : 'Failed to delete thread';
      return rejectWithValue(message);
    }
  }
);

const threadsSlice = createSlice({
  name: 'threads',
  initialState,
  reducers: {
    addThread(state, action: PayloadAction<Thread>) {
      state.items.unshift(action.payload);
    },
    updateThreadTitle(state, action: PayloadAction<{ id: number; title: string }>) {
      const thread = state.items.find((t) => t.id === action.payload.id);
      if (thread) thread.title = action.payload.title;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchThreads.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchThreads.fulfilled, (state, action) => {
        state.loading = false;
        state.fetched = true;
        state.items = action.payload;
      })
      .addCase(fetchThreads.rejected, (state, action) => {
        state.loading = false;
        state.fetched = true;
        state.error = action.payload as string;
      })
      .addCase(deleteThread.fulfilled, (state, action) => {
        state.items = state.items.filter((t) => t.id !== action.payload);
      });
  },
});

export const { addThread, updateThreadTitle } = threadsSlice.actions;
export default threadsSlice.reducer;
