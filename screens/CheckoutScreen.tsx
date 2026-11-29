import React, { useEffect, useRef, useState } from 'react';
import { ActivityIndicator, Alert, ScrollView, StyleSheet, View } from 'react-native';
import { Button, Card, Divider, RadioButton, Text, TextInput } from 'react-native-paper';
import { useDispatch, useSelector } from 'react-redux';
import { useNavigation } from '@react-navigation/native';
import { StackNavigationProp } from '@react-navigation/stack';
import { RootState } from '../redux/store';
import { clearCart, effectivePrice } from '../redux/cartSlice';
import { RootStackParamList } from '../navigation/RootStackParamList';
import { createOrders, getFarms } from '../services/middleware/mongodb-api-connections';
import { getErrorMessage } from '../services/middleware/api';
import { Farm } from '../models/Farm';
import { PAYMENT_LABEL, PaymentMethod, SHIPPING_LABEL, ShippingMethod } from '../models/Order';

type Nav = StackNavigationProp<RootStackParamList, 'Checkout'>;

const newRequestId = () => `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`;

const CheckoutScreen = () => {
    const navigation = useNavigation<Nav>();
    const dispatch = useDispatch();
    const cartItems = useSelector((state: RootState) => state.cart.items);
    const totalAmount = useSelector((state: RootState) => state.cart.totalAmount);

    const [farms, setFarms] = useState<Farm[]>([]);
    const [farmId, setFarmId] = useState<string>('');
    const [loadingFarms, setLoadingFarms] = useState(true);
    const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('pix');
    const [shippingMethod, setShippingMethod] = useState<ShippingMethod>('normal');
    const [notes, setNotes] = useState('');
    // Endereço livre (comprador sem fazenda: cerealista, armazém, mercado...)
    const [address, setAddress] = useState({ street: '', number: '', city: '', state: '', cep: '' });
    const setAddr = (k: keyof typeof address) => (v: string) => setAddress((p) => ({ ...p, [k]: v }));
    const [sending, setSending] = useState(false);

    // Mesmo id em reenvios desta tela: se a conexão cair no meio, o pedido não duplica.
    const requestId = useRef(newRequestId());

    useEffect(() => {
        getFarms()
            .then((data) => {
                setFarms(data);
                setFarmId(data.length ? data[0]._id : 'other');
            })
            .catch(() => setFarmId('other'))
            .finally(() => setLoadingFarms(false));
    }, []);

    const supplierCount = new Set(cartItems.map((i) => String(i.supplierId?._id ?? i.supplierId))).size;

    const handleCheckout = async () => {
        if (cartItems.length === 0) {
            Alert.alert('Carrinho vazio', 'Adicione produtos ao carrinho antes de prosseguir.');
            return;
        }
        const useOtherAddress = shippingMethod !== 'pickup' && farmId === 'other';
        if (useOtherAddress && (!address.street.trim() || !address.city.trim())) {
            Alert.alert('Entrega', 'Informe ao menos o endereço e a cidade de entrega, ou escolha "Retirar no vendedor".');
            return;
        }

        setSending(true);
        try {
            const orders = await createOrders({
                items: cartItems.map((i) => ({
                    productId: i.id,
                    quantity: i.quantity,
                    ...(i.proposedUnitPrice ? { proposedUnitPrice: i.proposedUnitPrice } : {}),
                })),
                paymentMethod,
                shippingMethod,
                farmId: shippingMethod !== 'pickup' && farmId !== 'other' ? farmId : undefined,
                deliveryAddress: useOtherAddress ? { ...address, state: address.state.toUpperCase() } : undefined,
                notes: notes.trim() || undefined,
                clientRequestId: requestId.current,
            });
            dispatch(clearCart());
            const msg = orders.length > 1
                ? `Foram gerados ${orders.length} pedidos, um para cada vendedor.`
                : `Pedido ${orders[0]?.orderNumber} enviado ao vendedor.`;
            const hasProposal = orders.some((o) => o.hasProposal);
            Alert.alert('Pedido enviado', `${msg}\n${hasProposal ? 'Sua proposta de preço será analisada pelo vendedor.' : 'Acompanhe a confirmação na tela de pedidos.'}`, [
                { text: 'Ver pedidos', onPress: () => navigation.reset({ index: 1, routes: [{ name: 'Home' }, { name: 'OrderList', params: { initialTab: 'mine' } }] }) },
            ]);
        } catch (e) {
            Alert.alert('Não foi possível enviar o pedido', getErrorMessage(e));
        } finally {
            setSending(false);
        }
    };

    return (
        <ScrollView contentContainerStyle={styles.container}>
            <Card style={styles.card}>
                <Card.Title title="Entrega" />
                <Card.Content>
                    <RadioButton.Group onValueChange={(v) => setShippingMethod(v as ShippingMethod)} value={shippingMethod}>
                        {(['normal', 'express', 'pickup'] as ShippingMethod[]).map((m) => (
                            <RadioButton.Item key={m} label={SHIPPING_LABEL[m]} value={m} />
                        ))}
                    </RadioButton.Group>

                    {shippingMethod !== 'pickup' && (
                        loadingFarms ? <ActivityIndicator /> : (
                            <>
                                <Text style={styles.label}>Entregar em:</Text>
                                <RadioButton.Group onValueChange={setFarmId} value={farmId}>
                                    {farms.map((f) => (
                                        <RadioButton.Item
                                            key={f._id}
                                            value={f._id}
                                            label={`${f.farmName}${f.address?.city ? ` — ${f.address.city}/${f.address.state ?? ''}` : ''}`}
                                        />
                                    ))}
                                    <RadioButton.Item value="other" label="Outro endereço" />
                                </RadioButton.Group>
                                {farmId === 'other' && (
                                    <View>
                                        <TextInput label="Endereço *" value={address.street} onChangeText={setAddr('street')} mode="outlined" dense style={styles.input} />
                                        <View style={styles.inline}>
                                            <TextInput label="Número" value={address.number} onChangeText={setAddr('number')} mode="outlined" dense style={[styles.input, { flex: 1 }]} />
                                            <TextInput label="CEP" value={address.cep} onChangeText={setAddr('cep')} keyboardType="numeric" mode="outlined" dense style={[styles.input, { flex: 1 }]} />
                                        </View>
                                        <View style={styles.inline}>
                                            <TextInput label="Cidade *" value={address.city} onChangeText={setAddr('city')} mode="outlined" dense style={[styles.input, { flex: 3 }]} />
                                            <TextInput label="UF" value={address.state} onChangeText={setAddr('state')} maxLength={2} autoCapitalize="characters" mode="outlined" dense style={[styles.input, { flex: 1 }]} />
                                        </View>
                                    </View>
                                )}
                            </>
                        )
                    )}
                    <Text style={styles.hint}>O valor do frete é combinado com o vendedor.</Text>
                </Card.Content>
            </Card>

            <Card style={styles.card}>
                <Card.Title title="Pagamento" subtitle="Combinado diretamente com o vendedor" />
                <Card.Content>
                    <RadioButton.Group onValueChange={(v) => setPaymentMethod(v as PaymentMethod)} value={paymentMethod}>
                        {(['pix', 'boleto', 'credit_card', 'on_delivery', 'to_agree'] as PaymentMethod[]).map((m) => (
                            <RadioButton.Item key={m} label={PAYMENT_LABEL[m]} value={m} />
                        ))}
                    </RadioButton.Group>
                </Card.Content>
            </Card>

            <Card style={styles.card}>
                <Card.Title title="Resumo" subtitle={supplierCount > 1 ? `${supplierCount} vendedores = ${supplierCount} pedidos` : undefined} />
                <Card.Content>
                    {cartItems.map((item) => (
                        <View key={item.id} style={styles.line}>
                            <Text style={{ flex: 1 }}>
                                {item.quantity} {item.unit ?? 'x'} {item.name}{item.proposedUnitPrice ? ' (proposta)' : ''}
                            </Text>
                            <Text>R$ {(effectivePrice(item) * item.quantity).toFixed(2)}</Text>
                        </View>
                    ))}
                    <Divider style={{ marginVertical: 8 }} />
                    <View style={styles.line}>
                        <Text variant="titleMedium">Total dos produtos</Text>
                        <Text variant="titleMedium">R$ {totalAmount.toFixed(2)}</Text>
                    </View>
                    <TextInput
                        label="Observações para o vendedor"
                        value={notes}
                        onChangeText={setNotes}
                        mode="outlined"
                        multiline
                        style={{ marginTop: 12, backgroundColor: '#fff' }}
                    />
                </Card.Content>
            </Card>

            <Button
                mode="contained"
                buttonColor="#2E7D32"
                onPress={handleCheckout}
                loading={sending}
                disabled={sending || cartItems.length === 0}
                style={styles.button}
            >
                Enviar pedido
            </Button>
        </ScrollView>
    );
};

const styles = StyleSheet.create({
    container: { padding: 16, gap: 12 },
    card: { borderRadius: 12 },
    label: { marginTop: 8, fontWeight: 'bold' },
    hint: { color: '#666', marginTop: 8, fontSize: 12 },
    warn: { color: '#C62828', marginTop: 8 },
    line: { flexDirection: 'row', justifyContent: 'space-between', marginVertical: 2 },
    button: { paddingVertical: 6, marginBottom: 24 },
    input: { backgroundColor: '#fff', marginTop: 6 },
    inline: { flexDirection: 'row', gap: 8 },
});

export default CheckoutScreen;
