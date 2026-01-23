import { api } from './api';
import { Product } from '../../models/Product';
import { Supplier } from '../../models/Supplier';

/* ===========================
   PRODUCTS
=========================== */

export const getAllProducts = async (): Promise<Product[]> => {
    const { data } = await api.get('/products');
    return data.products ?? data;
};

export const getProduct = async (id: string): Promise<Product> => {
    const { data } = await api.get(`/products/${id}`);
    return data;
};

export const createProduct = async (product: Product): Promise<Product> => {
    const { data } = await api.post('/products', product);
    return data;
};

/* ===========================
   SUPPLIERS
=========================== */

export const getSuppliers = async (): Promise<Supplier[]> => {
    const { data } = await api.get('/suppliers');
    return data.suppliers ?? data;
};

export const getSupplierById = async (id: string): Promise<Supplier> => {
    const { data } = await api.get(`/suppliers/${id}`);
    return data;
};

export const createSupplier = async (supplier: Supplier): Promise<Supplier> => {
    const { data } = await api.post('/suppliers', supplier);
    return data;
};

export const updateSupplier = async (supplier: Supplier): Promise<Supplier> => {
    if (!supplier.id) {
        throw new Error('Supplier ID é obrigatório para atualização');
    }

    const { data } = await api.put(`/suppliers/${supplier.id}`, supplier);
    return data;
};

/* ===========================
   ORDERS
=========================== */

export const getOrders = async () => {
    const { data } = await api.get('/orders');
    return data;
};

export const getOrder = async (id: string) => {
    const { data } = await api.get(`/orders/${id}`);
    return data;
};

/* ===========================
   TRACEABILITY
=========================== */

export const getTraceableProducts = async () => {
    const { data } = await api.get('/trace');
    return data;
};

/* ===========================
   FARM
=========================== */

export const getFarmData = async () => {
    const { data } = await api.get('/farm');
    return data;
};
