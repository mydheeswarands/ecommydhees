import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import api from '../api/axios';

const GUEST_CART_KEY = 'woodcraft_guest_cart';

const loadGuestCart = () => {
  try {
    return JSON.parse(localStorage.getItem(GUEST_CART_KEY)) || [];
  } catch {
    return [];
  }
};

const saveGuestCart = (items) => {
  localStorage.setItem(GUEST_CART_KEY, JSON.stringify(items));
};

const computeTotals = (items) => {
  const subtotal = items.reduce((sum, i) => sum + (i.product?.price ?? i.price ?? 0) * i.quantity, 0);
  const itemCount = items.reduce((sum, i) => sum + i.quantity, 0);
  return { subtotal, itemCount };
};

// In-flight guard so concurrent fetchCart + syncGuestCartOnLogin never race or duplicate items
let activeSyncPromise = null;

const runGuestCartSync = async () => {
  if (activeSyncPromise) return activeSyncPromise;

  const guestItems = loadGuestCart();
  if (guestItems.length === 0) {
    const { data } = await api.get('/cart');
    return data.cart;
  }

  activeSyncPromise = (async () => {
    try {
      const payload = guestItems.map((item) => ({
        productId: item.product?._id,
        productSlug: item.product?.slug,
        quantity: item.quantity,
        selectedColor: item.selectedColor,
        selectedMaterial: item.selectedMaterial,
      }));
      const { data } = await api.post('/cart/sync', { items: payload });
      localStorage.removeItem(GUEST_CART_KEY);
      return data.cart;
    } finally {
      activeSyncPromise = null;
    }
  })();

  return activeSyncPromise;
};

export const fetchCart = createAsyncThunk('cart/fetch', async (_, { getState, rejectWithValue }) => {
  const { auth } = getState();
  if (!auth.token) {
    const items = loadGuestCart();
    return { items, ...computeTotals(items) };
  }
  try {
    // If guest cart items are still pending merge, atomically sync them first
    // so fetchCart never overwrites them with an empty DB cart!
    return await runGuestCartSync();
  } catch (err) {
    // Keep guest items visible if server sync temporarily fails
    const guestItems = loadGuestCart();
    if (guestItems.length > 0) {
      return { items: guestItems, ...computeTotals(guestItems) };
    }
    return rejectWithValue(err.message);
  }
});

export const addToCart = createAsyncThunk(
  'cart/add',
  async ({ product, quantity = 1, selectedColor = '', selectedMaterial = '' }, { getState, rejectWithValue }) => {
    const { auth } = getState();
    const color = selectedColor || product.colors?.[0]?.name || '';
    const material = selectedMaterial || product.materials?.[0] || product.primaryMaterial || '';

    if (!auth.token) {
      const items = loadGuestCart();
      const idx = items.findIndex(
        (i) =>
          (i.product._id === product._id || (product.slug && i.product.slug === product.slug)) &&
          i.selectedColor === color &&
          i.selectedMaterial === material
      );
      if (idx >= 0) {
        items[idx].quantity = Math.min(product.stock || 99, items[idx].quantity + quantity);
      } else {
        items.push({
          _id: `guest-${product._id || product.slug}-${Date.now()}`,
          product,
          quantity,
          selectedColor: color,
          selectedMaterial: material,
          price: product.price,
        });
      }
      saveGuestCart(items);
      return { items, ...computeTotals(items) };
    }

    try {
      const { data } = await api.post('/cart', {
        productId: product._id,
        productSlug: product.slug,
        quantity,
        selectedColor: color,
        selectedMaterial: material,
      });
      return data.cart;
    } catch (err) {
      return rejectWithValue(err.message);
    }
  }
);

export const updateCartItemQty = createAsyncThunk(
  'cart/updateQty',
  async ({ itemId, quantity }, { getState, rejectWithValue }) => {
    const { auth } = getState();
    if (!auth.token) {
      let items = loadGuestCart();
      if (quantity <= 0) {
        items = items.filter((i) => i._id !== itemId);
      } else {
        const found = items.find((i) => i._id === itemId);
        if (found) found.quantity = quantity;
      }
      saveGuestCart(items);
      return { items, ...computeTotals(items) };
    }
    try {
      const { data } = await api.put(`/cart/${itemId}`, { quantity });
      return data.cart;
    } catch (err) {
      return rejectWithValue(err.message);
    }
  }
);

export const removeFromCart = createAsyncThunk('cart/remove', async (itemId, { getState, rejectWithValue }) => {
  const { auth } = getState();
  if (!auth.token) {
    const items = loadGuestCart().filter((i) => i._id !== itemId);
    saveGuestCart(items);
    return { items, ...computeTotals(items) };
  }
  try {
    const { data } = await api.delete(`/cart/${itemId}`);
    return data.cart;
  } catch (err) {
    return rejectWithValue(err.message);
  }
});

export const clearCartAll = createAsyncThunk('cart/clear', async (_, { getState }) => {
  const { auth } = getState();
  localStorage.removeItem(GUEST_CART_KEY);
  if (auth.token) {
    await api.delete('/cart/clear').catch(() => {});
  }
  return { items: [], subtotal: 0, itemCount: 0 };
});

export const syncGuestCartOnLogin = createAsyncThunk('cart/syncGuest', async (_, { rejectWithValue }) => {
  try {
    return await runGuestCartSync();
  } catch (err) {
    return rejectWithValue(err.message);
  }
});

const initialGuest = loadGuestCart();
const initialTotals = computeTotals(initialGuest);

const cartSlice = createSlice({
  name: 'cart',
  initialState: {
    items: initialGuest,
    subtotal: initialTotals.subtotal,
    itemCount: initialTotals.itemCount,
    loading: false,
    error: null,
  },
  reducers: {
    resetCartState: (state) => {
      state.items = [];
      state.subtotal = 0;
      state.itemCount = 0;
    },
  },
  extraReducers: (builder) => {
    const setCart = (state, action) => {
      state.loading = false;
      state.items = action.payload?.items || [];
      state.subtotal = action.payload?.subtotal || 0;
      state.itemCount = action.payload?.itemCount || 0;
    };
    builder
      .addCase(fetchCart.fulfilled, setCart)
      .addCase(addToCart.pending, (state) => {
        state.loading = true;
      })
      .addCase(addToCart.fulfilled, setCart)
      .addCase(addToCart.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      .addCase(updateCartItemQty.fulfilled, setCart)
      .addCase(removeFromCart.fulfilled, setCart)
      .addCase(clearCartAll.fulfilled, setCart)
      .addCase(syncGuestCartOnLogin.fulfilled, setCart);
  },
});

export const { resetCartState } = cartSlice.actions;
export default cartSlice.reducer;
