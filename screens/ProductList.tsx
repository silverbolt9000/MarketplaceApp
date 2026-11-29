import React, { useCallback, useEffect, useState } from 'react';
import { View, Text, FlatList, Image, TouchableOpacity, RefreshControl } from 'react-native';
import { Chip, Searchbar } from 'react-native-paper';
import { RouteProp, useNavigation, useRoute } from '@react-navigation/native';
import { StackNavigationProp } from '@react-navigation/stack';
import { getAllProducts } from '../services/middleware/mongodb-api-connections';
import { getErrorMessage } from '../services/middleware/api';
import {
    INPUT_TYPES, PRODUCE_TYPES, PRODUCT_TYPE_LABEL, Product, ProductType, productOrigin, sellerOf,
} from '../models/Product';
import { styles } from '../styles/productlist';
import { RootStackParamList } from '../navigation/RootStackParamList';
import { resolveImageUrl } from '../utils/imageUrl';

type NavigationProp = StackNavigationProp<RootStackParamList, 'ProductList'>;

/**
 * Catálogo do marketplace.
 *  - listingType 'produce' (padrão): Mercado da produção (o que os produtores estão vendendo)
 *  - listingType 'input': insumos dos fornecedores
 */
const ProductListScreen: React.FC = () => {
    const navigation = useNavigation<NavigationProp>();
    const route = useRoute<RouteProp<RootStackParamList, 'ProductList'>>();
    const listingType = route.params?.listingType ?? 'produce';
    const isProduce = listingType === 'produce';
    const categories: ProductType[] = isProduce ? PRODUCE_TYPES : INPUT_TYPES;

    const [products, setProducts] = useState<Product[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [query, setQuery] = useState('');
    const [category, setCategory] = useState<ProductType | null>(null);

    const fetchProducts = useCallback(async (q: string, cat: ProductType | null) => {
        setLoading(true);
        setError('');
        try {
            setProducts(await getAllProducts({
                listingType,
                q: q.trim() || undefined,
                productType: cat ?? undefined,
            }));
        } catch (e) {
            setError(getErrorMessage(e, 'Não foi possível carregar os produtos.'));
        } finally {
            setLoading(false);
        }
    }, [listingType]);

    // Busca com pequeno atraso enquanto o usuário digita
    useEffect(() => {
        const t = setTimeout(() => fetchProducts(query, category), 350);
        return () => clearTimeout(t);
    }, [query, category, fetchProducts]);

    return (
        <View style={[styles.container, { flex: 1 }]}>
            <Text style={styles.title}>{isProduce ? 'Mercado da produção' : 'Insumos'}</Text>
            <Searchbar
                placeholder={isProduce ? 'Buscar soja, milho, leite...' : 'Buscar produto, fabricante...'}
                value={query}
                onChangeText={setQuery}
                style={{ marginBottom: 8 }}
            />
            <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 6, marginBottom: 8 }}>
                {categories.map((c) => (
                    <Chip key={c} compact selected={category === c} onPress={() => setCategory(category === c ? null : c)}>
                        {PRODUCT_TYPE_LABEL[c]}
                    </Chip>
                ))}
            </View>

            <FlatList
                data={products}
                keyExtractor={(item, index) => item._id ?? index.toString()}
                refreshControl={<RefreshControl refreshing={loading} onRefresh={() => fetchProducts(query, category)} />}
                ListEmptyComponent={!loading ? (
                    <Text style={{ textAlign: 'center', color: error ? '#C62828' : '#666', marginTop: 32 }}>
                        {error || (isProduce ? 'Nenhuma produção anunciada com esses filtros.' : 'Nenhum insumo encontrado.')}
                    </Text>
                ) : null}
                renderItem={({ item }) => {
                    const origin = productOrigin(item);
                    const seller = sellerOf(item);
                    return (
                        <TouchableOpacity onPress={() => navigation.navigate('ProductDetail', { productId: item._id! })}>
                            <View style={styles.card}>
                                <Image source={{ uri: resolveImageUrl(item.productImage) || 'https://via.placeholder.com/80' }} style={styles.image} />
                                <View style={styles.info}>
                                    <Text style={styles.name}>{item.productName}</Text>
                                    <Text style={styles.price}>
                                        R$ {Number(item.productPrice || 0).toFixed(2)}{item.unit ? ` / ${item.unit}` : ''}
                                        {item.priceNegotiable ? '  · aceita proposta' : ''}
                                    </Text>
                                    <Text style={styles.quantity}>
                                        Disponível: {item.productQuantity || 0}{item.unit ? ` ${item.unit}` : ''}
                                        {item.harvest ? ` · safra ${item.harvest}` : ''}
                                    </Text>
                                    {(origin || seller?.supplierName) ? (
                                        <Text style={styles.quantity} numberOfLines={1}>
                                            {[seller?.supplierName, origin].filter(Boolean).join(' · ')}
                                        </Text>
                                    ) : null}
                                </View>
                            </View>
                        </TouchableOpacity>
                    );
                }}
                contentContainerStyle={{ paddingBottom: 20 }}
            />
        </View>
    );
};

export default ProductListScreen;
