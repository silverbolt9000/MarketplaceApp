// models/Product.ts
export type ProductType = 'DEFENSIVO' | 'FERTILIZANTE' | 'SEMENTE' | 'MAQUINÁRIO' | 'OUTROS';

export interface ProductBase {
  _id?: string;
  productId?: string; // ID do produto, opcional
  productName: string;
  productManufacturer: string; // ✅ Campo alinhado com backend
  productDescription: string;
  productPrice: number;
  productQuantity: number;
  productImage?: string;
  productType: ProductType;
  additionalInfo?: Record<string, any>;
  category?: string;
  supplierId: string | { _id: string; supplierName?: string; supplierPhone?: string; supplierEmail?: string; supplierWhatsApp?: string; supplierImage?: string };
  unit?: string;
  details?: Record<string, any>;
  blockchainHash?: string;
  blockchainTimestamp?: string;
}


export interface MachineryProduct extends ProductBase {
  machineType?: string;
  power?: string;
  fuelType?: string;
  fieldCapacity?: string;
}

export interface DefensiveProduct extends ProductBase {
  chemicalComposition?: string;
  targetPests?: string;
  applicationMode?: string;
  safetyLevel?: 'Baixo' | 'Médio' | 'Alto';
}

export interface FertilizerProduct extends ProductBase {
  nutrientComposition?: string;
  releaseSpeed?: 'Rápido' | 'Controlado' | 'Lento';
  applicationSeason?: string;
}

export type Product = DefensiveProduct | FertilizerProduct | MachineryProduct;
