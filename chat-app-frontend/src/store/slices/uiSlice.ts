import { createSlice, type PayloadAction } from '@reduxjs/toolkit';

interface UiState {
  sidebarOpen: boolean;
  activeThreadId: number | null;
}

const initialState: UiState = {
  sidebarOpen: true,
  activeThreadId: null,
};

const uiSlice = createSlice({
  name: 'ui',
  initialState,
  reducers: {
    toggleSidebar(state) {
      state.sidebarOpen = !state.sidebarOpen;
    },
    setActiveThread(state, action: PayloadAction<number | null>) {
      state.activeThreadId = action.payload;
    },
  },
});

export const { toggleSidebar, setActiveThread } = uiSlice.actions;
export default uiSlice.reducer;
