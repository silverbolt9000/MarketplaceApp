import React, { useEffect, useState } from 'react';
import { ActivityIndicator, Alert, ScrollView, StyleSheet, View } from 'react-native';
import { Button, Chip, HelperText, Switch, Text, TextInput } from 'react-native-paper';
import { RouteProp, useNavigation, useRoute } from '@react-navigation/native';
import { StackNavigationProp } from '@react-navigation/stack';
import { RootStackParamList } from '../navigation/RootStackParamList';
import {
    createProduct, ensureProducerStore, getFarms, getProduct, updateProduct,
} from '../services/middleware/mongodb-api-connections';
import { getErrorMessage } from '../services/middleware/api';
import { Farm } from '../models/Farm';
import { PRODUCE_TYPES, PRODUCE_UNITS, PRODUCT_TYPE_LABEL, ProduceType } from '../models/Product';
import ImagePickerField from '../components/ImagePickerField';

type Nav = StackNavigationProp<RootStackParamList, 'SellProduction'>;

const currentHarvest = () => {
    const y = new Date().getFullYear();
    return `${y}/${String(y + 1).slice(2)}`;
};
const num = (t: string) => Number(t.replace(',', '.'));

/** Criar ou editar um anúncio da produção da fazenda. */
const SellProduction: React.FC = () => {
    const navigation = useNavigation<Nav>();
    const editId = useRoute<RouteProp<RootStackParamList, 'SellProduction'>>().params?.productId;

    const [farms, setFarms] = useState<Farm[]>([]);
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);

    const [farmId, setFarmId] = useState('');
    const [category, setCategory] = useState<ProduceType>('GRAOS');
    const [name, setName] = useState('');
    const [description, setDescription] = useState('');
    const [unit, setUnit] = useState('saca 60kg');
    const [quantity, setQuantity] = useState('');
    const [price, setPrice] = useState('');
    const [negotiable, setNegotiable] = useState(true);
    const [minOrder, setMinOrder] = useState('');
    const [harvest, setHarvest] = useState(currentHarvest());
    const [image, setImage] = useState('');

    useEffect(() => {
        (async () => {
            try {
                const list = await getFarms();
                setFarms(list);
                if (list.length) setFarmId(list[0]._id);

                if (editId) {
                    const p = await getProduct(editId);
                    setFarmId(typeof p.farmId === 'object' ? p.farmId._id : p.farmId ?? '');
                    setCategory(p.productType as ProduceType);
                    setName(p.productName);
                    setDescription(p.productDescription);
                    setUnit(p.unit ?? 'unidade');
                    setQuantity(String(p.productQuantity));
                    setPrice(String(p.productPrice));
                    setNegotiable(!!p.priceNegotiable);
                    setMinOrder(p.minOrderQuantity ? String(p.minOrderQuantity) : '');
                    setHarvest(p.harvest ?? '');
                    setImage(p.productImage ?? '');
                }
            } catch (e) {
                Alert.alert('Erro', getErrorMessage(e, 'Não foi possível carregar os dados.'));
            } finally {
                setLoading(false);
            }
        })();
    }, [editId]);

    const save = async () => {
        if (name.trim().length < 3) return Alert.alert('Atenção', 'Informe o que está vendendo (ex.: Soja em grão).');
        if (description.trim().length < 5) return Alert.alert('Atenção', 'Descreva a produção (qualidade, umidade, embalagem...).');
        if (!(num(quantity) > 0)) return Alert.alert('Atenção', 'Informe a quantidade disponível.');
        if (!(num(price) > 0)) return Alert.alert('Atenção', 'Informe o preço por unidade (ou um preço de referência).');
        if (!editId && !farmId) return Alert.alert('Atenção', 'Escolha a fazenda de origem.');

        const payload: Record<string, any> = {
            productName: name.trim(),
            productType: category,
            productDescription: description.trim(),
            productPrice: num(price),
            productQuantity: num(quantity),
            unit: unit.trim() || 'unidade',
            priceNegotiable: negotiable,
            minOrderQuantity: minOrder ? num(minOrder) : 0,
            harvest: harvest.trim() || undefined,
            ...(image.trim() ? { productImage: image.trim() } : {}),
        };

        setSaving(true);
        try {
            if (editId) {
                await updateProduct(editId, payload);
            } else {
                const store = await ensureProducerStore(farmId);
                await createProduct({ ...payload, supplierId: store._id! });
            }
            Alert.alert('Pronto', editId ? 'Anúncio atualizado.' : 'Sua produção já aparece no Mercado da produção.');
            navigation.goBack();
        } catch (e) {
            const msg = getErrorMessage(e, 'Não foi possível salvar o anúncio.');
            if (/CPF|CNPJ|telefone/i.test(msg)) {
                Alert.alert('Complete a fazenda', msg, [
                    { text: 'Agora não', style: 'cancel' },
                    { text: 'Abrir fazendas', onPress: () => navigation.navigate('FarmRegistration') },
                ]);
            } else {
                Alert.alert('Erro', msg);
            }
        } finally {
            setSaving(false);
        }
        return undefined;
    };

    if (loading) return <ActivityIndicator size="large" style={{ marginTop: 40 }} />;

    if (!editId && farms.length === 0) {
        return (
            <View style={styles.center}>
                <Text style={{ textAlign: 'center', marginBottom: 12 }}>
                    Para vender a produção, cadastre primeiro a fazenda de origem (com CPF ou CNPJ e telefone).
                </Text>
                <Button mode="contained" buttonColor="#2E7D32" onPress={() => navigation.navigate('FarmRegistration')}>
                    Cadastrar fazenda
                </Button>
            </View>
        );
    }

    return (
        <ScrollView contentContainerStyle={styles.container} keyboardShouldPersistTaps="handled">
            {!editId && farms.length > 1 && (
                <>
                    <Text style={styles.label}>Fazenda de origem</Text>
                    <View style={styles.chips}>
                        {farms.map((f) => (
                            <Chip key={f._id} selected={farmId === f._id} onPress={() => setFarmId(f._id)}>{f.farmName}</Chip>
                        ))}
                    </View>
                </>
            )}

            <Text style={styles.label}>Categoria</Text>
            <View style={styles.chips}>
                {PRODUCE_TYPES.map((c) => (
                    <Chip key={c} selected={category === c} onPress={() => setCategory(c)} compact>{PRODUCT_TYPE_LABEL[c]}</Chip>
                ))}
            </View>

            <TextInput label="O que está vendendo *" placeholder="Soja em grão" value={name} onChangeText={setName} mode="outlined" style={styles.input} />
            <TextInput label="Descrição *" placeholder="Umidade 13%, armazenada em silo, retirada na fazenda" value={description} onChangeText={setDescription} multiline mode="outlined" style={styles.input} />

            <Text style={styles.label}>Unidade de venda</Text>
            <View style={styles.chips}>
                {PRODUCE_UNITS.map((u) => (
                    <Chip key={u} selected={unit === u} onPress={() => setUnit(u)} compact>{u}</Chip>
                ))}
            </View>

            <View style={styles.row}>
                <TextInput label={`Quantidade (${unit}) *`} value={quantity} onChangeText={setQuantity} keyboardType="decimal-pad" mode="outlined" style={[styles.input, styles.flex]} />
                <TextInput label={`Preço por ${unit} (R$) *`} value={price} onChangeText={setPrice} keyboardType="decimal-pad" mode="outlined" style={[styles.input, styles.flex]} />
            </View>

            <View style={styles.switchRow}>
                <View style={{ flex: 1 }}>
                    <Text>Aceitar proposta de preço</Text>
                    <HelperText type="info" padding="none">O comprador pode oferecer outro valor; você aceita ou recusa no pedido.</HelperText>
                </View>
                <Switch value={negotiable} onValueChange={setNegotiable} color="#2E7D32" />
            </View>

            <View style={styles.row}>
                <TextInput label="Pedido mínimo" value={minOrder} onChangeText={setMinOrder} keyboardType="decimal-pad" mode="outlined" style={[styles.input, styles.flex]} />
                <TextInput label="Safra" value={harvest} onChangeText={setHarvest} mode="outlined" style={[styles.input, styles.flex]} />
            </View>
            <ImagePickerField label="Foto da produção" value={image} onChange={(url) => setImage(url ?? '')} folder="products" />

            <Button mode="contained" buttonColor="#2E7D32" onPress={save} loading={saving} disabled={saving} style={styles.button}>
                {editId ? 'Salvar alterações' : 'Publicar anúncio'}
            </Button>
        </ScrollView>
    );
};

const styles = StyleSheet.create({
    container: { padding: 16, gap: 6, paddingBottom: 40 },
    center: { flex: 1, justifyContent: 'center', alignItems: 'center', padding: 24 },
    label: { fontWeight: 'bold', marginTop: 8 },
    chips: { flexDirection: 'row', flexWrap: 'wrap', gap: 6 },
    input: { backgroundColor: '#fff' },
    row: { flexDirection: 'row', gap: 8 },
    flex: { flex: 1 },
    switchRow: { flexDirection: 'row', alignItems: 'center', marginVertical: 6 },
    button: { marginTop: 12, paddingVertical: 4 },
});

export default SellProduction;
