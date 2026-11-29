import { api } from './middleware/api';

export type NotificationType = 'order_new' | 'order_proposal' | 'order_status' | 'order_payment' | 'iot_alert' | 'system';

export interface AppNotification {
    _id: string;
    type: NotificationType;
    title: string;
    message: string;
    relatedTo?: { kind: 'order' | 'alert' | 'product' | 'lot'; id: string };
    read: boolean;
    createdAt: string;
}

export const NotificationService = {
    list: async (unread = false): Promise<AppNotification[]> => {
        const { data } = await api.get('/notifications', { params: { unread: unread || undefined, limit: 50 } });
        return data;
    },
    unreadCount: async (): Promise<number> => {
        const { data } = await api.get('/notifications/unread-count');
        return data;
    },
    markRead: async (id: string) => { await api.patch(`/notifications/${id}/read`); },
    markAllRead: async () => { await api.patch('/notifications/read-all'); },
};
