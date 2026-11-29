import { useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { useNotifications } from '../context/NotificationsContext';
import { navigationRef } from '../navigation/navigationRef';
import { PushData, startPush, stopPushListeners } from '../services/pushService';

/** Liga o push quando há usuário logado e trata o toque na notificação. */
export default function PushManager() {
    const { user } = useAuth();
    const { refresh } = useNotifications();

    useEffect(() => {
        if (!user) return undefined;

        const open = (data: PushData) => {
            refresh();
            const go = () => {
                if (!navigationRef.isReady()) {
                    setTimeout(go, 300);
                    return;
                }
                if (data.kind === 'order' && data.id) navigationRef.navigate('OrderDetails', { orderId: data.id });
                else if (data.kind === 'alert') navigationRef.navigate('AlertScreen');
                else if (data.kind === 'lot' && data.id) navigationRef.navigate('LotDetail', { lotId: data.id });
                else navigationRef.navigate('Notifications');
            };
            go();
        };

        startPush(() => refresh(), open);
        return () => stopPushListeners();
    }, [user, refresh]);

    return null;
}
