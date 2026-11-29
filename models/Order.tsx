// models/Order.ts — espelha o modelo de pedidos da API
export type OrderStatus = 'pending' | 'confirmed' | 'preparing' | 'shipped' | 'delivered' | 'cancelled';
export type PaymentMethod = 'pix' | 'boleto' | 'credit_card' | 'on_delivery' | 'to_agree';
export type ShippingMethod = 'normal' | 'express' | 'pickup';
export type PaymentStatus = 'pending' | 'paid' | 'refunded';

export interface OrderItem {
    productId: string;
    name: string;
    unit?: string;
    image?: string;
    listedUnitPrice?: number;
    unitPrice: number;
    proposed?: boolean;
    quantity: number;
    subtotal: number;
}

export interface OrderAddress {
    street?: string;
    number?: string;
    city?: string;
    state?: string;
    cep?: string;
    reference?: string;
}

export interface Order {
    _id: string;
    orderNumber: string;
    buyerId: string | { _id: string; name: string; email: string; phone?: string };
    supplierId: string | { _id: string; supplierName: string; supplierPhone?: string; supplierWhatsApp?: string; supplierEmail?: string };
    farmId?: string;
    orderType?: 'input' | 'produce';
    hasProposal?: boolean;
    items: OrderItem[];
    itemsTotal: number;
    shippingCost: number;
    total: number;
    paymentMethod: PaymentMethod;
    paymentStatus: PaymentStatus;
    shippingMethod: ShippingMethod;
    deliveryAddress?: OrderAddress;
    notes?: string;
    status: OrderStatus;
    statusHistory: { status: OrderStatus; at: string; by?: string; note?: string }[];
    createdAt: string;
    updatedAt: string;
}

export interface CreateOrderInput {
    items: { productId: string; quantity: number; proposedUnitPrice?: number }[];
    paymentMethod: PaymentMethod;
    shippingMethod: ShippingMethod;
    farmId?: string;
    deliveryAddress?: OrderAddress;
    notes?: string;
    clientRequestId?: string;
}

export const ORDER_STATUS_LABEL: Record<OrderStatus, string> = {
    pending: 'Aguardando vendedor',
    confirmed: 'Confirmado',
    preparing: 'Em separação',
    shipped: 'Enviado',
    delivered: 'Entregue',
    cancelled: 'Cancelado',
};

export const ORDER_STATUS_COLOR: Record<OrderStatus, string> = {
    pending: '#F9A825',
    confirmed: '#1976D2',
    preparing: '#6A1B9A',
    shipped: '#00838F',
    delivered: '#2E7D32',
    cancelled: '#C62828',
};

// Próximos passos que o fornecedor pode dar
export const NEXT_STATUS: Record<OrderStatus, OrderStatus[]> = {
    pending: ['confirmed', 'cancelled'],
    confirmed: ['preparing', 'cancelled'],
    preparing: ['shipped', 'cancelled'],
    shipped: ['delivered'],
    delivered: [],
    cancelled: [],
};

export const PAYMENT_LABEL: Record<PaymentMethod, string> = {
    pix: 'Pix',
    boleto: 'Boleto',
    credit_card: 'Cartão de crédito',
    on_delivery: 'Na entrega',
    to_agree: 'A combinar',
};

export const SHIPPING_LABEL: Record<ShippingMethod, string> = {
    normal: 'Entrega normal',
    express: 'Entrega expressa',
    pickup: 'Retirar no vendedor',
};
