import React, { useState, useEffect } from 'react';
import { ScrollView, TextInput, Alert, Image, TouchableOpacity, View } from 'react-native';
import { Button, Text, Title } from 'react-native-paper';
import { Picker } from '@react-native-picker/picker';
import { launchImageLibrary, ImageLibraryOptions } from 'react-native-image-picker';
import { styles } from '../styles/productregistration';
import { getMySuppliers, createProduct } from '../services/middleware/mongodb-api-connections';
import { getErrorMessage } from '../services/middleware/api';
import { uploadImage } from '../services/uploadService';
import { isLocalFile } from '../utils/imageUrl';
import { Product, ProductType } from '../models/Product';
import { formatCurrency, formatExpiryDate, formatMAPA } from '../utils/regex/Regex';


const PRODUCT_TYPES: ProductType[] = ['DEFENSIVO', 'FERTILIZANTE', 'SEMENTE', 'MAQUINÁRIO', 'OUTROS'];

const ProductRegistrationScreen = () => {
    const [name, setName] = useState('');
    const [manufacturer, setManufacturer] = useState('');
    const [description, setDescription] = useState('');
    const [category, setCategory] = useState<ProductType | ''>('');

    const [supplier, setSupplier] = useState('');
    const [suppliers, setSuppliers] = useState<any[]>([]);
    const [price, setPrice] = useState('');
    const [stock, setStock] = useState('');
    const [image, setImage] = useState<string | null>(null);

    // Campos adicionais
    const [mapaCode, setMapaCode] = useState('');
    const [expiryDate, setExpiryDate] = useState('');

    // DEFENSIVO
    const [chemicalComposition, setChemicalComposition] = useState('');
    const [targetPests, setTargetPests] = useState('');
    const [applicationMode, setApplicationMode] = useState('');
    const [safetyLevel, setSafetyLevel] = useState<'Baixo' | 'Médio' | 'Alto'>('Baixo');

    // FERTILIZANTE
    const [nutrientComposition, setNutrientComposition] = useState('');
    const [releaseSpeed, setReleaseSpeed] = useState<'Rápido' | 'Controlado' | 'Lento'>('Rápido');
    const [applicationSeason, setApplicationSeason] = useState('');

    // MAQUINÁRIO
    const [machineType, setMachineType] = useState('');
    const [power, setPower] = useState('');
    const [fuelType, setFuelType] = useState('');
    const [fieldCapacity, setFieldCapacity] = useState('');

    useEffect(() => {
        const fetchSuppliers = async () => {
            try {
                // Só os fornecedores que o usuário administra podem receber produtos
                const response = await getMySuppliers();
                setSuppliers(response);
                if (response.length === 0) {
                    Alert.alert('Fornecedor', 'Cadastre primeiro o seu fornecedor para poder adicionar produtos.');
                }
            } catch (error) {
                Alert.alert('Erro', 'Não foi possível carregar os fornecedores.');
            }
        };
        fetchSuppliers();
    }, []);

    const pickImage = () => {
        const options: ImageLibraryOptions = {
            mediaType: 'photo',
            quality: 1,
        };
        launchImageLibrary(options, (response) => {
            if (response.didCancel) return;
            if (response.errorCode) {
                Alert.alert('Erro', 'Não foi possível selecionar a imagem.');
                return;
            }
            if (response.assets && response.assets.length > 0) {
                setImage(response.assets[0].uri || null);
            }
        });
    };

    const handleSaveProduct = async () => {
        if (!name || !category || !supplier || !price) {
            Alert.alert('Erro', 'Preencha todos os campos obrigatórios.');
            return;
        }

        const baseProduct: Product = {
            productName: name,
            productManufacturer: manufacturer,
            productDescription: description,
            productPrice: parseFloat(price),
            productQuantity: stock ? parseInt(stock) : 0,
            productImage: image || undefined, // trocado pela URL do servidor abaixo, se for foto local
            productType: category,
            supplierId: supplier,
            category,
            additionalInfo: {
                mapaCode,
                expiryDate: expiryDate ? new Date(expiryDate) : null
            }
        };

        let finalProduct: Product;

        switch (category) {
            case 'DEFENSIVO':
                finalProduct = {
                    ...baseProduct,
                    chemicalComposition,
                    targetPests,
                    applicationMode,
                    safetyLevel
                };
                break;
            case 'FERTILIZANTE':
                finalProduct = {
                    ...baseProduct,
                    nutrientComposition,
                    releaseSpeed,
                    applicationSeason
                };
                break;
            case 'MAQUINÁRIO':
                finalProduct = {
                    ...baseProduct,
                    machineType,
                    power,
                    fuelType,
                    fieldCapacity
                };
                break;
            default:
                finalProduct = baseProduct;
        }

        try {
            if (isLocalFile(finalProduct.productImage)) {
                finalProduct = { ...finalProduct, productImage: await uploadImage(finalProduct.productImage!, 'products') };
            }
            await createProduct(finalProduct);
            console.log('Produto cadastrado com sucesso:', finalProduct);
            Alert.alert('Sucesso', 'Produto cadastrado com sucesso!');
            resetForm();
        } catch (error) {
            Alert.alert('Erro', getErrorMessage(error, 'Não foi possível cadastrar o produto. Tente novamente.'));
            console.error('Erro ao cadastrar produto:', error);
        }
    };

    const resetForm = () => {
        setName('');
        setDescription('');
        setCategory('DEFENSIVO');
        setSupplier('');
        setPrice('');
        setStock('');
        setMapaCode('');
        setExpiryDate('');
        setImage(null);
        setChemicalComposition('');
        setTargetPests('');
        setApplicationMode('');
        setSafetyLevel('Baixo');
        setNutrientComposition('');
        setReleaseSpeed('Rápido');
        setApplicationSeason('');
        setMachineType('');
        setPower('');
        setFuelType('');
        setFieldCapacity('');
    };

    return (
        <ScrollView contentContainerStyle={styles.container}>
            <Title style={styles.title}>Cadastro de Produto</Title>

            <TextInput style={styles.input} placeholder="Nome do Produto *" value={name} onChangeText={setName} />
            <TextInput style={styles.input} placeholder="Descrição" value={description} onChangeText={setDescription} multiline />

            <Text style={styles.label}>Categoria *</Text>
            <Picker
                selectedValue={category}
                onValueChange={(val) => setCategory(val as ProductType)}
                style={styles.picker}
            >
                <Picker.Item label="Selecione" value="" />
                {PRODUCT_TYPES.map((type) => (
                    <Picker.Item key={type} label={type} value={type} />
                ))}
            </Picker>
            <TextInput
                style={styles.input}
                placeholder="Fabricante *"
                value={manufacturer}
                onChangeText={setManufacturer}
            />

            <Text style={styles.label}>Fornecedor *</Text>
            <Picker selectedValue={supplier} onValueChange={setSupplier} style={styles.picker}>
                <Picker.Item label="Selecione" value="" />
                {suppliers.map(s => <Picker.Item key={s._id} label={s.supplierName} value={s._id} />)}
            </Picker>

            <TextInput style={styles.input} placeholder="Preço *" value={price} onChangeText={(text) => setPrice(formatCurrency(text))} keyboardType="numeric" />
            <TextInput style={styles.input} placeholder="Quantidade em Estoque" value={stock} onChangeText={setStock} keyboardType="numeric" />

            {/* Campos dinâmicos */}
            {category === 'DEFENSIVO' && (
                <>
                    <TextInput style={styles.input} placeholder="Composição Química" value={chemicalComposition} onChangeText={setChemicalComposition} />
                    <TextInput style={styles.input} placeholder="Pragas Alvo" value={targetPests} onChangeText={setTargetPests} />
                    <TextInput style={styles.input} placeholder="Modo de Aplicação" value={applicationMode} onChangeText={setApplicationMode} />
                    <Text style={styles.label}>Nível de Segurança</Text>
                    <Picker selectedValue={safetyLevel} onValueChange={(val) => setSafetyLevel(val as any)} style={styles.picker}>
                        <Picker.Item label="Baixo" value="Baixo" />
                        <Picker.Item label="Médio" value="Médio" />
                        <Picker.Item label="Alto" value="Alto" />
                    </Picker>
                </>
            )}

            {category === 'FERTILIZANTE' && (
                <>
                    <TextInput style={styles.input} placeholder="Composição de Nutrientes" value={nutrientComposition} onChangeText={setNutrientComposition} />
                    <Text style={styles.label}>Velocidade de Liberação</Text>
                    <Picker selectedValue={releaseSpeed} onValueChange={(val) => setReleaseSpeed(val as any)} style={styles.picker}>
                        <Picker.Item label="Rápido" value="Rápido" />
                        <Picker.Item label="Controlado" value="Controlado" />
                        <Picker.Item label="Lento" value="Lento" />
                    </Picker>
                    <TextInput style={styles.input} placeholder="Estação de Aplicação" value={applicationSeason} onChangeText={setApplicationSeason} />
                </>
            )}

            {category === 'MAQUINÁRIO' && (
                <>
                    <TextInput style={styles.input} placeholder="Tipo de Máquina" value={machineType} onChangeText={setMachineType} />
                    <TextInput style={styles.input} placeholder="Potência" value={power} onChangeText={setPower} />
                    <TextInput style={styles.input} placeholder="Tipo de Combustível" value={fuelType} onChangeText={setFuelType} />
                    <TextInput style={styles.input} placeholder="Capacidade de Campo" value={fieldCapacity} onChangeText={setFieldCapacity} />
                </>
            )}

            <TextInput style={styles.input} placeholder="Registro MAPA" value={mapaCode} onChangeText={(text) => setMapaCode(formatMAPA(text))} />
            <TextInput style={styles.input} placeholder="Data de Validade (dd-MM-YYYY)" value={expiryDate} onChangeText={(text) => setExpiryDate(formatExpiryDate(text))} />

            <TouchableOpacity style={styles.imagePicker} onPress={pickImage}>
                {image ? (
                    <Image source={{ uri: image }} style={styles.imagePreview} />
                ) : (
                    <Text>Selecionar Imagem</Text>
                )}
            </TouchableOpacity>

            <Button mode="contained" onPress={handleSaveProduct} style={styles.button}>Salvar Produto</Button>
        </ScrollView>
    );
};

export default ProductRegistrationScreen;
