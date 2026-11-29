export interface Supplier {
    _id?: string;
    id?: string;
    ownerId?: string;
    sellerType?: 'supplier' | 'producer';
    farmId?: string;
    supplierName: string;
    supplierCNPJ: string;
    supplierPhone: string;
    supplierEmail: string;
    supplierImage?: string;
    supplierWhatsApp?: string;
    supplierAddress?: string;
    supplierCity?: string;
    supplierState?: string;
    productType?: string;
    supplierDescription?: string;
}
