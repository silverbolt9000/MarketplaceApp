export interface Supplier {
    id?: string;
    supplierName: string;
    supplierCNPJ: string;
    supplierPhone: string;
    supplierEmail: string;
    supplierImage: string;
    supplierWhatsApp?: string;
    supplierAddress?: string;
    productType?: string;
    supplierDescription?: string;

    // Add other fields as necessary
}