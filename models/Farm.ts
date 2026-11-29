export interface FarmAddress {
    cep?: string;
    street?: string;
    number?: string;
    city?: string;
    state?: string;
}

export interface Farm {
    _id: string;
    farmName: string;
    cnpj?: string;
    cpf?: string;
    ownerName?: string;
    phone?: string;
    email?: string;
    address?: FarmAddress;
    location?: { lat?: number; lon?: number };
    totalArea?: number;
    mainCrops?: string[];
    createdAt?: string;
}

export type FarmInput = Omit<Farm, '_id' | 'createdAt'>;
