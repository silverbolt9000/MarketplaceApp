import React, { useEffect, useState } from 'react';
import { ScrollView, StyleSheet, View, Alert, ActivityIndicator } from 'react-native';
import { Text, Button, Card, Title, Paragraph, IconButton, Badge } from 'react-native-paper';
import { RouteProp, useNavigation, useRoute } from '@react-navigation/native';
import { StackNavigationProp } from '@react-navigation/stack';
import { RootStackParamList } from '../navigation/RootStackParamList';
import { useDispatch, useSelector } from 'react-redux';
import { addItemToCart } from '../redux/cartSlice';
import { RootState } from '../redux/store';
import { getProduct } from '../services/middleware/mongodb-api-connections';
import { Product } from '../models/Product';
import { styles } from '../styles/productdetail';

// Definir o tipo da rota
type ProductDetailScreenRouteProp = RouteProp<RootStackParamList, 'ProductDetail'>;
type ProductDetailScreenNavigationProp = StackNavigationProp<RootStackParamList, 'ProductDetail'>;

const ProductDetailScreen: React.FC = () => {
  const route = useRoute<ProductDetailScreenRouteProp>();
  const navigation = useNavigation<ProductDetailScreenNavigationProp>();
  const dispatch = useDispatch();
  const cartItems = useSelector((state: RootState) => state.cart.items);

  const [product, setProduct] = useState<Product | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const fetchProduct = async () => {
      try {
        const productData = await getProduct(route.params.productId);
        setProduct(productData);
      } catch (err) {
        setError('Erro ao carregar o produto.');
        console.error('Erro ao buscar produto:', err);
      } finally {
        setLoading(false);
      }
    };

    fetchProduct();
  }, [route.params.productId]);

  useEffect(() => {
    const totalItems = cartItems.reduce((sum, item) => sum + item.quantity, 0);

    navigation.setOptions({
      headerRight: () => (
        <View style={{ flexDirection: 'row', alignItems: 'center' }}>
          <IconButton
            icon="shopping"
            size={28}
            onPress={() => navigation.navigate('Cart')}
          />
          {totalItems > 0 && (
            <Badge size={20} style={styles.badge}>{totalItems}</Badge>
          )}
        </View>
      ),
    });
  }, [navigation, cartItems]);

  const handleAddToCart = () => {
    if (!product) return;
    dispatch(addItemToCart({
      ...product, quantity: 1,
      name: '',
      price: 0,
      image: '',
      id: ''
    }));
    Alert.alert('Sucesso', 'Produto adicionado ao carrinho!', [{ text: 'OK' }]);
  };

  if (loading) {
    return <ActivityIndicator size="large" color="#008000" style={styles.loading} />;
  }

  if (error || !product) {
    return <Text style={styles.error}>{error || 'Produto não encontrado.'}</Text>;
  }

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <Card>
        <Card.Cover source={{ uri: product.productImage }} />
        <Card.Content>
          <Title>{product.productName}</Title>
          <Paragraph>{product.productDescription}</Paragraph>
          <Text style={styles.price}>R$ {product.productPrice.toFixed(2)}</Text>
        </Card.Content>
        <Card.Actions>
          <Button mode="contained-tonal" buttonColor='#008000' onPress={handleAddToCart}>
            Adicionar ao Carrinho
          </Button>
        </Card.Actions>
      </Card>
    </ScrollView>
  );
};


export default ProductDetailScreen;
