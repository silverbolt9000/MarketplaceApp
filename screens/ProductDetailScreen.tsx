import React, { useEffect, useState } from 'react';
import { ScrollView, View, Alert, ActivityIndicator } from 'react-native';
import { Text, Button, Card, Title, Paragraph, IconButton, Badge, Chip, Divider } from 'react-native-paper';
import { RouteProp, useNavigation, useRoute } from '@react-navigation/native';
import { StackNavigationProp } from '@react-navigation/stack';
import { RootStackParamList } from '../navigation/RootStackParamList';
import { useDispatch, useSelector } from 'react-redux';
import { addItemToCart } from '../redux/cartSlice';
import { RootState } from '../redux/store';
import { getProduct } from '../services/middleware/mongodb-api-connections';
import { Product } from '../models/Product';
import { styles } from '../styles/productdetail';

type ProductDetailScreenRouteProp = RouteProp<RootStackParamList, 'ProductDetail'>;
type ProductDetailScreenNavigationProp = StackNavigationProp<RootStackParamList, 'ProductDetail'>;

export const ProductDetailScreen: React.FC = () => {
  const route = useRoute<ProductDetailScreenRouteProp>();
  const navigation = useNavigation<ProductDetailScreenNavigationProp>();
  const dispatch = useDispatch();
  const cartItems = useSelector((state: RootState) => state.cart.items);

  const [product, setProduct] = useState<Product | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const fetchProduct = async () => {
      setLoading(true);
      setProduct(null);
      try {
        setProduct(await getProduct(route.params.productId));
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

  const supplier = product && typeof product.supplierId === 'object' ? product.supplierId : null;
  const inCart = cartItems.find((i) => i.id === product?._id)?.quantity ?? 0;
  const outOfStock = !product || product.productQuantity <= inCart;

  const addToCart = () => {
    if (!product) return false;
    if (outOfStock) {
      Alert.alert('Estoque', 'Não há mais unidades disponíveis deste produto.');
      return false;
    }
    dispatch(addItemToCart({
      id: product._id || '',
      name: product.productName,
      price: product.productPrice,
      image: product.productImage ?? '',
      quantity: 1,
      supplierId: supplier?._id ?? product.supplierId,
      supplierName: supplier?.supplierName,
      maxQuantity: product.productQuantity,
    }));
    return true;
  };

  const handleAddToCart = () => {
    if (addToCart()) Alert.alert('Sucesso', 'Produto adicionado ao carrinho!', [{ text: 'OK' }]);
  };

  const handleBuyNow = () => {
    if (inCart > 0 || addToCart()) navigation.navigate('Cart');
  };

  if (loading) {
    return <ActivityIndicator size="large" color="#008000" style={styles.loading} />;
  }

  if (error || !product) {
    return <Text style={styles.error}>{error || 'Produto não encontrado.'}</Text>;
  }

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <Card style={styles.card}>
        <Card.Cover source={{ uri: product.productImage }} style={styles.image} />
        <Card.Content>
          <View style={styles.headerRow}>
            <Title style={styles.title}>{product.productName}</Title>
            <Chip style={styles.category}>{product.productType}</Chip>
          </View>
          <Text style={styles.price}>R$ {product.productPrice.toFixed(2)}</Text>
          <Paragraph style={styles.description}>{product.productDescription}</Paragraph>
          {product.productQuantity !== undefined && (
            <Text style={styles.stock}>Estoque disponível: {product.productQuantity}</Text>
          )}

          <Divider style={{ marginVertical: 10 }} />
          <Text style={styles.info}>Informações adicionais:</Text>
          <Paragraph>- Fabricante: {product.productManufacturer}</Paragraph>
          <Paragraph>- Tipo: {product.productType}</Paragraph>
          {supplier && (
            <>
              <Paragraph>- Fornecedor: {supplier.supplierName ?? ''}</Paragraph>
              {!!supplier.supplierPhone && <Paragraph>- Telefone: {supplier.supplierPhone}</Paragraph>}
              {!!supplier.supplierEmail && <Paragraph>- Email: {supplier.supplierEmail}</Paragraph>}
            </>
          )}
          {Object.entries(product.details ?? {}).map(([key, value]) => (
            <Paragraph key={key}>- {key}: {String(value)}</Paragraph>
          ))}
        </Card.Content>
        <Card.Actions style={styles.actions}>
          <Button mode="contained" buttonColor="#FF9800" onPress={handleBuyNow}>
            Comprar Agora
          </Button>
          <Button mode="contained" buttonColor='#008000' onPress={handleAddToCart}>
            Adicionar ao Carrinho
          </Button>
        </Card.Actions>
      </Card>
    </ScrollView>
  );
};
