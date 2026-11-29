export interface Supplier {
    _id?: string;
    id?: string;
    ownerId?: string;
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
