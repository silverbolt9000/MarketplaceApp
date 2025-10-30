import React, { useEffect, useState } from 'react';
import { View, Text, FlatList, Image, ActivityIndicator, TouchableOpacity } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { StackNavigationProp } from '@react-navigation/stack';
import { getAllProducts } from '../controllers/ProductController';
import { Product } from '../models/Product';
import { styles } from '../styles/productlist';
import { RootStackParamList } from '../navigation/RootStackParamList';

type NavigationProp = StackNavigationProp<RootStackParamList, 'ProductDetail'>;

const ProductListScreen: React.FC = () => {
    const navigation = useNavigation<NavigationProp>();
    const [products, setProducts] = useState<Product[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetchProducts();
    }, []);

    const fetchProducts = async () => {
        try {
            const data = await getAllProducts();
            console.log('Produtos recebidos:', data);

            if (data?.products) {
                setProducts(data.products);
            } else {
                setProducts(data);
            }
        } catch (error) {
            console.error('Erro ao buscar produtos:', error);
        } finally {
            setLoading(false);
        }
    };

    const navigateToProductDetail = (product: Product) => {
        navigation.navigate('ProductDetail', {
            productId: product._id ?? '',
            productName: product.productName,
            productDescription: product.productDescription,
            productPrice: product.productPrice,
            productImage: product.productImage ?? '',
            productQuantity: product.productQuantity ?? 0,
            category: product.category ?? '',
            additionalInfo: product.additionalInfo || {},
        });
    };

    if (loading) {
        return <ActivityIndicator size="large" style={{ marginTop: 40 }} />;
    }

    return (
        <View style={[styles.container, { flex: 1 }]}>
            <Text style={styles.title}>Lista de Produtos</Text>
            <FlatList
                data={products}
                keyExtractor={(item, index) => item._id ?? index.toString()}
                renderItem={({ item }) => (
                    <TouchableOpacity onPress={() => navigateToProductDetail(item)}>
                        <View style={styles.card}>
                            <Image
                                source={{
                                    uri: item.productImage || 'https://via.placeholder.com/80',
                                }}
                                style={styles.image}
                            />
                            <View style={styles.info}>
                                <Text style={styles.name}>{item.productName}</Text>
                                <Text style={styles.price}>
                                    R$ {Number(item.productPrice || 0).toFixed(2)}
                                </Text>
                                <Text style={styles.quantity}>
                                    Quantidade: {item.productQuantity || 0}
                                </Text>
                            </View>
                        </View>
                    </TouchableOpacity>
                )}
                contentContainerStyle={{ paddingBottom: 20 }}
            />
        </View>
    );
};

export default ProductListScreen;
