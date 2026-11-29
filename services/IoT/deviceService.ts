import api from '../middleware/api';
import { Device } from '../../models/Device';

export const DevicesService = {
    getAll: async (): Promise<Device[]> => {
        const response = await api.get('/devices');
        return response.data;
    },

    create: async (device: Omit<Device, '_id'>): Promise<Device> => {
        const response = await api.post('/devices', device);
        return response.data;
    },
};

export type { Device };

