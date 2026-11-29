import React, { useEffect, useState } from 'react';
import { View, Text, FlatList, StyleSheet, TouchableOpacity, ActivityIndicator } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { StackNavigationProp } from '@react-navigation/stack';
import { RootStackParamList } from '../navigation/RootStackParamList';
import { getAllProducts } from '../services/middleware/mongodb-api-connections';

interface Product {
    _id?: string;
    productName: string;
    productDescription?: string;
}

// Tipagem da navegação para esta tela
type ProductListNavigationProp = StackNavigationProp<RootStackParamList, 'ProductListForTrace'>;

const ProductListForTrace = () => {
    const navigation = useNavigation<ProductListNavigationProp>();
    const [loading, setLoading] = useState(true);
    const [products, setProducts] = useState<Product[]>([]);

    useEffect(() => {
        fetchProducts();
    }, []);

    const fetchProducts = async () => {
        try {
            const data = await getAllProducts();
            setProducts(data as Product[]);
        } catch (error) {
            console.error('Erro ao buscar produtos:', error);
        } finally {
            setLoading(false);
        }
    };

    if (loading) {
        return <ActivityIndicator size="large" style={{ marginTop: 40 }} />;
    }

    return (
        <View style={styles.container}>
            <Text style={styles.title}>Produtos para Rastrear</Text>
            <FlatList
                data={products}
                keyExtractor={(item) => item._id || Math.random().toString()}
                renderItem={({ item }) => (
                    <TouchableOpacity
                        style={styles.card}
                        onPress={() =>
                            navigation.navigate('TrackingProductiveChain', {
                                productId: item._id || '',
                            })
                        }
                    >
                        <Text style={styles.name}>{item.productName}</Text>
                        {!!item.productDescription && <Text numberOfLines={2}>{item.productDescription}</Text>}
                    </TouchableOpacity>
                )}
            />
        </View>
    );
};

const styles = StyleSheet.create({
    container: { flex: 1, padding: 16, backgroundColor: '#fff' },
    title: { fontSize: 20, fontWeight: 'bold', marginBottom: 16 },
    card: {
        padding: 12,
        marginBottom: 10,
        borderRadius: 8,
        backgroundColor: '#e0f7fa',
        elevation: 2,
    },
    name: { fontSize: 16, fontWeight: 'bold' },
});

export default ProductListForTrace;
