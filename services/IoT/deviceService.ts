import api from '../middleware/api';
import { Device } from '../../models/device';

export const DevicesService = {
    getAll: async (): Promise<Device[]> => {
        const response = await api.get('/devices');
        return response.data.data;
    },

    create: async (device: Omit<Device, '_id'>): Promise<Device> => {
        const response = await api.post('/devices', device);
        return response.data.data;
    },
};

export type { Device };

