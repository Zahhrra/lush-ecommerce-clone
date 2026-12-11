import { createSlice } from "@reduxjs/toolkit";

const getBasketKey = (uid) => {
  if (uid) {
    return `basket_${uid}`;
  }
  return "basket_guest";
};

const loadFromLocalStorage = (uid) => {
  try {
    const key = getBasketKey(uid);
    const data = localStorage.getItem(key);
    return data ? JSON.parse(data) : [];
  } catch {
    return [];
  }
};

const saveToLocalStorage = (uid, basket) => {
  try {
    const key = getBasketKey(uid);
    localStorage.setItem(key, JSON.stringify(basket));
  } catch { }
};

const basketSlice = createSlice({
  name: "basket",
  initialState: loadFromLocalStorage(null),
  reducers: {
    syncBasketWithUser: (state, action) => {
      const uid = action.payload;
      const currentItems = loadFromLocalStorage(uid);
      state.length = 0;
      state.push(...currentItems);
    },

    addToBasket: (state, action) => {
      const { id, size, quantity, userUid } = action.payload;
      const existing = state.find((item) => item.id === id && item.size === size);

      if (existing) {
        existing.quantity += quantity || 1;
      } else {
        const productData = { ...action.payload };
        delete productData.userUid;
        state.push({ ...productData, quantity: quantity || 1 });
      }

      saveToLocalStorage(userUid, state);
    },

    removeFromBasket: (state, action) => {
      const { id, size, userUid } = action.payload;
      const index = state.findIndex((p) => p.id === id && p.size === size);
      if (index !== -1) state.splice(index, 1);

      saveToLocalStorage(userUid, state);
    },

    increaseQuantity: (state, action) => {
      const { id, size, userUid } = action.payload;
      const item = state.find(i => i.id === id && i.size === size);
      if (item) {
        item.quantity += 1;
      }
      saveToLocalStorage(userUid, state);
    },

    decreaseQuantity: (state, action) => {
      const { id, size, userUid } = action.payload;
      const item = state.find((p) => p.id === id && p.size === size);
      if (item) {
        if (item.quantity > 1) {
          item.quantity -= 1;
        } else {
          const index = state.indexOf(item);
          state.splice(index, 1);
        }
      }

      saveToLocalStorage(userUid, state);
    },

    updateSize: (state, action) => {
      const { id, oldSize, newSize, newPrice, userUid } = action.payload;

      if (oldSize === newSize) return;

      const oldIndex = state.findIndex((item) => item.id === id && item.size === oldSize);

      if (oldIndex !== -1) {
        const sameSizeIndex = state.findIndex((item) => item.id === id && item.size === newSize);

        if (sameSizeIndex !== -1) {
          state[sameSizeIndex].quantity += state[oldIndex].quantity;
          state.splice(oldIndex, 1);
        } else {
          state[oldIndex] = {
            ...state[oldIndex],
            size: newSize,
            price: newPrice,
          };
        }
      }

      saveToLocalStorage(userUid, state);
    },

    clearBasket: (state, action) => {
      const userUid = action.payload;
      state.length = 0;
      saveToLocalStorage(userUid, state);
    },
  },
});

export const {
  addToBasket,
  removeFromBasket,
  decreaseQuantity,
  updateSize,
  clearBasket,
  increaseQuantity,
  syncBasketWithUser
} = basketSlice.actions;

export default basketSlice.reducer;