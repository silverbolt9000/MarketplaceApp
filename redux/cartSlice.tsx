import { createSlice, PayloadAction } from '@reduxjs/toolkit';

interface Product {
    supplierId: any;
    id: string;
    name: string;
    price: number;
    image: string;
    quantity: number;
}

interface CartState {
    items: Product[];
    totalAmount: number;
}

const initialState: CartState = {
    items: [],
    totalAmount: 0,
};

const calculateTotal = (items: Product[]) =>
    items.reduce((sum, item) => sum + item.price * item.quantity, 0);

const cartSlice = createSlice({
    name: 'cart',
    initialState,
    reducers: {
        addItemToCart(state, action: PayloadAction<Product>) {
            const existingItem = state.items.find(item => item.id === action.payload.id);

            if (existingItem) {
                existingItem.quantity += action.payload.quantity || 1;
            } else {
                state.items.push({ ...action.payload, quantity: action.payload.quantity || 1 });
            }

            state.totalAmount = calculateTotal(state.items);
        },
        removeItemFromCart(state, action: PayloadAction<string>) {
            state.items = state.items.filter(item => item.id !== action.payload);
            state.totalAmount = calculateTotal(state.items);
        },
        increaseQuantity(state, action: PayloadAction<string>) {
            const item = state.items.find(item => item.id === action.payload);
            if (item) {
                item.quantity += 1;
                state.totalAmount = calculateTotal(state.items);
            }
        },
        decreaseQuantity(state, action: PayloadAction<string>) {
            const item = state.items.find(item => item.id === action.payload);
            if (item && item.quantity > 1) {
                item.quantity -= 1;
            } else {
                // Remove item caso quantidade chegue a 0
                state.items = state.items.filter(i => i.id !== action.payload);
            }
            state.totalAmount = calculateTotal(state.items);
        },
        clearCart(state) {
            state.items = [];
            state.totalAmount = 0;
        },
    },
});

export const {
    addItemToCart,
    removeItemFromCart,
    increaseQuantity,
    decreaseQuantity,
    clearCart
} = cartSlice.actions;

export default cartSlice.reducer;
