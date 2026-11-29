import React, { useCallback, useState } from 'react';
import { Alert, FlatList, RefreshControl, StyleSheet, View } from 'react-native';
import { Button, Card, Chip, FAB, Text } from 'react-native-paper';
import { useFocusEffect, useNavigation } from '@react-navigation/native';
import { StackNavigationProp } from '@react-navigation/stack';
import { RootStackParamList } from '../navigation/RootStackParamList';
import { getMyProducts, pauseProduct, updateProduct } from '../services/middleware/mongodb-api-connections';
import { getErrorMessage } from '../services/middleware/api';
import { Product, PRODUCT_TYPE_LABEL, productOrigin } from '../models/Product';

/** Anúncios da produção do usuário: pausar, reativar, editar e ver pedidos recebidos. */
const MyListings: React.FC = () => {
    const navigation = useNavigation<StackNavigationProp<RootStackParamList>>();
    const [items, setItems] = useState<Product[]>([]);
    const [loading, setLoading] = useState(true);

    const load = useCallback(async () => {
        setLoading(true);
        try {
            setItems(await getMyProducts('produce'));
        } catch (e) {
            Alert.alert('Erro', getErrorMessage(e, 'Não foi possível carregar seus anúncios.'));
        } finally {
            setLoading(false);
        }
    }, []);

    useFocusEffect(useCallback(() => { load(); }, [load]));

    const toggle = async (p: Product) => {
        try {
            if (p.active === false) await updateProduct(p._id!, { active: true });
            else await pauseProduct(p._id!);
            await load();
        } catch (e) {
            Alert.alert('Erro', getErrorMessage(e));
        }
    };

    return (
        <View style={{ flex: 1 }}>
            <FlatList
                data={items}
                keyExtractor={(p) => p._id!}
                contentContainerStyle={styles.container}
                refreshControl={<RefreshControl refreshing={loading} onRefresh={load} />}
                ListHeaderComponent={
                    <Button icon="truck-delivery" mode="outlined" style={{ marginBottom: 12 }}
                        onPress={() => navigation.navigate('OrderList', { initialTab: 'received' })}>
                        Pedidos e propostas recebidos
                    </Button>
                }
                ListEmptyComponent={!loading ? (
                    <Text style={styles.empty}>
                        Você ainda não anunciou sua produção. Toque em "Anunciar" para publicar o que tem para vender.
                    </Text>
                ) : null}
                renderItem={({ item }) => {
                    const paused = item.active === false;
                    return (
                        <Card style={[styles.card, paused && { opacity: 0.6 }]}>
                            <Card.Title
                                title={item.productName}
                                subtitle={`${PRODUCT_TYPE_LABEL[item.productType] ?? item.productType} · ${productOrigin(item)}`}
                                right={() => <Chip compact style={{ marginRight: 12 }}>{paused ? 'Pausado' : 'Ativo'}</Chip>}
                            />
                            <Card.Content>
                                <Text>R$ {item.productPrice.toFixed(2)} / {item.unit ?? 'unidade'}{item.priceNegotiable ? ' · aceita proposta' : ''}</Text>
                                <Text style={styles.muted}>Disponível: {item.productQuantity} {item.unit ?? ''}{item.harvest ? ` · safra ${item.harvest}` : ''}</Text>
                            </Card.Content>
                            <Card.Actions>
                                <Button onPress={() => toggle(item)}>{paused ? 'Reativar' : 'Pausar'}</Button>
                                <Button onPress={() => navigation.navigate('SellProduction', { productId: item._id })}>Editar</Button>
                            </Card.Actions>
                        </Card>
                    );
                }}
            />
            <FAB icon="plus" label="Anunciar" style={styles.fab} color="#fff"
                onPress={() => navigation.navigate('SellProduction')} />
        </View>
    );
};

const styles = StyleSheet.create({
    container: { padding: 16, paddingBottom: 96 },
    card: { borderRadius: 12, marginBottom: 10 },
    muted: { color: '#666' },
    empty: { textAlign: 'center', color: '#666', marginTop: 32, paddingHorizontal: 24 },
    fab: { position: 'absolute', right: 16, bottom: 24, backgroundColor: '#2E7D32' },
});

export default MyListings;
