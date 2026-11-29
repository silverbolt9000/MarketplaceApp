import api from '../middleware/api';
import { Device } from '../../models/Device';

export const DevicesService = {
    getAll: async (): Promise<Device[]> => {
        const response = await api.get('/devices');
        return response.data;
    },

    create: async (device: Partial<Device> & { deviceId: string; name: string; type: string }): Promise<Device> => {
        const response = await api.post('/devices', device);
        return response.data;
    },
};

export type { Device };

/** Gera nova chave para o dispositivo (a anterior deixa de funcionar) */
export const regenerateDeviceKey = async (deviceId: string): Promise<string> => {
    const response = await api.post(`/devices/${deviceId}/api-key`);
    return response.data.apiKey;
};

