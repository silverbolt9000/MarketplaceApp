import React, { useCallback, useState } from 'react';
import { Alert, FlatList, RefreshControl, ScrollView, StyleSheet, View } from 'react-native';
import { Button, Card, Chip, Text, TextInput } from 'react-native-paper';
import { useFocusEffect, useNavigation } from '@react-navigation/native';
import { StackNavigationProp } from '@react-navigation/stack';
import { RootStackParamList } from '../navigation/RootStackParamList';
import { LotService } from '../services/lotService';
import { getFarms } from '../services/middleware/mongodb-api-connections';
import { getErrorMessage } from '../services/middleware/api';
import { Lot, LOT_STATUS_LABEL } from '../models/Lot';
import { Farm } from '../models/Farm';

const currentHarvest = () => {
    const y = new Date().getFullYear();
    return `${y}/${String(y + 1).slice(2)}`;
};

/** Lotes rastreáveis do produtor + criação de lote novo. */
const LotList: React.FC = () => {
    const navigation = useNavigation<StackNavigationProp<RootStackParamList>>();
    const [lots, setLots] = useState<Lot[]>([]);
    const [farms, setFarms] = useState<Farm[]>([]);
    const [loading, setLoading] = useState(true);
    const [creating, setCreating] = useState(false);
    const [saving, setSaving] = useState(false);
    const [form, setForm] = useState({ farmId: '', crop: '', harvest: currentHarvest(), field: '', quantity: '', unit: 'saca 60kg' });
    const set = (k: keyof typeof form) => (v: string) => setForm((p) => ({ ...p, [k]: v }));

    const load = useCallback(async () => {
        setLoading(true);
        try {
            const [l, f] = await Promise.all([LotService.list(), getFarms()]);
            setLots(l);
            setFarms(f);
            setForm((p) => ({ ...p, farmId: p.farmId || f[0]?._id || '' }));
        } catch (e) {
            Alert.alert('Erro', getErrorMessage(e, 'Não foi possível carregar os lotes.'));
        } finally {
            setLoading(false);
        }
    }, []);

    useFocusEffect(useCallback(() => { load(); }, [load]));

    const create = async () => {
        if (!form.farmId) return Alert.alert('Atenção', 'Cadastre uma fazenda primeiro.');
        if (form.crop.trim().length < 2) return Alert.alert('Atenção', 'Informe a cultura/produto (ex.: Soja).');
        setSaving(true);
        try {
            const lot = await LotService.create({
                farmId: form.farmId,
                crop: form.crop.trim(),
                harvest: form.harvest.trim(),
                field: form.field.trim(),
                unit: form.unit.trim(),
                ...(form.quantity ? { quantity: Number(form.quantity.replace(',', '.')) } : {}),
            });
            setCreating(false);
            setForm((p) => ({ ...p, crop: '', field: '', quantity: '' }));
            navigation.navigate('LotDetail', { lotId: lot._id });
        } catch (e) {
            Alert.alert('Erro', getErrorMessage(e));
        } finally {
            setSaving(false);
        }
        return undefined;
    };

    if (creating) {
        return (
            <ScrollView contentContainerStyle={styles.container} keyboardShouldPersistTaps="handled">
                <Text variant="titleMedium">Novo lote rastreável</Text>
                {farms.length > 1 && (
                    <View style={styles.chips}>
                        {farms.map((f) => <Chip key={f._id} selected={form.farmId === f._id} onPress={() => set('farmId')(f._id)}>{f.farmName}</Chip>)}
                    </View>
                )}
                <TextInput label="Cultura / produto *" placeholder="Soja" value={form.crop} onChangeText={set('crop')} mode="outlined" style={styles.input} />
                <View style={styles.row}>
                    <TextInput label="Safra" value={form.harvest} onChangeText={set('harvest')} mode="outlined" style={[styles.input, styles.flex]} />
                    <TextInput label="Talhão" value={form.field} onChangeText={set('field')} mode="outlined" style={[styles.input, styles.flex]} />
                </View>
                <View style={styles.row}>
                    <TextInput label="Quantidade" value={form.quantity} onChangeText={set('quantity')} keyboardType="decimal-pad" mode="outlined" style={[styles.input, styles.flex]} />
                    <TextInput label="Unidade" value={form.unit} onChangeText={set('unit')} mode="outlined" style={[styles.input, styles.flex]} />
                </View>
                <Button mode="contained" buttonColor="#2E7D32" onPress={create} loading={saving} disabled={saving} style={{ marginTop: 12 }}>Criar lote</Button>
                <Button onPress={() => setCreating(false)} disabled={saving}>Cancelar</Button>
            </ScrollView>
        );
    }

    return (
        <View style={{ flex: 1 }}>
            <FlatList
                data={lots}
                keyExtractor={(l) => l._id}
                contentContainerStyle={styles.container}
                refreshControl={<RefreshControl refreshing={loading} onRefresh={load} />}
                ListHeaderComponent={
                    <Text style={styles.intro}>
                        Registre as etapas da sua produção (plantio, aplicações, colheita…) e gere um QR code
                        para o comprador ver a origem.
                    </Text>
                }
                ListEmptyComponent={!loading ? <Text style={styles.empty}>Nenhum lote ainda.</Text> : null}
                renderItem={({ item }) => {
                    const farm = typeof item.farmId === 'object' ? item.farmId : undefined;
                    return (
                        <Card style={styles.card} onPress={() => navigation.navigate('LotDetail', { lotId: item._id })}>
                            <Card.Title
                                title={`${item.crop}${item.harvest ? ` · ${item.harvest}` : ''}`}
                                subtitle={`${item.code} · ${farm?.farmName ?? ''}${item.field ? ` · ${item.field}` : ''}`}
                                right={() => <Chip compact style={{ marginRight: 12 }}>{LOT_STATUS_LABEL[item.status]}</Chip>}
                            />
                        </Card>
                    );
                }}
            />
            <Button icon="plus" mode="contained" buttonColor="#2E7D32" style={styles.newBtn} onPress={() => setCreating(true)}>
                Novo lote
            </Button>
        </View>
    );
};

const styles = StyleSheet.create({
    container: { padding: 16, gap: 6, paddingBottom: 90 },
    intro: { color: '#555', marginBottom: 8 },
    empty: { textAlign: 'center', color: '#666', marginTop: 24 },
    card: { borderRadius: 12, marginBottom: 8 },
    chips: { flexDirection: 'row', flexWrap: 'wrap', gap: 6 },
    input: { backgroundColor: '#fff' },
    row: { flexDirection: 'row', gap: 8 },
    flex: { flex: 1 },
    newBtn: { position: 'absolute', left: 16, right: 16, bottom: 20, paddingVertical: 4 },
});

export default LotList;
