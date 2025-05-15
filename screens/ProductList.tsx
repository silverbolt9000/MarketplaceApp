import React, { useState, useEffect } from 'react';
import { View, Text, TextInput, FlatList, Image, TouchableOpacity, StyleSheet } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { StackNavigationProp } from '@react-navigation/stack';
import { RootStackParamList } from '../navigation/RootStackParamList';
import { getProducts } from '../services/middleware/mongodb-api-connections';
import { Product } from '../models/Product';
import { styles } from '../styles/productlist';

type ProductListNavigationProp = StackNavigationProp<RootStackParamList, 'ProductDetail'>;

const ProductList: React.FC = () => {
    const navigation = useNavigation<ProductListNavigationProp>();

    const [products, setProducts] = useState<Product[]>([]);
    const [searchQuery, setSearchQuery] = useState('');

    useEffect(() => {
        const fetchProducts = async () => {
            try {
                const productsData = await getProducts();
                setProducts(productsData);
            } catch (error) {
                console.error('Erro ao buscar produtos:', error);
            }
        };
        fetchProducts();
    }, []);

    const filteredProducts = products.filter(product =>
        product.productName.toLowerCase().includes(searchQuery.toLowerCase()) ||
        product._id.includes(searchQuery)
    );

    const navigateToProductDetail = (product: Product) => {
        navigation.navigate('ProductDetail', {
            productId: product._id,
            productName: product.productName,
            productDescription: product.productDescription,
            productPrice: product.productPrice,
            productImage: product.productImage,
            productQuantity: product.quantity,
        });
    };

    return (
        <View style={styles.container}>
            <TextInput
                style={styles.searchInput}
                placeholder="Buscar por nome ou ID"
                value={searchQuery}
                onChangeText={setSearchQuery}
            />
            {filteredProducts.length === 0 ? (
                <Text style={styles.noResults}>Nenhum produto encontrado</Text>
            ) : (
                <FlatList
                    data={filteredProducts}
                    keyExtractor={item => item._id}
                    numColumns={2}
                    renderItem={({ item }) => (
                        <TouchableOpacity style={styles.productCard} onPress={() => navigateToProductDetail(item)}>
                            <Image source={{ uri: item.productImage }} style={styles.productImage} />
                            <Text style={styles.productName}>{item.productName}</Text>
                        </TouchableOpacity>
                    )}
                />
            )}
        </View>
    );
};



export default ProductList;
