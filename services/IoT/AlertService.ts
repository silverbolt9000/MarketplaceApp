import api from '../middleware/api';
import { AlertModel } from '../../models/alert';

export const AlertService = {
    // Lista alertas ativos
    getActive() {
        return api.get('/alerts/active').then(res => res.data.data);
    },

    getActiveCount() {
        return api.get('/alerts/active/count').then(res => res.data.data);
    },


    // Resolver alerta
    resolve: async (alertId: string): Promise<AlertModel> => {
        const response = await api.patch(`/alerts/${alertId}/resolve`);
        return response.data.data;
    },

    // fazer um get pra mostrar os alertas resolvidos
    getResolved() {
        return api.get('/alerts/resolved').then(res => res.data.data);
    },
};
