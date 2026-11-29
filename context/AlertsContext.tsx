import React, { createContext, useContext, useEffect, useState } from 'react';
import { AlertModel } from '../models/Alert';
import { AlertService } from '../services/IoT/AlertService';

interface AlertsContextType {
    alerts: AlertModel[];
    alertCount: number;
    loading: boolean;
    reload: () => Promise<void>;
    resolve: (id: string) => Promise<void>;
}

const AlertsContext = createContext<AlertsContextType | null>(null);

export function AlertsProvider({ children }: { children: React.ReactNode }) {
    const [alerts, setAlerts] = useState<AlertModel[]>([]);
    const [alertCount, setAlertCount] = useState(0);
    const [loading, setLoading] = useState(true);

    const loadAlerts = async () => {
        setLoading(true);
        try {
            const [alertsData, count] = await Promise.all([
                AlertService.getActive(),
                AlertService.getActiveCount(),
            ]);
            setAlerts(alertsData ?? []);
            setAlertCount(count ?? 0);
        } catch (error) {
            // sem rede ou servidor fora: mantém os últimos alertas conhecidos
            console.log('Não foi possível atualizar os alertas.');
        } finally {
            setLoading(false);
        }
    };

    const resolve = async (id: string) => {
        // optimistic update
        setAlerts(prev => prev.filter(alert => alert._id !== id));
        setAlertCount(prev => Math.max(prev - 1, 0));

        try {
            await AlertService.resolve(id);
        } catch {
            // rollback completo
            await loadAlerts();
        }
    };


    useEffect(() => {
        loadAlerts();
        const interval = setInterval(loadAlerts, 30000);
        return () => clearInterval(interval);
    }, []);

    return (
        <AlertsContext.Provider
            value={{
                alerts,
                alertCount,
                loading,
                reload: loadAlerts,
                resolve,
            }}
        >
            {children}
        </AlertsContext.Provider>
    );
}

export function useAlerts() {
    const ctx = useContext(AlertsContext);
    if (!ctx) {
        throw new Error('useAlerts must be used inside AlertsProvider');
    }
    return ctx;
}
