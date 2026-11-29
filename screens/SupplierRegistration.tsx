import React, { useState } from 'react';
import { ScrollView, Alert, View } from 'react-native';
import { TextInput, Button, Title, Card, Divider, HelperText, useTheme } from 'react-native-paper';
import { useNavigation } from '@react-navigation/native';
import { createSupplier } from '../services/middleware/mongodb-api-connections';
import { getErrorMessage } from '../services/middleware/api';
import { styles } from '../styles/supplierregistration';
import { Supplier } from '../models/Supplier';
import { formatCNPJ, formatPhone } from '../utils/regex/Regex';

const SupplierRegistrationScreen: React.FC = () => {
    const navigation = useNavigation();
    const theme = useTheme();

    const [supplierName, setSupplierName] = useState('');
    const [supplierCNPJ, setSupplierCNPJ] = useState('');
    const [supplierPhone, setSupplierPhone] = useState('');
    const [supplierWhatsApp, setSupplierWhatsApp] = useState('');
    const [supplierEmail, setSupplierEmail] = useState('');
    const [supplierAddress, setSupplierAddress] = useState('');
    const [productType, setProductType] = useState('');
    const [supplierDescription, setSupplierDescription] = useState('');
    const [supplierImage, setSupplierImage] = useState('');
    const [loading, setLoading] = useState(false);

    // Função para validar CNPJ
    const isCNPJValid = supplierCNPJ.length === 18;
    const isPhoneValid = supplierPhone.length >= 14; // Depende do formato

    const handleSaveSupplier = async () => {
        if (!supplierName || !supplierCNPJ || !supplierPhone) {
            Alert.alert('Erro', 'Nome, CNPJ e Telefone são obrigatórios.');
            return;
        }

        setLoading(true);

        const newSupplier: Supplier = {
            supplierName,
            supplierCNPJ: formatCNPJ(supplierCNPJ),
            supplierPhone: formatPhone(supplierPhone),
            supplierWhatsApp: formatPhone(supplierWhatsApp),
            supplierEmail,
            supplierAddress,
            productType,
            supplierDescription,
            supplierImage,
        };

        try {
            await createSupplier(newSupplier);
            Alert.alert('Sucesso', 'Fornecedor cadastrado com sucesso!');
            navigation.goBack();
        } catch (error) {
            console.error('Erro ao salvar fornecedor:', error);
            Alert.alert('Erro', getErrorMessage(error, 'Não foi possível salvar o fornecedor.'));
        } finally {
            setLoading(false);
        }
    };

    return (
        <View style={{ flex: 1, backgroundColor: theme.colors.background }}>
            <ScrollView contentContainerStyle={styles.container}>
                <Title style={styles.title}>Cadastro de Fornecedor</Title>

                <Card style={styles.card}>
                    <Card.Content>
                        <TextInput
                            label="Nome do Fornecedor *"
                            value={supplierName}
                            onChangeText={setSupplierName}
                            style={styles.input}
                            mode="outlined"
                        />

                        <TextInput
                            label="CNPJ *"
                            value={supplierCNPJ}
                            onChangeText={(text) => setSupplierCNPJ(formatCNPJ(text))}
                            style={styles.input}
                            mode="outlined"
                            keyboardType="numeric"
                        />
                        {!isCNPJValid && supplierCNPJ.length > 0 && (
                            <HelperText type="error">CNPJ inválido</HelperText>
                        )}

                        <Divider style={styles.divider} />

                        <TextInput
                            label="Telefone *"
                            value={supplierPhone}
                            onChangeText={(text) => setSupplierPhone(formatPhone(text))}
                            style={styles.input}
                            mode="outlined"
                            keyboardType="phone-pad"
                        />
                        {!isPhoneValid && supplierPhone.length > 0 && (
                            <HelperText type="error">Número de telefone inválido</HelperText>
                        )}

                        <TextInput
                            label="WhatsApp"
                            value={supplierWhatsApp}
                            onChangeText={(text) => setSupplierWhatsApp(formatPhone(text))}
                            style={styles.input}
                            mode="outlined"
                            keyboardType="phone-pad"
                        />

                        <TextInput
                            label="Email"
                            value={supplierEmail}
                            onChangeText={setSupplierEmail}
                            style={styles.input}
                            mode="outlined"
                            keyboardType="email-address"
                        />

                        <Divider style={styles.divider} />

                        <TextInput
                            label="Endereço"
                            value={supplierAddress}
                            onChangeText={setSupplierAddress}
                            style={styles.input}
                            mode="outlined"
                        />

                        <TextInput
                            label="Tipo de Produto"
                            placeholder="Insumos, Agrotóxicos, Adubo..."
                            value={productType}
                            onChangeText={setProductType}
                            style={styles.input}
                            mode="outlined"
                        />

                        <TextInput
                            label="Descrição Adicional"
                            value={supplierDescription}
                            onChangeText={setSupplierDescription}
                            style={styles.textArea}
                            mode="outlined"
                            multiline
                            numberOfLines={4}
                        />

                        <TextInput
                            label="URL da Imagem/Logo"
                            value={supplierImage}
                            onChangeText={setSupplierImage}
                            style={styles.input}
                            mode="outlined"
                        />
                    </Card.Content>
                </Card>
            </ScrollView>

            <Button
                mode="contained"
                onPress={handleSaveSupplier}
                style={styles.button}
                loading={loading}
                disabled={loading}
            >
                {loading ? 'Salvando...' : 'Cadastrar Fornecedor'}
            </Button>
        </View>
    );
};

export default SupplierRegistrationScreen;
