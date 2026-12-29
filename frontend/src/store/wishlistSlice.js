import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import api from '../api/axios';

const loadGuestWishlist = () => {
  try {
    return JSON.parse(localStorage.getItem('woodcraft_guest_wishlist')) || [];
  } catch {
    return [];
  }
};

const saveGuestWishlist = (products) => {
  localStorage.setItem('woodcraft_guest_wishlist', JSON.stringify(products));
};

export const fetchWishlist = createAsyncThunk('wishlist/fetch', async (_, { getState }) => {
  const { auth } = getState();
  if (!auth.token) return loadGuestWishlist();
  const { data } = await api.get('/wishlist');
  return data.products;
});

export const toggleWishlist = createAsyncThunk('wishlist/toggle', async (product, { getState }) => {
  const { auth } = getState();
  if (!auth.token) {
    const items = loadGuestWishlist();
    const exists = items.some((p) => p._id === product._id);
    const updated = exists ? items.filter((p) => p._id !== product._id) : [...items, product];
    saveGuestWishlist(updated);
    return { products: updated, added: !exists };
  }
  const { data } = await api.post(`/wishlist/${product._id}`);
  return { products: data.products, added: data.added };
});

const wishlistSlice = createSlice({
  name: 'wishlist',
  initialState: {
    products: loadGuestWishlist(),
    loading: false,
  },
  reducers: {
    resetWishlist: (state) => {
      state.products = [];
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchWishlist.fulfilled, (state, action) => {
        state.products = action.payload || [];
      })
      .addCase(toggleWishlist.fulfilled, (state, action) => {
        state.products = action.payload.products || [];
      });
  },
});

export const { resetWishlist } = wishlistSlice.actions;
export default wishlistSlice.reducer;
