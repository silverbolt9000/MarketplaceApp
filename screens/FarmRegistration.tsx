import React, { useEffect, useState } from 'react';
import { ScrollView, StyleSheet, Text, View, ActivityIndicator } from 'react-native';
import { getFarmData } from '../services/middleware/mongodb-api-connections';
import { Card, Title, Avatar, Divider, Button } from 'react-native-paper';
import { styles } from '../styles/farmregistration';
import { useAuth } from '../context/AuthContext';

const FarmDataScreen = () => {
    const { logout } = useAuth();
    const [farm, setFarm] = useState<any>(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchFarmData = async () => {
            try {
                const data = await getFarmData();
                setFarm(data);
            } catch (error) {
                console.error('Erro ao buscar dados da fazenda:', error);
            } finally {
                setLoading(false);
            }
        };

        fetchFarmData();
    }, []);

    if (loading) return <ActivityIndicator size="large" style={{ marginTop: 40 }} />;

    if (!farm) return <Text style={styles.error}>Nenhuma fazenda cadastrada</Text>;

    return (
        <ScrollView contentContainerStyle={styles.container}>
            <Card style={styles.card}>
                <Card.Title
                    title={farm.farmName}
                    subtitle={`Responsável: ${farm.ownerName}`}
                    left={(props) => <Avatar.Icon {...props} icon="home" />}
                />
                <Divider />
                <Card.Content>
                    <Title style={styles.sectionTitle}>Informações da Fazenda</Title>
                    <View style={styles.infoRow}>
                        <Avatar.Icon size={32} icon="identifier" />
                        <Text style={styles.value}>{farm.cnpj}</Text>
                    </View>

                    <Title style={styles.sectionTitle}>Contato</Title>
                    <View style={styles.infoRow}>
                        <Avatar.Icon size={32} icon="phone" />
                        <Text style={styles.value}>{farm.phone}</Text>
                    </View>
                    <View style={styles.infoRow}>
                        <Avatar.Icon size={32} icon="email" />
                        <Text style={styles.value}>{farm.email}</Text>
                    </View>

                    <Title style={styles.sectionTitle}>Endereço</Title>
                    <View style={styles.infoRow}>
                        <Avatar.Icon size={32} icon="map-marker" />
                        <Text style={styles.value}>
                            {`${farm.address.street}, ${farm.address.number}\n${farm.address.city}/${farm.address.state} - CEP: ${farm.address.cep}`}
                        </Text>
                    </View>
                </Card.Content>
                <Card.Actions>
                    <Button
                        icon="pencil"
                        mode="outlined"
                        disabled
                        style={styles.button}
                    >
                        Editar (em breve)
                    </Button>
                    <Button
                        icon="logout"
                        mode="contained"
                        onPress={logout}
                        style={styles.button}
                    >
                        Sair
                    </Button>
                </Card.Actions>
            </Card>
        </ScrollView>
    );
};

export default FarmDataScreen;
