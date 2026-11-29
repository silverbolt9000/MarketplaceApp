import React, { useCallback, useEffect, useState } from 'react';
import { ActivityIndicator, Alert, ScrollView, StyleSheet, View } from 'react-native';
import { Button, Card, Chip, HelperText, Text, TextInput } from 'react-native-paper';
import { createFarm, getFarms, updateFarm } from '../services/middleware/mongodb-api-connections';
import { getErrorMessage } from '../services/middleware/api';
import { Farm, FarmInput } from '../models/Farm';

/**
 * Minhas fazendas: lista as fazendas do usuário e permite cadastrar/editar.
 * (O logout fica na tela "Minha conta".)
 */

type FormState = {
    farmName: string;
    document: string;
    ownerName: string;
    phone: string;
    street: string;
    number: string;
    city: string;
    state: string;
    cep: string;
    totalArea: string;
    mainCrops: string;
};

const EMPTY: FormState = {
    farmName: '', document: '', ownerName: '', phone: '', street: '', number: '',
    city: '', state: '', cep: '', totalArea: '', mainCrops: '',
};

const toForm = (farm: Farm): FormState => ({
    farmName: farm.farmName ?? '',
    document: farm.cnpj || farm.cpf || '',
    ownerName: farm.ownerName ?? '',
    phone: farm.phone ?? '',
    street: farm.address?.street ?? '',
    number: farm.address?.number ?? '',
    city: farm.address?.city ?? '',
    state: farm.address?.state ?? '',
    cep: farm.address?.cep ?? '',
    totalArea: farm.totalArea !== undefined ? String(farm.totalArea) : '',
    mainCrops: (farm.mainCrops ?? []).join(', '),
});

const toInput = (f: FormState): FarmInput => {
    const digits = f.document.replace(/\D/g, '');
    return {
        farmName: f.farmName.trim(),
        cnpj: digits.length === 14 ? digits : '',
        cpf: digits.length === 11 ? digits : '',
        ownerName: f.ownerName.trim(),
        phone: f.phone.trim(),
        address: { street: f.street, number: f.number, city: f.city, state: f.state.toUpperCase(), cep: f.cep },
        ...(f.totalArea ? { totalArea: Number(f.totalArea.replace(',', '.')) } : {}),
        mainCrops: f.mainCrops.split(',').map((c) => c.trim()).filter(Boolean),
    };
};

const FarmRegistration: React.FC = () => {
    const [farms, setFarms] = useState<Farm[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [editing, setEditing] = useState<Farm | 'new' | null>(null);
    const [form, setForm] = useState<FormState>(EMPTY);
    const [saving, setSaving] = useState(false);

    const load = useCallback(async () => {
        setLoading(true);
        setError('');
        try {
            const data = await getFarms();
            setFarms(data);
            if (data.length === 0) {
                setEditing('new');
                setForm(EMPTY);
            }
        } catch (e) {
            setError(getErrorMessage(e, 'Não foi possível carregar suas fazendas.'));
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        load();
    }, [load]);

    const set = (key: keyof FormState) => (value: string) => setForm((prev) => ({ ...prev, [key]: value }));

    const docDigits = form.document.replace(/\D/g, '');
    const docInvalid = docDigits.length > 0 && docDigits.length !== 11 && docDigits.length !== 14;

    const save = async () => {
        if (form.farmName.trim().length < 2) {
            Alert.alert('Atenção', 'Informe o nome da fazenda.');
            return;
        }
        if (docInvalid) {
            Alert.alert('Atenção', 'CPF deve ter 11 dígitos e CNPJ 14 dígitos.');
            return;
        }
        setSaving(true);
        try {
            if (editing && editing !== 'new') {
                await updateFarm(editing._id, toInput(form));
            } else {
                await createFarm(toInput(form));
            }
            setEditing(null);
            await load();
        } catch (e) {
            Alert.alert('Erro', getErrorMessage(e, 'Não foi possível salvar a fazenda.'));
        } finally {
            setSaving(false);
        }
    };

    if (loading) return <ActivityIndicator size="large" style={{ marginTop: 40 }} />;

    if (error) {
        return (
            <View style={styles.center}>
                <Text style={styles.error}>{error}</Text>
                <Button mode="outlined" onPress={load}>Tentar novamente</Button>
            </View>
        );
    }

    if (editing) {
        return (
            <ScrollView contentContainerStyle={styles.container} keyboardShouldPersistTaps="handled">
                <Text variant="titleMedium" style={styles.title}>
                    {editing === 'new' ? 'Cadastrar fazenda' : 'Editar fazenda'}
                </Text>
                <TextInput label="Nome da fazenda *" value={form.farmName} onChangeText={set('farmName')} mode="outlined" style={styles.input} />
                <TextInput label="CPF ou CNPJ" value={form.document} onChangeText={set('document')} keyboardType="numeric" mode="outlined" style={styles.input} />
                <HelperText type="error" visible={docInvalid}>CPF tem 11 dígitos e CNPJ 14.</HelperText>
                <TextInput label="Responsável" value={form.ownerName} onChangeText={set('ownerName')} mode="outlined" style={styles.input} />
                <TextInput label="Telefone" value={form.phone} onChangeText={set('phone')} keyboardType="phone-pad" mode="outlined" style={styles.input} />
                <TextInput label="Estrada / rua / linha" value={form.street} onChangeText={set('street')} mode="outlined" style={styles.input} />
                <View style={styles.row}>
                    <TextInput label="Número" value={form.number} onChangeText={set('number')} mode="outlined" style={[styles.input, styles.flex1]} />
                    <TextInput label="CEP" value={form.cep} onChangeText={set('cep')} keyboardType="numeric" mode="outlined" style={[styles.input, styles.flex1]} />
                </View>
                <View style={styles.row}>
                    <TextInput label="Cidade" value={form.city} onChangeText={set('city')} mode="outlined" style={[styles.input, styles.flex3]} />
                    <TextInput label="UF" value={form.state} onChangeText={set('state')} autoCapitalize="characters" maxLength={2} mode="outlined" style={[styles.input, styles.flex1]} />
                </View>
                <TextInput label="Área total (ha)" value={form.totalArea} onChangeText={set('totalArea')} keyboardType="decimal-pad" mode="outlined" style={styles.input} />
                <TextInput label="Culturas principais (separadas por vírgula)" value={form.mainCrops} onChangeText={set('mainCrops')} placeholder="soja, milho, trigo" mode="outlined" style={styles.input} />

                <Button mode="contained" onPress={save} loading={saving} disabled={saving} style={styles.button} buttonColor="#2E7D32">
                    Salvar
                </Button>
                {farms.length > 0 && (
                    <Button mode="text" onPress={() => setEditing(null)} disabled={saving}>Cancelar</Button>
                )}
            </ScrollView>
        );
    }

    return (
        <ScrollView contentContainerStyle={styles.container}>
            {farms.map((farm) => (
                <Card key={farm._id} style={styles.card}>
                    <Card.Title
                        title={farm.farmName}
                        subtitle={[farm.address?.city, farm.address?.state].filter(Boolean).join(' / ') || 'Endereço não informado'}
                    />
                    <Card.Content>
                        {!!farm.ownerName && <Text>Responsável: {farm.ownerName}</Text>}
                        {!!farm.phone && <Text>Telefone: {farm.phone}</Text>}
                        {farm.totalArea !== undefined && <Text>Área: {farm.totalArea} ha</Text>}
                        <View style={styles.chips}>
                            {(farm.mainCrops ?? []).map((c) => <Chip key={c} compact>{c}</Chip>)}
                        </View>
                    </Card.Content>
                    <Card.Actions>
                        <Button icon="pencil" onPress={() => { setForm(toForm(farm)); setEditing(farm); }}>Editar</Button>
                    </Card.Actions>
                </Card>
            ))}
            <Button icon="plus" mode="contained" buttonColor="#2E7D32" onPress={() => { setForm(EMPTY); setEditing('new'); }}>
                Adicionar fazenda
            </Button>
        </ScrollView>
    );
};

const styles = StyleSheet.create({
    container: { padding: 16, gap: 8 },
    center: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: 24, gap: 12 },
    error: { color: '#C62828', textAlign: 'center' },
    title: { marginBottom: 8 },
    input: { backgroundColor: '#fff' },
    row: { flexDirection: 'row', gap: 8 },
    flex1: { flex: 1 },
    flex3: { flex: 3 },
    button: { marginTop: 12, paddingVertical: 4 },
    card: { borderRadius: 12, marginBottom: 8 },
    chips: { flexDirection: 'row', flexWrap: 'wrap', gap: 6, marginTop: 8 },
});

export default FarmRegistration;
