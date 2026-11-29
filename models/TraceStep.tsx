// models/TraceStep.ts
export interface TraceStep {
    _id?: string;
    productId: string;
    stage: string;
    responsible?: string;
    timestamp?: string;
    location?: string;
    blockchainHash?: string;
}