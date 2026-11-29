import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { AppState } from 'react-native';
import { NotificationService } from '../services/notificationService';

interface NotificationsContextType {
    unreadCount: number;
    refresh: () => Promise<void>;
}

const NotificationsContext = createContext<NotificationsContextType>({ unreadCount: 0, refresh: async () => undefined });

/** Contador de notificações não lidas (consulta a cada 30 s e ao voltar para o app). */
export function NotificationsProvider({ children }: { children: React.ReactNode }) {
    const [unreadCount, setUnreadCount] = useState(0);

    const refresh = useCallback(async () => {
        try {
            setUnreadCount(await NotificationService.unreadCount());
        } catch {
            // sem rede: mantém o último valor
        }
    }, []);

    useEffect(() => {
        refresh();
        const interval = setInterval(refresh, 30000);
        const sub = AppState.addEventListener('change', (s) => { if (s === 'active') refresh(); });
        return () => { clearInterval(interval); sub.remove(); };
    }, [refresh]);

    return (
        <NotificationsContext.Provider value={{ unreadCount, refresh }}>
            {children}
        </NotificationsContext.Provider>
    );
}

export const useNotifications = () => useContext(NotificationsContext);
