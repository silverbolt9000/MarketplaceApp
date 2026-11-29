import React from 'react';
import { View, Text, StyleSheet, ScrollView, Image, TouchableOpacity, Alert } from 'react-native';
import { useSelector, useDispatch } from 'react-redux';
import { RootState } from '../redux/store';
import { removeItemFromCart, increaseQuantity, decreaseQuantity, setProposal, effectivePrice } from '../redux/cartSlice';
import { useNavigation } from '@react-navigation/native';
import { StackNavigationProp } from '@react-navigation/stack';
import { RootStackParamList } from '../navigation/RootStackParamList';
import { Button, Card, IconButton, TextInput } from 'react-native-paper';
import { styles } from '../styles/cartscreen';
import { resolveImageUrl } from '../utils/imageUrl';

type CartScreenNavigationProp = StackNavigationProp<RootStackParamList, 'Cart'>;

const CartScreen: React.FC = () => {
    const navigation = useNavigation<CartScreenNavigationProp>();
    const cartItems = useSelector((state: RootState) => state.cart.items);
    const totalAmount = useSelector((state: RootState) => state.cart.totalAmount);
    const dispatch = useDispatch();

    const handleRemoveItem = (id: string) => {
        dispatch(removeItemFromCart(id));
    };

    const handleCheckout = () => {
        if (cartItems.length === 0) {
            Alert.alert('Carrinho Vazio', 'Adicione produtos ao carrinho antes de prosseguir.');
            return;
        }
        navigation.navigate('Checkout');
    };

    return (
        <View style={styles.wrapper}>
            <ScrollView contentContainerStyle={styles.container}>
                {cartItems.length === 0 ? (
                    <Text style={styles.emptyCart}>🛒 O carrinho está vazio</Text>
                ) : (
                    cartItems.map(item => (
                        <Card key={item.id} style={styles.card}>
                            <View style={styles.itemContainer}>
                                <Image
                                    source={{ uri: resolveImageUrl(item.image) || 'https://via.placeholder.com/80' }}
                                    style={styles.image}
                                />
                                <View style={styles.info}>
                                    <Text style={styles.name}>{item.name}</Text>
                                    <Text style={styles.price}>
                                        R$ {item.price.toFixed(2)}{item.unit ? ` / ${item.unit}` : ''}
                                    </Text>
                                    {item.supplierName ? <Text style={{ color: '#666', fontSize: 12 }}>{item.supplierName}</Text> : null}
                                    {item.priceNegotiable ? (
                                        <TextInput
                                            dense
                                            mode="outlined"
                                            label="Sua proposta (R$)"
                                            keyboardType="decimal-pad"
                                            defaultValue={item.proposedUnitPrice ? String(item.proposedUnitPrice) : ''}
                                            onEndEditing={(e) => dispatch(setProposal({ id: item.id, price: Number(e.nativeEvent.text.replace(',', '.')) || undefined }))}
                                            style={{ marginTop: 4, backgroundColor: '#fff' }}
                                        />
                                    ) : null}
                                    {item.proposedUnitPrice ? (
                                        <Text style={{ color: '#1976D2', fontSize: 12 }}>
                                            Subtotal com proposta: R$ {(effectivePrice(item) * item.quantity).toFixed(2)}
                                        </Text>
                                    ) : null}
                                    <View style={styles.quantityContainer}>
                                        <IconButton
                                            icon="minus"
                                            size={20}
                                            onPress={() => dispatch(decreaseQuantity(item.id))}
                                        />
                                        <Text style={styles.quantity}>{item.quantity}</Text>
                                        <IconButton
                                            icon="plus"
                                            size={20}
                                            onPress={() => dispatch(increaseQuantity(item.id))}
                                        />
                                    </View>
                                </View>
                                <IconButton
                                    icon="delete"
                                    size={24}
                                    onPress={() => handleRemoveItem(item.id)}
                                />
                            </View>
                        </Card>
                    ))
                )}
            </ScrollView>

            {cartItems.length > 0 && (
                <View style={styles.footer}>
                    <Text style={styles.total}>Total: R$ {totalAmount.toFixed(2)}</Text>
                    <Button
                        mode="contained"
                        buttonColor="#008000"
                        onPress={handleCheckout}
                    >
                        Finalizar Compra
                    </Button>
                </View>
            )}
        </View>
    );
};

export default CartScreen;