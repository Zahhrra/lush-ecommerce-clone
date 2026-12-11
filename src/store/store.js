import { configureStore } from "@reduxjs/toolkit";
import auth from "./auth.slice";
import basket from "./basket.slice";

export const store = configureStore({
  reducer: {
    auth: auth,
    basket: basket
  },
});
store.subscribe(() => {
  const state = store.getState();
  localStorage.setItem("basket", JSON.stringify(state.basket));
});