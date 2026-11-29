import { configureStore } from '@reduxjs/toolkit';
import AsyncStorage from '@react-native-async-storage/async-storage';
import cartReducer, { hydrateCart } from './cartSlice';

export const store = configureStore({
    reducer: {
        cart: cartReducer,
    },
});

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;

// ---- Carrinho persistente: salva no aparelho a cada mudança e restaura ao abrir o app ----
const CART_KEY = '@DigiAgroNext:cart';

AsyncStorage.getItem(CART_KEY)
    .then((saved) => {
        if (saved) store.dispatch(hydrateCart(JSON.parse(saved)));
    })
    .catch(() => undefined);

let lastSaved = '';
store.subscribe(() => {
    const serialized = JSON.stringify(store.getState().cart);
    if (serialized !== lastSaved) {
        lastSaved = serialized;
        AsyncStorage.setItem(CART_KEY, serialized).catch(() => undefined);
    }
});
