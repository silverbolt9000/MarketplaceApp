import { useEffect, useState } from 'react';
import { AlertModel } from '../models/alert';
import { AlertService } from '../services/IoT/AlertService';

export function useAlerts() {
    const [alerts, setAlerts] = useState<AlertModel[]>([]);
    const [loading, setLoading] = useState(true);

    const loadAlerts = async () => {
        try {
            const data = await AlertService.getActive();
            setAlerts(data);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        loadAlerts();

        const interval = setInterval(loadAlerts, 30000);
        return () => clearInterval(interval);
    }, []);

    return {
        alerts,
        alertCount: alerts.length,
        loading,
        reload: loadAlerts,
        resolve: async (id: string) => {
            await AlertService.resolve(id);
            await loadAlerts();
        }
    };
}
