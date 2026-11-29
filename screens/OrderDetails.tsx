import React, { useCallback, useEffect, useState } from 'react';
import { ActivityIndicator, Alert, Linking, ScrollView, StyleSheet, View } from 'react-native';
import { Button, Card, Divider, Text } from 'react-native-paper';
import { RouteProp, useRoute } from '@react-navigation/native';
import { RootStackParamList } from '../navigation/RootStackParamList';
import { getOrder, updateOrderPayment, updateOrderStatus } from '../services/middleware/mongodb-api-connections';
import { getErrorMessage } from '../services/middleware/api';
import { useAuth } from '../context/AuthContext';
import {
    NEXT_STATUS, ORDER_STATUS_LABEL, Order, OrderStatus, PAYMENT_LABEL, SHIPPING_LABEL,
} from '../models/Order';
import OrderStatusChip from '../components/OrderStatusChip';
import { whatsappNumber } from '../utils/regex/Regex';

const ACTION_LABEL: Partial<Record<OrderStatus, string>> = {
    confirmed: 'Confirmar pedido',
    preparing: 'Iniciar separação',
    shipped: 'Marcar como enviado',
    delivered: 'Marcar como entregue',
    cancelled: 'Cancelar pedido',
};

const OrderDetails: React.FC = () => {
    const { orderId } = useRoute<RouteProp<RootStackParamList, 'OrderDetails'>>().params;
    const { user } = useAuth();
    const [order, setOrder] = useState<Order | null>(null);
    const [loading, setLoading] = useState(true);
    const [busy, setBusy] = useState(false);
    const [error, setError] = useState('');

    const load = useCallback(async () => {
        setLoading(true);
        try {
            setOrder(await getOrder(orderId));
            setError('');
        } catch (e) {
            setError(getErrorMessage(e, 'Não foi possível carregar o pedido.'));
        } finally {
            setLoading(false);
        }
    }, [orderId]);

    useEffect(() => { load(); }, [load]);

    if (loading) return <ActivityIndicator size="large" style={{ marginTop: 40 }} />;
    if (error || !order) return <Text style={styles.error}>{error || 'Pedido não encontrado.'}</Text>;

    const buyerId = typeof order.buyerId === 'object' ? order.buyerId._id : order.buyerId;
    const isBuyer = buyerId === user?.id;
    const supplier = typeof order.supplierId === 'object' ? order.supplierId : null;
    const buyer = typeof order.buyerId === 'object' ? order.buyerId : null;

    // Fornecedor vê todos os próximos passos; comprador só pode cancelar enquanto pendente.
    const actions: OrderStatus[] = isBuyer
        ? (order.status === 'pending' ? ['cancelled'] : [])
        : NEXT_STATUS[order.status];

    const changeStatus = (status: OrderStatus) => {
        const run = async () => {
            setBusy(true);
            try {
                setOrder(await updateOrderStatus(order._id, status));
                await load();
            } catch (e) {
                Alert.alert('Erro', getErrorMessage(e));
            } finally {
                setBusy(false);
            }
        };
        if (status === 'cancelled') {
            Alert.alert('Cancelar pedido', 'Tem certeza? O estoque será devolvido ao fornecedor.', [
                { text: 'Voltar', style: 'cancel' },
                { text: 'Cancelar pedido', style: 'destructive', onPress: run },
            ]);
        } else {
            run();
        }
    };

    const markPaid = async () => {
        setBusy(true);
        try {
            await updateOrderPayment(order._id, 'paid');
            await load();
        } catch (e) {
            Alert.alert('Erro', getErrorMessage(e));
        } finally {
            setBusy(false);
        }
    };

    const whatsapp = supplier?.supplierWhatsApp || supplier?.supplierPhone;
    const addr = order.deliveryAddress;

    return (
        <ScrollView contentContainerStyle={styles.container}>
            <Card style={styles.card}>
                <Card.Content>
                    <View style={styles.row}>
                        <Text variant="titleMedium">{order.orderNumber}</Text>
                        <OrderStatusChip status={order.status} />
                    </View>
                    <Text style={styles.muted}>Feito em {new Date(order.createdAt).toLocaleString('pt-BR')}</Text>
                    {isBuyer && supplier && <Text style={styles.party}>Fornecedor: {supplier.supplierName}</Text>}
                    {!isBuyer && buyer && <Text style={styles.party}>Comprador: {buyer.name} · {buyer.phone || buyer.email}</Text>}
                </Card.Content>
                {isBuyer && whatsapp ? (
                    <Card.Actions>
                        <Button icon="whatsapp" onPress={() => Linking.openURL(`whatsapp://send?phone=${whatsappNumber(whatsapp)}&text=${encodeURIComponent(`Pedido ${order.orderNumber}`)}`)}>
                            Falar com o fornecedor
                        </Button>
                    </Card.Actions>
                ) : null}
            </Card>

            <Card style={styles.card}>
                <Card.Title title="Itens" />
                <Card.Content>
                    {order.items.map((i) => (
                        <View key={i.productId} style={styles.row}>
                            <Text style={{ flex: 1 }}>{i.quantity}x {i.name}</Text>
                            <Text>R$ {i.subtotal.toFixed(2)}</Text>
                        </View>
                    ))}
                    <Divider style={{ marginVertical: 8 }} />
                    <View style={styles.row}>
                        <Text variant="titleMedium">Total</Text>
                        <Text variant="titleMedium">R$ {order.total.toFixed(2)}</Text>
                    </View>
                    <Text style={styles.muted}>Frete combinado com o fornecedor</Text>
                </Card.Content>
            </Card>

            <Card style={styles.card}>
                <Card.Title title="Entrega e pagamento" />
                <Card.Content>
                    <Text>{SHIPPING_LABEL[order.shippingMethod]}</Text>
                    {addr && order.shippingMethod !== 'pickup' && (
                        <Text style={styles.muted}>
                            {[addr.street, addr.number].filter(Boolean).join(', ')} {addr.city ? `— ${addr.city}/${addr.state ?? ''}` : ''}
                        </Text>
                    )}
                    <Text style={{ marginTop: 8 }}>
                        Pagamento: {PAYMENT_LABEL[order.paymentMethod]} · {order.paymentStatus === 'paid' ? 'pago' : 'pendente'}
                    </Text>
                    {!!order.notes && <Text style={styles.muted}>Obs.: {order.notes}</Text>}
                </Card.Content>
            </Card>

            <Card style={styles.card}>
                <Card.Title title="Histórico" />
                <Card.Content>
                    {order.statusHistory.map((h, idx) => (
                        <Text key={idx} style={styles.muted}>
                            {new Date(h.at).toLocaleString('pt-BR')} — {ORDER_STATUS_LABEL[h.status]}{h.note ? ` (${h.note})` : ''}
                        </Text>
                    ))}
                </Card.Content>
            </Card>

            {actions.map((s) => (
                <Button
                    key={s}
                    mode={s === 'cancelled' ? 'outlined' : 'contained'}
                    textColor={s === 'cancelled' ? '#C62828' : undefined}
                    buttonColor={s === 'cancelled' ? undefined : '#2E7D32'}
                    onPress={() => changeStatus(s)}
                    disabled={busy}
                    style={styles.action}
                >
                    {ACTION_LABEL[s]}
                </Button>
            ))}
            {!isBuyer && order.paymentStatus !== 'paid' && order.status !== 'cancelled' && (
                <Button mode="outlined" icon="cash-check" onPress={markPaid} disabled={busy} style={styles.action}>
                    Registrar pagamento recebido
                </Button>
            )}
        </ScrollView>
    );
};

const styles = StyleSheet.create({
    container: { padding: 16, gap: 12, paddingBottom: 32 },
    card: { borderRadius: 12 },
    row: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginVertical: 2 },
    muted: { color: '#666' },
    party: { marginTop: 6 },
    error: { color: '#C62828', textAlign: 'center', marginTop: 40, padding: 24 },
    action: { paddingVertical: 4 },
});

export default OrderDetails;
