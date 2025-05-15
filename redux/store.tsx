import { configureStore } from '@reduxjs/toolkit';
import cartReducer from './cartSlice';
import productsReducer from './productsSlice'; // Importe o reducer

export const store = configureStore({
    reducer: {
        cart: cartReducer,
        products: productsReducer, // Adicione o reducer de produtos
    },
});

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;
