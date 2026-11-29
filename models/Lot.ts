export type LotStatus = 'growing' | 'harvested' | 'stored' | 'sold';
export type StepType = 'planting' | 'fertilizing' | 'spraying' | 'irrigation' | 'harvesting' | 'storage'
    | 'processing' | 'transport' | 'sale' | 'inspection' | 'other';

export const STEP_LABEL: Record<StepType, string> = {
    planting: 'Plantio',
    fertilizing: 'Adubação',
    spraying: 'Aplicação',
    irrigation: 'Irrigação',
    harvesting: 'Colheita',
    storage: 'Armazenagem',
    processing: 'Beneficiamento',
    transport: 'Transporte',
    sale: 'Venda',
    inspection: 'Inspeção',
    other: 'Outra',
};

export const LOT_STATUS_LABEL: Record<LotStatus, string> = {
    growing: 'Em cultivo',
    harvested: 'Colhido',
    stored: 'Armazenado',
    sold: 'Vendido',
};

export interface LotStep {
    _id: string;
    type: StepType;
    stage: string;
    description?: string;
    timestamp: string;
    location?: string;
    inputs?: { name: string; quantity?: number; unit?: string }[];
    images?: string[];
    responsible?: string;
}

export interface Lot {
    _id: string;
    code: string;
    farmId: string | { _id: string; farmName?: string; address?: { city?: string; state?: string } };
    productId?: string | { _id: string; productName?: string } | null;
    crop: string;
    harvest?: string;
    field?: string;
    quantity?: number;
    unit?: string;
    description?: string;
    status: LotStatus;
    isPublic?: boolean;
    steps?: LotStep[];
    integrity?: boolean;
    createdAt: string;
}
