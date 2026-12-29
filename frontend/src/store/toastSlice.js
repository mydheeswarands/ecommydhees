import { createSlice } from '@reduxjs/toolkit';

const toastSlice = createSlice({
  name: 'toast',
  initialState: { items: [] },
  reducers: {
    addToast: (state, action) => {
      const id = Date.now() + Math.random();
      state.items.push({
        id,
        message: action.payload.message,
        type: action.payload.type || 'success',
      });
    },
    removeToast: (state, action) => {
      state.items = state.items.filter((t) => t.id !== action.payload);
    },
  },
});

export const { addToast, removeToast } = toastSlice.actions;
export default toastSlice.reducer;
