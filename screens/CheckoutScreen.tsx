import React, { useState } from 'react';
import { View, Text, Button, TextInput, StyleSheet, ScrollView, Alert } from 'react-native';
import { useSelector, useDispatch } from 'react-redux';
import { RootState } from '../redux/store';
import { clearCart } from '../redux/cartSlice';
import { StackNavigationProp } from '@react-navigation/stack';
import { RootStackParamList } from '../navigation/RootStackParamList'; // Certifique-se de que o caminho está correto
import { useNavigation } from '@react-navigation/native';

type CheckoutScreenNavigationProp = StackNavigationProp<RootStackParamList, 'Checkout'>;

const CheckoutScreen = () => {
  const navigation = useNavigation<CheckoutScreenNavigationProp>();
  const cartItems = useSelector((state: RootState) => state.cart.items);
  const totalAmount = useSelector((state: RootState) => state.cart.totalAmount);
  const dispatch = useDispatch();

  const [name, setName] = useState('');
  const [address, setAddress] = useState('');
  const [paymentMethod, setPaymentMethod] = useState('credit_card');

  const handleCheckout = () => {
    if (cartItems.length === 0) {
      Alert.alert('Empty Cart', 'Your cart is empty. Please add items to the cart before proceeding.');
      return;
    }

    if (!name || !address) {
      Alert.alert('Validation Error', 'Please enter all required fields.');
      return;
    }

    // Aqui você pode adicionar lógica para processar o pagamento e completar o pedido

    // Exemplo de confirmação e limpeza do carrinho
    Alert.alert('Order Placed', 'Your order has been placed successfully!', [
      { text: 'OK', onPress: () => {
        dispatch(clearCart());
        navigation.navigate('Home');
      }},
    ]);
  };

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <View style={styles.formGroup}>
        <Text style={styles.label}>Name</Text>
        <TextInput
          style={styles.input}
          value={name}
          onChangeText={setName}
        />
      </View>

      <View style={styles.formGroup}>
        <Text style={styles.label}>Address</Text>
        <TextInput
          style={styles.input}
          value={address}
          onChangeText={setAddress}
        />
      </View>

      <View style={styles.formGroup}>
        <Text style={styles.label}>Payment Method</Text>
        <TextInput
          style={styles.input}
          value={paymentMethod}
          onChangeText={setPaymentMethod}
        />
      </View>

      <View style={styles.summary}>
        <Text style={styles.summaryText}>Order Summary</Text>
        {cartItems.map(item => (
          <Text key={item.id}>{item.name}: ${item.price.toFixed(2)}</Text>
        ))}
        <Text style={styles.total}>Total: ${totalAmount.toFixed(2)}</Text>
      </View>

      <Button title="Place Order" onPress={handleCheckout} />
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flexGrow: 1,
    padding: 16,
  },
  formGroup: {
    marginBottom: 16,
  },
  label: {
    fontSize: 16,
    marginBottom: 8,
  },
  input: {
    borderColor: '#ccc',
    borderWidth: 1,
    padding: 8,
    borderRadius: 4,
  },
  summary: {
    marginVertical: 16,
  },
  summaryText: {
    fontSize: 18,
    marginBottom: 8,
  },
  total: {
    fontWeight: 'bold',
    marginTop: 8,
  },
});

export default CheckoutScreen;
