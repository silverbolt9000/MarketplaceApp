import React, { useCallback, useState } from 'react';
import { FlatList, RefreshControl, StyleSheet, View } from 'react-native';
import { Card, SegmentedButtons, Text } from 'react-native-paper';
import { RouteProp, useFocusEffect, useNavigation, useRoute } from '@react-navigation/native';
import { StackNavigationProp } from '@react-navigation/stack';
import { RootStackParamList } from '../navigation/RootStackParamList';
import { getOrders, getReceivedOrders } from '../services/middleware/mongodb-api-connections';
import { getErrorMessage } from '../services/middleware/api';
import { Order } from '../models/Order';
import OrderStatusChip from '../components/OrderStatusChip';

type Tab = 'mine' | 'received';

const OrderList: React.FC = () => {
    const navigation = useNavigation<StackNavigationProp<RootStackParamList>>();
    const route = useRoute<RouteProp<RootStackParamList, 'OrderList'>>();
    const [tab, setTab] = useState<Tab>(route.params?.initialTab ?? 'mine');
    const [orders, setOrders] = useState<Order[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');

    const load = useCallback(async (which: Tab) => {
        setLoading(true);
        setError('');
        try {
            setOrders(which === 'mine' ? await getOrders() : await getReceivedOrders());
        } catch (e) {
            setError(getErrorMessage(e, 'Não foi possível carregar os pedidos.'));
        } finally {
            setLoading(false);
        }
    }, []);

    // Recarrega ao voltar para a tela (ex.: depois de mudar o status)
    useFocusEffect(useCallback(() => { load(tab); }, [load, tab]));

    const counterpart = (o: Order) => {
        if (tab === 'mine') return typeof o.supplierId === 'object' ? o.supplierId.supplierName : 'Fornecedor';
        return typeof o.buyerId === 'object' ? o.buyerId.name : 'Comprador';
    };

    return (
        <View style={styles.container}>
            <SegmentedButtons
                value={tab}
                onValueChange={(v) => setTab(v as Tab)}
                buttons={[
                    { value: 'mine', label: 'Minhas compras', icon: 'cart' },
                    { value: 'received', label: 'Recebidos', icon: 'truck-delivery' },
                ]}
                style={styles.tabs}
            />

            <FlatList
                data={orders}
                keyExtractor={(o) => o._id}
                refreshControl={<RefreshControl refreshing={loading} onRefresh={() => load(tab)} />}
                contentContainerStyle={{ paddingBottom: 24 }}
                ListEmptyComponent={!loading ? (
                    <Text style={[styles.empty, !!error && { color: '#C62828' }]}>
                        {error || (tab === 'mine'
                            ? 'Você ainda não fez pedidos.'
                            : 'Nenhum pedido recebido. Pedidos aparecem aqui para os fornecedores que você administra.')}
                    </Text>
                ) : null}
                renderItem={({ item }) => (
                    <Card style={styles.card} onPress={() => navigation.navigate('OrderDetails', { orderId: item._id })}>
                        <Card.Content>
                            <View style={styles.row}>
                                <Text variant="titleSmall">{item.orderNumber}</Text>
                                <OrderStatusChip status={item.status} />
                            </View>
                            <Text style={styles.muted}>{counterpart(item)}</Text>
                            <View style={styles.row}>
                                <Text style={styles.muted}>
                                    {new Date(item.createdAt).toLocaleDateString('pt-BR')} · {item.items.length} item(ns)
                                </Text>
                                <Text variant="titleMedium">R$ {item.total.toFixed(2)}</Text>
                            </View>
                        </Card.Content>
                    </Card>
                )}
            />
        </View>
    );
};

const styles = StyleSheet.create({
    container: { flex: 1, padding: 16 },
    tabs: { marginBottom: 12 },
    card: { marginBottom: 10, borderRadius: 12 },
    row: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginVertical: 2 },
    muted: { color: '#666' },
    empty: { textAlign: 'center', color: '#666', marginTop: 40, paddingHorizontal: 24 },
});

export default OrderList;
