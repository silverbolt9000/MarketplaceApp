import { api } from './middleware/api';
import { SERVER_URL } from '../config/env';
import { Lot, LotStep } from '../models/Lot';

export const LotService = {
    list: async (): Promise<Lot[]> => (await api.get('/lots')).data,
    get: async (id: string): Promise<Lot> => (await api.get(`/lots/${id}`)).data,
    create: async (lot: Partial<Lot> & { farmId: string; crop: string }): Promise<Lot> => (await api.post('/lots', lot)).data,
    update: async (id: string, changes: Record<string, any>): Promise<Lot> => (await api.put(`/lots/${id}`, changes)).data,
    addStep: async (id: string, step: Partial<LotStep>): Promise<LotStep> => (await api.post(`/lots/${id}/steps`, step)).data,
    byProduct: async (productId: string): Promise<{ code: string; crop: string; harvest?: string } | null> => {
        try {
            return (await api.get(`/lots/by-product/${productId}`)).data;
        } catch {
            return null;
        }
    },
};

/** Página pública do lote (o que o QR code abre) */
export const lotPublicUrl = (code: string) => `${SERVER_URL}/rastreio/${code}`;
/** Imagem PNG do QR code */
export const lotQrUrl = (code: string) => `${SERVER_URL}/api/public/lots/${code}/qr.png`;
