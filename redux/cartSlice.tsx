import { createSlice, PayloadAction } from '@reduxjs/toolkit';

export interface CartItem {
    supplierId: any;
    supplierName?: string;
    id: string; // _id do produto
    name: string;
    price: number; // preço anunciado
    image: string;
    quantity: number;
    maxQuantity?: number; // estoque no momento em que foi adicionado
    minQuantity?: number; // quantidade mínima por pedido (produção)
    unit?: string;
    listingType?: 'input' | 'produce';
    priceNegotiable?: boolean;
    proposedUnitPrice?: number; // proposta do comprador (só se o anúncio aceitar)
}

interface CartState {
    items: CartItem[];
    totalAmount: number;
}

const initialState: CartState = {
    items: [],
    totalAmount: 0,
};

/** Preço que vale para o item: a proposta, se houver, senão o anunciado */
export const effectivePrice = (item: CartItem) => item.proposedUnitPrice ?? item.price;

const calculateTotal = (items: CartItem[]) =>
    Math.round(items.reduce((sum, item) => sum + effectivePrice(item) * item.quantity, 0) * 100) / 100;

const clampQuantity = (item: CartItem, quantity: number) => {
    let q = Math.max(quantity, item.minQuantity || 0);
    if (item.maxQuantity !== undefined) q = Math.min(q, item.maxQuantity);
    return Math.round(q * 1000) / 1000;
};

const cartSlice = createSlice({
    name: 'cart',
    initialState,
    reducers: {
        addItemToCart(state, action: PayloadAction<CartItem>) {
            const incoming = action.payload;
            const existing = state.items.find(item => item.id === incoming.id);
            const addQty = incoming.quantity || 1;

            if (existing) {
                existing.quantity = clampQuantity(existing, existing.quantity + addQty);
                if (incoming.proposedUnitPrice !== undefined) existing.proposedUnitPrice = incoming.proposedUnitPrice;
            } else {
                const item = { ...incoming, quantity: addQty };
                item.quantity = clampQuantity(item, addQty);
                state.items.push(item);
            }
            state.totalAmount = calculateTotal(state.items);
        },
        removeItemFromCart(state, action: PayloadAction<string>) {
            state.items = state.items.filter(item => item.id !== action.payload);
            state.totalAmount = calculateTotal(state.items);
        },
        increaseQuantity(state, action: PayloadAction<string>) {
            const item = state.items.find(i => i.id === action.payload);
            if (item) {
                item.quantity = clampQuantity(item, item.quantity + 1);
                state.totalAmount = calculateTotal(state.items);
            }
        },
        decreaseQuantity(state, action: PayloadAction<string>) {
            const item = state.items.find(i => i.id === action.payload);
            if (!item) return;
            const floor = Math.max(item.minQuantity || 0, 1);
            if (item.quantity - 1 >= floor) {
                item.quantity -= 1;
            } else {
                // abaixo do mínimo: remove do carrinho
                state.items = state.items.filter(i => i.id !== action.payload);
            }
            state.totalAmount = calculateTotal(state.items);
        },
        setItemQuantity(state, action: PayloadAction<{ id: string; quantity: number }>) {
            const item = state.items.find(i => i.id === action.payload.id);
            if (item && action.payload.quantity > 0) {
                item.quantity = clampQuantity(item, action.payload.quantity);
                state.totalAmount = calculateTotal(state.items);
            }
        },
        setProposal(state, action: PayloadAction<{ id: string; price?: number }>) {
            const item = state.items.find(i => i.id === action.payload.id);
            if (item && item.priceNegotiable) {
                item.proposedUnitPrice = action.payload.price && action.payload.price > 0 ? action.payload.price : undefined;
                state.totalAmount = calculateTotal(state.items);
            }
        },
        hydrateCart(state, action: PayloadAction<CartState>) {
            state.items = Array.isArray(action.payload?.items) ? action.payload.items : [];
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
    setItemQuantity,
    setProposal,
    clearCart,
    hydrateCart,
} = cartSlice.actions;

export default cartSlice.reducer;
