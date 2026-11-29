import React from 'react';
import { Alert, ScrollView, StyleSheet, View } from 'react-native';
import { Avatar, Button, Card, Divider, List, Text } from 'react-native-paper';
import { useNavigation } from '@react-navigation/native';
import { StackNavigationProp } from '@react-navigation/stack';
import { RootStackParamList } from '../navigation/RootStackParamList';
import { useAuth } from '../context/AuthContext';

const ROLE_LABEL: Record<string, string> = {
    producer: 'Produtor rural',
    supplier: 'Fornecedor de insumos',
    buyer: 'Comprador',
    admin: 'Administrador',
};

const ProfileScreen: React.FC = () => {
    const { user, logout } = useAuth();
    const navigation = useNavigation<StackNavigationProp<RootStackParamList>>();

    const confirmLogout = () => {
        Alert.alert('Sair', 'Deseja encerrar a sessão neste aparelho?', [
            { text: 'Cancelar', style: 'cancel' },
            { text: 'Sair', style: 'destructive', onPress: () => logout() },
        ]);
    };

    const initials = (user?.name ?? '?')
        .split(' ')
        .map((p) => p[0])
        .slice(0, 2)
        .join('')
        .toUpperCase();

    return (
        <ScrollView contentContainerStyle={styles.container}>
            <Card style={styles.card}>
                <Card.Content style={styles.header}>
                    <Avatar.Text size={56} label={initials} style={styles.avatar} />
                    <View style={{ flex: 1 }}>
                        <Text variant="titleMedium">{user?.name}</Text>
                        <Text variant="bodyMedium" style={styles.muted}>{user?.email}</Text>
                        <Text variant="labelMedium" style={styles.role}>{ROLE_LABEL[user?.role ?? 'producer']}</Text>
                    </View>
                </Card.Content>
            </Card>

            <Card style={styles.card}>
                <List.Item
                    title="Minhas fazendas"
                    left={(p) => <List.Icon {...p} icon="barn" />}
                    onPress={() => navigation.navigate('FarmRegistration')}
                />
                <Divider />
                <List.Item
                    title="Meus anúncios (venda da produção)"
                    left={(p) => <List.Icon {...p} icon="sprout" />}
                    onPress={() => navigation.navigate('MyListings')}
                />
                <Divider />
                <List.Item
                    title="Rastreabilidade (lotes e QR code)"
                    left={(p) => <List.Icon {...p} icon="qrcode" />}
                    onPress={() => navigation.navigate('LotList')}
                />
                <Divider />
                <List.Item
                    title="Meus pedidos"
                    left={(p) => <List.Icon {...p} icon="receipt" />}
                    onPress={() => navigation.navigate('OrderList', { initialTab: 'mine' })}
                />
                <Divider />
                <List.Item
                    title="Pedidos e propostas recebidos"
                    left={(p) => <List.Icon {...p} icon="truck-delivery" />}
                    onPress={() => navigation.navigate('OrderList', { initialTab: 'received' })}
                />
                <Divider />
                <List.Item
                    title="Opções"
                    left={(p) => <List.Icon {...p} icon="cog" />}
                    onPress={() => navigation.navigate('Options')}
                />
            </Card>

            <Button
                mode="contained"
                icon="logout"
                buttonColor="#C62828"
                onPress={confirmLogout}
                style={styles.logout}
            >
                Sair da conta
            </Button>
        </ScrollView>
    );
};

const styles = StyleSheet.create({
    container: { padding: 16, gap: 12 },
    card: { borderRadius: 12 },
    header: { flexDirection: 'row', alignItems: 'center', gap: 16 },
    avatar: { backgroundColor: '#2E7D32' },
    muted: { color: '#666' },
    role: { color: '#2E7D32', marginTop: 4 },
    logout: { marginTop: 8, paddingVertical: 4 },
});

export default ProfileScreen;
