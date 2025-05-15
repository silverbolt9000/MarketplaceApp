// redux/productsSlice.ts
import { createSlice, PayloadAction } from '@reduxjs/toolkit';

interface Product {
    id: string;
    name: string;
    description: string;
    price: number;
    image: string;
    quantity: number;
}

interface ProductsState {
    products: Product[];
}

const initialState: ProductsState = {
    products: [],
};

const productsSlice = createSlice({
    name: 'products',
    initialState,
    reducers: {
        setProducts(state, action: PayloadAction<Product[]>) {
            state.products = action.payload;
        },
        // Adicione outros reducers conforme necessário
    },
});

export const { setProducts } = productsSlice.actions;
export default productsSlice.reducer;
