import React, { useEffect, useState } from 'react';
import { ScrollView, View, Alert, ActivityIndicator, Linking } from 'react-native';
import { Text, Button, Card, Title, Paragraph, IconButton, Badge, Chip, Divider, TextInput } from 'react-native-paper';
import { RouteProp, useNavigation, useRoute } from '@react-navigation/native';
import { StackNavigationProp } from '@react-navigation/stack';
import { RootStackParamList } from '../navigation/RootStackParamList';
import { useDispatch, useSelector } from 'react-redux';
import { addItemToCart } from '../redux/cartSlice';
import { RootState } from '../redux/store';
import { getProduct } from '../services/middleware/mongodb-api-connections';
import { Product, PRODUCT_TYPE_LABEL, productOrigin, sellerOf } from '../models/Product';
import { useAuth } from '../context/AuthContext';
import { whatsappNumber } from '../utils/regex/Regex';
import { LotService, lotPublicUrl } from '../services/lotService';
import { styles } from '../styles/productdetail';
import { resolveImageUrl } from '../utils/imageUrl';

type ProductDetailScreenRouteProp = RouteProp<RootStackParamList, 'ProductDetail'>;
type ProductDetailScreenNavigationProp = StackNavigationProp<RootStackParamList, 'ProductDetail'>;

const toNumber = (text: string) => Number(text.replace(',', '.'));

export const ProductDetailScreen: React.FC = () => {
  const route = useRoute<ProductDetailScreenRouteProp>();
  const navigation = useNavigation<ProductDetailScreenNavigationProp>();
  const dispatch = useDispatch();
  const { user } = useAuth();
  const cartItems = useSelector((state: RootState) => state.cart.items);

  const [product, setProduct] = useState<Product | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [quantityText, setQuantityText] = useState('1');
  const [proposalText, setProposalText] = useState('');
  const [lot, setLot] = useState<{ code: string; crop: string; harvest?: string } | null>(null);

  useEffect(() => {
    LotService.byProduct(route.params.productId).then(setLot);
  }, [route.params.productId]);

  useEffect(() => {
    const fetchProduct = async () => {
      setLoading(true);
      setProduct(null);
      try {
        const data = await getProduct(route.params.productId);
        setProduct(data);
        if (data.minOrderQuantity) setQuantityText(String(data.minOrderQuantity));
      } catch (err) {
        setError('Erro ao carregar o produto.');
      } finally {
        setLoading(false);
      }
    };
    fetchProduct();
  }, [route.params.productId]);

  useEffect(() => {
    const totalItems = cartItems.length;
    navigation.setOptions({
      headerRight: () => (
        <View style={{ flexDirection: 'row', alignItems: 'center' }}>
          <IconButton icon="shopping" size={28} onPress={() => navigation.navigate('Cart')} />
          {totalItems > 0 && <Badge size={20} style={styles.badge}>{totalItems}</Badge>}
        </View>
      ),
    });
  }, [navigation, cartItems]);

  if (loading) {
    return <ActivityIndicator size="large" color="#008000" style={styles.loading} />;
  }
  if (error || !product) {
    return <Text style={styles.error}>{error || 'Produto não encontrado.'}</Text>;
  }

  const seller = sellerOf(product);
  const isOwn = !!seller?.ownerId && seller.ownerId === user?.id;
  const isProduce = product.listingType === 'produce';
  const origin = productOrigin(product);
  const unit = product.unit || 'unidade';
  const inCart = cartItems.find((i) => i.id === product._id)?.quantity ?? 0;
  const available = product.productQuantity - inCart;
  const quantity = toNumber(quantityText);
  const proposal = proposalText ? toNumber(proposalText) : undefined;
  const unitPrice = proposal && proposal > 0 ? proposal : product.productPrice;

  const validate = (): string | null => {
    if (!(quantity > 0)) return 'Informe a quantidade.';
    if (product.minOrderQuantity && quantity + inCart < product.minOrderQuantity) {
      return `Quantidade mínima: ${product.minOrderQuantity} ${unit}.`;
    }
    if (quantity > available) return `Disponível: ${available} ${unit}.`;
    if (proposalText && !(proposal && proposal > 0)) return 'Proposta de preço inválida.';
    return null;
  };

  const addToCart = () => {
    const problem = validate();
    if (problem) {
      Alert.alert('Atenção', problem);
      return false;
    }
    dispatch(addItemToCart({
      id: product._id || '',
      name: product.productName,
      price: product.productPrice,
      image: product.productImage ?? '',
      quantity,
      supplierId: seller?._id ?? product.supplierId,
      supplierName: seller?.supplierName,
      maxQuantity: product.productQuantity,
      minQuantity: product.minOrderQuantity || undefined,
      unit: product.unit,
      listingType: product.listingType,
      priceNegotiable: product.priceNegotiable,
      proposedUnitPrice: product.priceNegotiable && proposal && proposal > 0 ? proposal : undefined,
    }));
    return true;
  };

  const handleAddToCart = () => {
    if (addToCart()) Alert.alert('Sucesso', 'Adicionado ao carrinho!', [{ text: 'OK' }]);
  };

  const handleBuyNow = () => {
    if (addToCart()) navigation.navigate('Cart');
  };

  const contact = seller?.supplierWhatsApp || seller?.supplierPhone;

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <Card style={styles.card}>
        {!!product.productImage && <Card.Cover source={{ uri: resolveImageUrl(product.productImage) }} style={styles.image} />}
        <Card.Content>
          <View style={styles.headerRow}>
            <Title style={styles.title}>{product.productName}</Title>
            <Chip style={styles.category}>{PRODUCT_TYPE_LABEL[product.productType] ?? product.productType}</Chip>
          </View>
          <Text style={styles.price}>R$ {product.productPrice.toFixed(2)} / {unit}</Text>
          {product.priceNegotiable && <Text style={{ color: '#1976D2' }}>Aceita proposta de preço</Text>}
          <Paragraph style={styles.description}>{product.productDescription}</Paragraph>
          <Text style={styles.stock}>Disponível: {product.productQuantity} {unit}</Text>

          <Divider style={{ marginVertical: 10 }} />
          <Text style={styles.info}>{isProduce ? 'Sobre a produção' : 'Informações adicionais'}:</Text>
          {isProduce ? (
            <>
              {seller && <Paragraph>- Produtor: {seller.supplierName}</Paragraph>}
              {!!origin && <Paragraph>- Origem: {origin}</Paragraph>}
              {!!product.harvest && <Paragraph>- Safra: {product.harvest}</Paragraph>}
              {!!product.minOrderQuantity && <Paragraph>- Pedido mínimo: {product.minOrderQuantity} {unit}</Paragraph>}
            </>
          ) : (
            <>
              {!!product.productManufacturer && <Paragraph>- Fabricante: {product.productManufacturer}</Paragraph>}
              {seller && <Paragraph>- Fornecedor: {seller.supplierName}</Paragraph>}
              {!!origin && <Paragraph>- Local: {origin}</Paragraph>}
            </>
          )}
          {lot && (
            <Button icon="qrcode" mode="outlined" style={{ marginTop: 8 }} onPress={() => Linking.openURL(lotPublicUrl(lot.code))}>
              Rastreável: ver origem e etapas
            </Button>
          )}
          {Object.entries(product.details ?? {}).map(([key, value]) => (
            <Paragraph key={key}>- {key}: {String(value)}</Paragraph>
          ))}

          {!isOwn && (
            <>
              <Divider style={{ marginVertical: 10 }} />
              <View style={{ flexDirection: 'row', gap: 8 }}>
                <TextInput
                  label={`Quantidade (${unit})`}
                  value={quantityText}
                  onChangeText={setQuantityText}
                  keyboardType="decimal-pad"
                  mode="outlined"
                  dense
                  style={{ flex: 1, backgroundColor: '#fff' }}
                />
                {product.priceNegotiable && (
                  <TextInput
                    label="Sua proposta (R$)"
                    value={proposalText}
                    onChangeText={setProposalText}
                    keyboardType="decimal-pad"
                    placeholder={product.productPrice.toFixed(2)}
                    mode="outlined"
                    dense
                    style={{ flex: 1, backgroundColor: '#fff' }}
                  />
                )}
              </View>
              {quantity > 0 && (
                <Text style={{ marginTop: 6 }}>Total: R$ {(unitPrice * quantity).toFixed(2)}</Text>
              )}
            </>
          )}
        </Card.Content>
        <Card.Actions style={styles.actions}>
          {isOwn ? (
            <Button mode="outlined" onPress={() => navigation.navigate('SellProduction', { productId: product._id })}>
              Editar meu anúncio
            </Button>
          ) : (
            <>
              {!!contact && (
                <IconButton icon="whatsapp" onPress={() => Linking.openURL(`whatsapp://send?phone=${whatsappNumber(contact)}&text=${encodeURIComponent(`Olá! Vi o anúncio "${product.productName}" no DigiAgroNext.`)}`)} />
              )}
              <Button mode="contained" buttonColor="#FF9800" onPress={handleBuyNow} disabled={available <= 0}>
                {product.priceNegotiable && proposalText ? 'Enviar proposta' : 'Comprar'}
              </Button>
              <Button mode="contained" buttonColor="#008000" onPress={handleAddToCart} disabled={available <= 0}>
                Carrinho
              </Button>
            </>
          )}
        </Card.Actions>
      </Card>
    </ScrollView>
  );
};
