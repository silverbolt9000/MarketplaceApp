import React from 'react';
import { View, Text, Button, StyleSheet, ScrollView, Alert } from 'react-native';
import { useSelector, useDispatch } from 'react-redux';
import { RootState } from '../redux/store';
import { removeItemFromCart } from '../redux/cartSlice';
import { useNavigation } from '@react-navigation/native';
import { StackNavigationProp } from '@react-navigation/stack';
import { RootStackParamList } from '../navigation/RootStackParamList';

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
        <ScrollView contentContainerStyle={styles.container}>
            {cartItems.length === 0 ? (
                <Text style={styles.emptyCart}>O carrinho está vazio</Text>
            ) : (
                <>
                    {cartItems.map(item => (
                        <View key={item.id} style={styles.item}>
                            <Text>{item.name} - ${item.price.toFixed(2)}</Text>
                            <Button title="Remover item"
                                onPress={() => handleRemoveItem(item.id)} />
                        </View>
                    ))}
                    <Text style={styles.total}>Total: ${totalAmount.toFixed(2)}</Text>
                    <Button
                        title="Proceed to Checkout"
                        onPress={handleCheckout}
                        disabled={cartItems.length === 0}
                    />
                </>
            )}
        </ScrollView>
    );
};

const styles = StyleSheet.create({
    container: {
        padding: 16,
    },
    item: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: 16,
    },
    total: {
        fontSize: 18,
        fontWeight: 'bold',
        marginVertical: 16,
    },
    emptyCart: {
        textAlign: 'center',
        fontSize: 18,
        marginVertical: 50,
    },
});

export default CartScreen;
