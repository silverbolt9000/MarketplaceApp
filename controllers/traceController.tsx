// Controlador para rastreamento de produtos
import { TraceStep } from '../models/TraceStep';
import { api } from '../services/api'; // suponha que você tenha configurado uma base API

export const fetchProductTrace = async (productId: string): Promise<TraceStep[]> => {
    try {
        const response = await api.get(`/trace/${productId}`);
        return response.data;
    } catch (error) {
        console.error('Erro ao buscar rastreio:', error);
        return [];
    }
};

    export const getAllProducts = async (): Promise<TraceStep[]> => {
    try {
        const response = await api.get('/trace');
        return response.data;
    } catch (error) {
        console.error('Erro ao buscar produtos:', error);
        return [];
    }}

    export async function getTraceByProductId(productId: string): Promise<TraceStep[]> {
        const response = await api.get(`/trace/${productId}`);
        return response.data;
    }

    export async function addTraceStep(step: TraceStep): Promise<TraceStep> {
        const response = await api.post('/trace', step);
        return response.data;
    }