export interface Product {
    _id: string;
    productName: string;
    productDescription: string;
    productPrice: number;
    productImage: string;
    quantity: number;
    products: any[];

    // Add other fields as necessary
}