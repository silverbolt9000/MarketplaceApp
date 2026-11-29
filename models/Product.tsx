// models/Product.ts
export type InputType = 'DEFENSIVO' | 'FERTILIZANTE' | 'SEMENTE' | 'MAQUINÁRIO' | 'OUTROS';
export type ProduceType = 'GRAOS' | 'HORTIFRUTI' | 'FRUTAS' | 'PROTEINA_ANIMAL' | 'LATICINIOS' | 'PRODUCAO_OUTROS';
export type ProductType = InputType | ProduceType;

/** input = insumo vendido por fornecedor; produce = produção anunciada por produtor */
export type ListingType = 'input' | 'produce';

export const PRODUCT_TYPE_LABEL: Record<ProductType, string> = {
  DEFENSIVO: 'Defensivos',
  FERTILIZANTE: 'Fertilizantes',
  SEMENTE: 'Sementes',
  'MAQUINÁRIO': 'Máquinas',
  OUTROS: 'Outros',
  GRAOS: 'Grãos',
  HORTIFRUTI: 'Hortifrúti',
  FRUTAS: 'Frutas',
  PROTEINA_ANIMAL: 'Proteína animal',
  LATICINIOS: 'Laticínios',
  PRODUCAO_OUTROS: 'Outros',
};

export const INPUT_TYPES: InputType[] = ['DEFENSIVO', 'FERTILIZANTE', 'SEMENTE', 'MAQUINÁRIO', 'OUTROS'];
export const PRODUCE_TYPES: ProduceType[] = ['GRAOS', 'HORTIFRUTI', 'FRUTAS', 'PROTEINA_ANIMAL', 'LATICINIOS', 'PRODUCAO_OUTROS'];

/** Unidades comuns de venda da produção */
export const PRODUCE_UNITS = ['saca 60kg', 'tonelada', 'kg', 'caixa', 'dúzia', 'litro', 'cabeça', 'unidade'];

export interface SellerRef {
  _id: string;
  supplierName?: string;
  supplierPhone?: string;
  supplierEmail?: string;
  supplierWhatsApp?: string;
  supplierImage?: string;
  supplierCity?: string;
  supplierState?: string;
  sellerType?: 'supplier' | 'producer';
  ownerId?: string;
}

export interface FarmRef {
  _id: string;
  farmName?: string;
  address?: { city?: string; state?: string };
}

export interface ProductBase {
  _id?: string;
  productId?: string;
  listingType?: ListingType;
  productName: string;
  productManufacturer?: string;
  productDescription: string;
  productPrice: number;
  productQuantity: number;
  productImage?: string;
  productType: ProductType;
  additionalInfo?: Record<string, any>;
  category?: string;
  supplierId: string | SellerRef;
  unit?: string;
  details?: Record<string, any>;
  active?: boolean;
  // Produção
  farmId?: string | FarmRef;
  harvest?: string;
  minOrderQuantity?: number;
  priceNegotiable?: boolean;
  availableFrom?: string;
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

/** "Passo Fundo/RS" a partir da fazenda ou do vendedor */
export const productOrigin = (p: ProductBase): string => {
  const farm = typeof p.farmId === 'object' ? p.farmId : undefined;
  const seller = typeof p.supplierId === 'object' ? p.supplierId : undefined;
  const city = farm?.address?.city || seller?.supplierCity;
  const state = farm?.address?.state || seller?.supplierState;
  return [city, state].filter(Boolean).join('/');
};

export const sellerOf = (p: ProductBase): SellerRef | undefined =>
  typeof p.supplierId === 'object' ? p.supplierId : undefined;
