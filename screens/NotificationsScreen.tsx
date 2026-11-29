import React, { useCallback, useState } from 'react';
import { FlatList, RefreshControl, StyleSheet, View } from 'react-native';
import { Button, List, Text } from 'react-native-paper';
import { useFocusEffect, useNavigation } from '@react-navigation/native';
import { StackNavigationProp } from '@react-navigation/stack';
import { RootStackParamList } from '../navigation/RootStackParamList';
import { AppNotification, NotificationService, NotificationType } from '../services/notificationService';
import { useNotifications } from '../context/NotificationsContext';

const ICON: Record<NotificationType, string> = {
    order_new: 'cart-arrow-down',
    order_proposal: 'handshake',
    order_status: 'truck-delivery',
    order_payment: 'cash-check',
    iot_alert: 'alert',
    system: 'information',
};

const timeAgo = (iso: string) => {
    const min = Math.round((Date.now() - new Date(iso).getTime()) / 60000);
    if (min < 1) return 'agora';
    if (min < 60) return `há ${min} min`;
    const h = Math.round(min / 60);
    if (h < 24) return `há ${h} h`;
    return new Date(iso).toLocaleDateString('pt-BR');
};

const NotificationsScreen: React.FC = () => {
    const navigation = useNavigation<StackNavigationProp<RootStackParamList>>();
    const { refresh: refreshCount } = useNotifications();
    const [items, setItems] = useState<AppNotification[]>([]);
    const [loading, setLoading] = useState(true);

    const load = useCallback(async () => {
        setLoading(true);
        try {
            setItems(await NotificationService.list());
        } catch {
            // mantém a lista atual
        } finally {
            setLoading(false);
        }
    }, []);

    useFocusEffect(useCallback(() => { load(); }, [load]));

    const open = async (n: AppNotification) => {
        if (!n.read) {
            NotificationService.markRead(n._id).then(refreshCount).catch(() => undefined);
            setItems((prev) => prev.map((x) => (x._id === n._id ? { ...x, read: true } : x)));
        }
        if (n.relatedTo?.kind === 'order') navigation.navigate('OrderDetails', { orderId: n.relatedTo.id });
        else if (n.relatedTo?.kind === 'alert') navigation.navigate('AlertScreen');
        else if (n.relatedTo?.kind === 'lot') navigation.navigate('LotDetail', { lotId: n.relatedTo.id });
    };

    const markAll = async () => {
        await NotificationService.markAllRead().catch(() => undefined);
        setItems((prev) => prev.map((x) => ({ ...x, read: true })));
        refreshCount();
    };

    return (
        <View style={{ flex: 1 }}>
            <View style={styles.toolbar}>
                <Button compact icon="alert" onPress={() => navigation.navigate('AlertScreen')}>Alertas dos sensores</Button>
                <Button compact icon="check-all" onPress={markAll} disabled={!items.some((i) => !i.read)}>Marcar todas</Button>
            </View>
            <FlatList
                data={items}
                keyExtractor={(n) => n._id}
                refreshControl={<RefreshControl refreshing={loading} onRefresh={load} />}
                ListEmptyComponent={!loading ? <Text style={styles.empty}>Nenhuma notificação por aqui.</Text> : null}
                renderItem={({ item }) => (
                    <List.Item
                        title={item.title}
                        description={`${item.message}\n${timeAgo(item.createdAt)}`}
                        descriptionNumberOfLines={3}
                        titleStyle={!item.read ? styles.unread : undefined}
                        style={!item.read ? styles.unreadBg : undefined}
                        left={(p) => <List.Icon {...p} icon={ICON[item.type] ?? 'bell'} color={item.type === 'iot_alert' ? '#C62828' : '#2E7D32'} />}
                        onPress={() => open(item)}
                    />
                )}
            />
        </View>
    );
};

const styles = StyleSheet.create({
    toolbar: { flexDirection: 'row', justifyContent: 'space-between', paddingHorizontal: 8, paddingTop: 4 },
    empty: { textAlign: 'center', color: '#666', marginTop: 40 },
    unread: { fontWeight: 'bold' },
    unreadBg: { backgroundColor: '#F1F8E9' },
});

export default NotificationsScreen;
