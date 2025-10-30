// models/Order.ts
export interface Order {
    _id?: string;
    customerName: string;
    customerAddress: string;
    deliveryMethod: string;
    paymentMethod: string;
    products: {
        productId: string;
        name: string;
        quantity: number;
        price: number;
        supplierId: string;
    }[];
    totalAmount: number;
    supplierId: string;
    status: 'pending' | 'faturado' | 'cancelado';
    createdAt?: Date;
}
