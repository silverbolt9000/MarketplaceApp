import React from 'react';
import { View, Text, Image, Button, StyleSheet } from 'react-native';
import { resolveImageUrl } from '../utils/imageUrl';

interface ProductCardProps {
    id: string;
    productName: string;
    productPrice: number;
    productImage: string;
    onSelect: () => void;
}

const ProductCard: React.FC<ProductCardProps> = ({ productName, productPrice, productImage, onSelect }) => {
    return (
        <View style={styles.card}>
            <Image source={{ uri: resolveImageUrl(productImage) }} style={styles.image} />
            <Text style={styles.name}>{productName}</Text>
            <Text style={styles.price}>${productPrice.toFixed(2)}</Text>
            <Button title="View Details" onPress={onSelect} />
        </View>
    );
};

const styles = StyleSheet.create({
    card: {
        margin: 10,
        padding: 10,
        backgroundColor: '#fff',
        borderRadius: 10,
        shadowColor: '#000',
        shadowOpacity: 0.1,
        shadowOffset: { width: 0, height: 2 },
        shadowRadius: 10,
        elevation: 5,
    },
    image: {
        width: '100%',
        height: 150,
        borderRadius: 10,
    },
    name: {
        fontSize: 16,
        fontWeight: 'bold',
        marginVertical: 10,
    },
    price: {
        fontSize: 14,
        color: '#888',
        marginBottom: 10,
    },
});

export default ProductCard;
