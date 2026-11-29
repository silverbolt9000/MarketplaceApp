/**
 * Funções de acesso à API usadas pelas telas.
 * Todas usam a instância `api` (token + formato padrão já desembrulhado).
 */
import { api } from './api';
import { Product } from '../../models/Product';
import { Supplier } from '../../models/Supplier';
import { Farm, FarmInput } from '../../models/Farm';
import { CreateOrderInput, Order, OrderStatus, PaymentStatus } from '../../models/Order';
import { TraceStep } from '../../models/TraceStep';

export interface ListParams {
    q?: string;
    page?: number;
    limit?: number;
    [key: string]: string | number | boolean | undefined;
}

/* =========================== PRODUCTS =========================== */

export const getAllProducts = async (params: ListParams = {}): Promise<Product[]> => {
    const { data } = await api.get('/products', { params: { limit: 50, ...params } });
    return data;
};

export const getProduct = async (id: string): Promise<Product> => {
    const { data } = await api.get(`/products/${id}`);
    return data;
};

export const createProduct = async (product: Partial<Product> & Record<string, any>): Promise<Product> => {
    const { data } = await api.post('/products', product);
    return data;
};

export const updateProduct = async (id: string, changes: Record<string, any>): Promise<Product> => {
    const { data } = await api.put(`/products/${id}`, changes);
    return data;
};

/** Pausa o anúncio (some do mercado; pode ser reativado com updateProduct(id, { active: true })) */
export const pauseProduct = async (id: string): Promise<void> => {
    await api.delete(`/products/${id}`);
};

/** Produtos/anúncios das lojas e bancas do usuário logado (inclui pausados) */
export const getMyProducts = async (listingType?: 'input' | 'produce'): Promise<Product[]> => {
    const { data } = await api.get('/products/mine', { params: { listingType } });
    return data;
};

/* =========================== SUPPLIERS =========================== */

export const getSuppliers = async (params: ListParams = {}): Promise<Supplier[]> => {
    const { data } = await api.get('/suppliers', { params: { limit: 50, ...params } });
    return data;
};

/** Fornecedores que o usuário logado administra */
export const getMySuppliers = (): Promise<Supplier[]> => getSuppliers({ mine: true });

export const getSupplierById = async (id: string): Promise<Supplier> => {
    const { data } = await api.get(`/suppliers/${id}`);
    return data;
};

export const getSupplierProducts = async (id: string): Promise<Product[]> => {
    const { data } = await api.get(`/suppliers/${id}/products`);
    return data;
};

/**
 * Banca do produtor para vender a produção de uma fazenda.
 * Se já existir para a fazenda, a API devolve a existente.
 */
export const ensureProducerStore = async (farmId: string): Promise<Supplier> => {
    const { data } = await api.post('/suppliers', { sellerType: 'producer', farmId });
    return data;
};

export const createSupplier = async (supplier: Supplier): Promise<Supplier> => {
    const { data } = await api.post('/suppliers', supplier);
    return data;
};

export const updateSupplier = async (supplier: Supplier): Promise<Supplier> => {
    const id = supplier._id || supplier.id;
    if (!id) throw new Error('Supplier ID é obrigatório para atualização');
    const { data } = await api.put(`/suppliers/${id}`, supplier);
    return data;
};

/* =========================== ORDERS =========================== */

/** Cria os pedidos do carrinho (a API devolve um pedido por fornecedor). */
export const createOrders = async (input: CreateOrderInput): Promise<Order[]> => {
    const { data } = await api.post('/orders', input);
    return data;
};

export const getOrders = async (status?: OrderStatus): Promise<Order[]> => {
    const { data } = await api.get('/orders/me', { params: { status } });
    return data;
};

export const getReceivedOrders = async (status?: OrderStatus): Promise<Order[]> => {
    const { data } = await api.get('/orders/received', { params: { status } });
    return data;
};

export const getOrder = async (id: string): Promise<Order> => {
    const { data } = await api.get(`/orders/${id}`);
    return data;
};

export const updateOrderStatus = async (id: string, status: OrderStatus, note?: string): Promise<Order> => {
    const { data } = await api.patch(`/orders/${id}/status`, { status, note });
    return data;
};

export const updateOrderPayment = async (id: string, paymentStatus: PaymentStatus): Promise<Order> => {
    const { data } = await api.patch(`/orders/${id}/payment`, { paymentStatus });
    return data;
};

/* =========================== TRACEABILITY =========================== */

export const getTraceableProducts = async (): Promise<TraceStep[]> => {
    const { data } = await api.get('/trace');
    return data;
};

export const getTraceByProductId = async (productId: string): Promise<TraceStep[]> => {
    const { data } = await api.get(`/trace/${productId}`);
    return data;
};

export const addTraceStep = async (step: Partial<TraceStep>): Promise<TraceStep> => {
    const { data } = await api.post('/trace', step);
    return data;
};

/* =========================== FARMS =========================== */

export const getFarms = async (): Promise<Farm[]> => {
    const { data } = await api.get('/farms');
    return data;
};

/** Primeira fazenda do usuário (compatibilidade). Lança 404 se não houver. */
export const getFarmData = async (): Promise<Farm> => {
    const { data } = await api.get('/farm');
    return data;
};

export const createFarm = async (farm: FarmInput): Promise<Farm> => {
    const { data } = await api.post('/farms', farm);
    return data;
};

export const updateFarm = async (id: string, farm: Partial<FarmInput>): Promise<Farm> => {
    const { data } = await api.put(`/farms/${id}`, farm);
    return data;
};

export const deleteFarm = async (id: string): Promise<void> => {
    await api.delete(`/farms/${id}`);
};
