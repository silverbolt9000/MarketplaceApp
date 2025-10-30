import React, { useState } from 'react';
import { styles } from '../styles/checkoutscreen';
import { View, Text, Button, ScrollView, Alert } from 'react-native';
import { useSelector, useDispatch } from 'react-redux';
import { RootState } from '../redux/store';
import { clearCart } from '../redux/cartSlice';
import { StackNavigationProp } from '@react-navigation/stack';
import { RootStackParamList } from '../navigation/RootStackParamList';
import { useNavigation } from '@react-navigation/native';
import { RadioButton } from 'react-native-paper';

type CheckoutScreenNavigationProp = StackNavigationProp<RootStackParamList, 'Checkout'>;

const CheckoutScreen = () => {
  const navigation = useNavigation<CheckoutScreenNavigationProp>();
  const cartItems = useSelector((state: RootState) => state.cart.items);
  const totalAmount = useSelector((state: RootState) => state.cart.totalAmount);
  const dispatch = useDispatch();

  const [paymentMethod, setPaymentMethod] = useState('credit_card');
  const [deliveryMethod, setDeliveryMethod] = useState('normal');

  const handleCheckout = () => {
    if (cartItems.length === 0) {
      Alert.alert('Carrinho Vazio', 'Adicione produtos ao carrinho antes de prosseguir.');
      return;
    }

    // Enviar dados para o backend futuramente
    Alert.alert('Pedido Finalizado', 'Sua compra foi concluída com sucesso!', [
      {
        text: 'OK', onPress: () => {
          dispatch(clearCart());
          navigation.navigate('Home');
        }
      },
    ]);
  };

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <Text style={styles.sectionTitle}>Forma de Pagamento</Text>
      <RadioButton.Group onValueChange={value => setPaymentMethod(value)} value={paymentMethod}>
        <View style={styles.radioItem}>
          <RadioButton value="credit_card" />
          <Text>Cartão de Crédito</Text>
        </View>
        <View style={styles.radioItem}>
          <RadioButton value="pix" />
          <Text>Pix</Text>
        </View>
        <View style={styles.radioItem}>
          <RadioButton value="boleto" />
          <Text>Boleto</Text>
        </View>
      </RadioButton.Group>

      <Text style={styles.sectionTitle}>Tipo de Frete</Text>
      <RadioButton.Group onValueChange={value => setDeliveryMethod(value)} value={deliveryMethod}>
        <View style={styles.radioItem}>
          <RadioButton value="normal" />
          <Text>Frete Normal</Text>
        </View>
        <View style={styles.radioItem}>
          <RadioButton value="express" />
          <Text>Frete Expresso</Text>
        </View>
        <View style={styles.radioItem}>
          <RadioButton value="pickup" />
          <Text>Retirar no Local</Text>
        </View>
      </RadioButton.Group>

      <View style={styles.summary}>
        <Text style={styles.summaryText}>Resumo do Pedido</Text>
        {cartItems.map(item => (
          <Text key={item.id}>{item.name}: R$ {item.price.toFixed(2)} x {item.quantity}</Text>
        ))}
        <Text style={styles.total}>Total: R$ {totalAmount.toFixed(2)}</Text>
      </View>

      <Button title="Finalizar Pedido" onPress={handleCheckout} />
    </ScrollView>
  );
};



export default CheckoutScreen;
