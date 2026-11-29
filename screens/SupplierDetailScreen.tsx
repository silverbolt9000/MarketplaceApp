import React, { useEffect, useState } from 'react';
import { View, Linking, Alert } from 'react-native';
import { Card, Title, Paragraph, Button } from 'react-native-paper';
import { RouteProp, useRoute } from '@react-navigation/native';
import { RootStackParamList } from '../navigation/RootStackParamList';
import { formatCNPJ, formatPhone, whatsappNumber } from '../utils/regex/Regex';
import { styles } from '../styles/supplierdetails';
import { getSupplierById } from '../services/middleware/mongodb-api-connections';
import { Supplier } from '../models/Supplier';
import { resolveImageUrl } from '../utils/imageUrl';

type SupplierDetailScreenRouteProp = RouteProp<RootStackParamList, 'SupplierDetail'>;

const SupplierDetailScreen: React.FC = () => {
    const route = useRoute<SupplierDetailScreenRouteProp>();
    const { supplierId } = route.params;

    const [supplier, setSupplier] = useState<Supplier>({
        supplierName: '',
        supplierCNPJ: '',
        supplierPhone: '',
        supplierEmail: '',
        supplierImage: '',
    });
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');

    // Buscar detalhes do fornecedor ao montar o componente
    useEffect(() => {
        const fetchSupplierDetails = async () => {
            try {
                console.log('Buscando fornecedor com ID:', supplierId); // Depuração
                const supplierData = await getSupplierById(supplierId);
                setSupplier(supplierData);
            } catch (error) {
                setError('Erro ao carregar detalhes do fornecedor.');
                console.error('Erro ao buscar fornecedor:', error);
            } finally {
                setLoading(false);
            }
        };

        fetchSupplierDetails();
    }, [supplierId]);

    // Função para abrir WhatsApp
    const openWhatsApp = (phoneNumber: string) => {
        const url = `whatsapp://send?phone=${whatsappNumber(phoneNumber)}`;
        Linking.canOpenURL(url)
            .then(supported => {
                if (supported) {
                    return Linking.openURL(url);
                } else {
                    Alert.alert('Erro', 'Não foi possível abrir o WhatsApp');
                }
            })
            .catch(err => console.error('Erro ao abrir WhatsApp:', err));
    };

    // Função para abrir Email
    const sendEmail = (email: string) => {
        const url = `mailto:${email}`;
        Linking.canOpenURL(url)
            .then(supported => {
                if (supported) {
                    return Linking.openURL(url);
                } else {
                    Alert.alert('Erro', 'Não foi possível abrir o cliente de email');
                }
            })
            .catch(err => console.error('Erro ao abrir cliente de email:', err));
    };

    // Garantindo que os dados do fornecedor não sejam undefined
    const cnpj = supplier.supplierCNPJ ? formatCNPJ(supplier.supplierCNPJ) : 'CNPJ não disponível';
    const phone = supplier.supplierPhone ? formatPhone(supplier.supplierPhone) : 'Telefone não disponível';
    const email = supplier.supplierEmail || 'Email não disponível';

    if (loading) {
        return <Paragraph>Carregando...</Paragraph>;
    }

    if (error) {
        return <Paragraph>{error}</Paragraph>;
    }

    return (
        <View style={styles.container}>
            <Card>
                {!!supplier.supplierImage && <Card.Cover source={{ uri: resolveImageUrl(supplier.supplierImage) }} style={styles.supplierImage} />}
                <Card.Content>
                    <Title>{supplier.supplierName}</Title>
                    <Paragraph>CNPJ: {cnpj}</Paragraph>
                    <Paragraph>Telefone: {phone}</Paragraph>
                    <Paragraph>Email: {email}</Paragraph>
                </Card.Content>
                <Card.Actions style={styles.buttonContainer}>
                    <Button
                        icon="whatsapp"
                        mode="outlined"
                        onPress={() => (supplier.supplierWhatsApp || supplier.supplierPhone) ? openWhatsApp(supplier.supplierWhatsApp || supplier.supplierPhone) : Alert.alert('Erro', 'Número de telefone não disponível')}
                        style={styles.button}
                    >
                        Contato via WhatsApp
                    </Button>
                    <Button
                        icon="email"
                        mode="contained"
                        onPress={() => supplier.supplierEmail ? sendEmail(supplier.supplierEmail) : Alert.alert('Erro', 'Email não disponível')}
                        style={styles.button}
                    >
                        Contato via Email
                    </Button>
                </Card.Actions>
            </Card>
        </View>
    );
};

export default SupplierDetailScreen;
