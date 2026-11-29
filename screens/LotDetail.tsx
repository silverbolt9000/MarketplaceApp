import React, { useCallback, useEffect, useState } from 'react';
import { ActivityIndicator, Alert, Image, Linking, ScrollView, Share, StyleSheet, View } from 'react-native';
import { Button, Card, Chip, Divider, Text, TextInput } from 'react-native-paper';
import { RouteProp, useRoute } from '@react-navigation/native';
import { RootStackParamList } from '../navigation/RootStackParamList';
import { LotService, lotPublicUrl, lotQrUrl } from '../services/lotService';
import { getMyProducts } from '../services/middleware/mongodb-api-connections';
import { getErrorMessage } from '../services/middleware/api';
import { Lot, LOT_STATUS_LABEL, LotStatus, STEP_LABEL, StepType } from '../models/Lot';
import { Product } from '../models/Product';
import ImagePickerField from '../components/ImagePickerField';
import { resolveImageUrl } from '../utils/imageUrl';

const STEP_TYPES = Object.keys(STEP_LABEL) as StepType[];

const LotDetail: React.FC = () => {
    const { lotId } = useRoute<RouteProp<RootStackParamList, 'LotDetail'>>().params;
    const [lot, setLot] = useState<Lot | null>(null);
    const [loading, setLoading] = useState(true);
    const [listings, setListings] = useState<Product[]>([]);
    const [showStepForm, setShowStepForm] = useState(false);
    const [saving, setSaving] = useState(false);
    const [step, setStep] = useState<{ type: StepType; stage: string; description: string; input: string; location: string; image?: string }>(
        { type: 'planting', stage: '', description: '', input: '', location: '' });

    const load = useCallback(async () => {
        try {
            setLot(await LotService.get(lotId));
        } catch (e) {
            Alert.alert('Erro', getErrorMessage(e, 'Não foi possível carregar o lote.'));
        } finally {
            setLoading(false);
        }
    }, [lotId]);

    useEffect(() => {
        load();
        getMyProducts('produce').then(setListings).catch(() => undefined);
    }, [load]);

    if (loading) return <ActivityIndicator size="large" style={{ marginTop: 40 }} />;
    if (!lot) return <Text style={{ padding: 24 }}>Lote não encontrado.</Text>;

    const farm = typeof lot.farmId === 'object' ? lot.farmId : undefined;
    const linkedId = lot.productId && typeof lot.productId === 'object' ? lot.productId._id : (lot.productId as string | undefined);

    const update = async (changes: Record<string, any>) => {
        try {
            await LotService.update(lot._id, changes);
            await load();
        } catch (e) {
            Alert.alert('Erro', getErrorMessage(e));
        }
    };

    const saveStep = async () => {
        if (step.stage.trim().length < 2) return Alert.alert('Atenção', 'Dê um título para a etapa (ex.: Plantio talhão 3).');
        setSaving(true);
        try {
            await LotService.addStep(lot._id, {
                type: step.type,
                stage: step.stage.trim(),
                description: step.description.trim() || undefined,
                location: step.location.trim() || undefined,
                inputs: step.input.trim() ? [{ name: step.input.trim() }] : [],
                images: step.image ? [step.image] : [],
            });
            setStep({ type: step.type, stage: '', description: '', input: '', location: '' });
            setShowStepForm(false);
            await load();
        } catch (e) {
            Alert.alert('Erro', getErrorMessage(e));
        } finally {
            setSaving(false);
        }
        return undefined;
    };

    const share = () => Share.share({
        message: `Rastreabilidade de ${lot.crop}${lot.harvest ? ` (safra ${lot.harvest})` : ''}: ${lotPublicUrl(lot.code)}`,
    });

    return (
        <ScrollView contentContainerStyle={styles.container} keyboardShouldPersistTaps="handled">
            <Card style={styles.card}>
                <Card.Title
                    title={`${lot.crop}${lot.harvest ? ` · safra ${lot.harvest}` : ''}`}
                    subtitle={`${farm?.farmName ?? ''}${lot.field ? ` · ${lot.field}` : ''}${lot.quantity ? ` · ${lot.quantity} ${lot.unit ?? ''}` : ''}`}
                />
                <Card.Content>
                    <View style={styles.qrRow}>
                        <Image source={{ uri: lotQrUrl(lot.code) }} style={styles.qr} />
                        <View style={{ flex: 1 }}>
                            <Text variant="titleMedium">{lot.code}</Text>
                            <Text style={{ color: lot.integrity ? '#2E7D32' : '#C62828', marginTop: 4 }}>
                                {lot.integrity ? '✔ Registros íntegros' : '⚠ Sequência de registros não confere'}
                            </Text>
                            <Text style={styles.muted}>Imprima o QR na embalagem ou envie o link ao comprador.</Text>
                        </View>
                    </View>
                    <Text style={styles.label}>Situação</Text>
                    <View style={styles.chips}>
                        {(Object.keys(LOT_STATUS_LABEL) as LotStatus[]).map((s) => (
                            <Chip key={s} compact selected={lot.status === s} onPress={() => update({ status: s })}>{LOT_STATUS_LABEL[s]}</Chip>
                        ))}
                    </View>
                    {listings.length > 0 && (
                        <>
                            <Text style={styles.label}>Anúncio ligado a este lote</Text>
                            <View style={styles.chips}>
                                {listings.map((p) => (
                                    <Chip key={p._id} compact selected={linkedId === p._id}
                                        onPress={() => update({ productId: linkedId === p._id ? null : p._id })}>
                                        {p.productName}
                                    </Chip>
                                ))}
                            </View>
                        </>
                    )}
                </Card.Content>
                <Card.Actions>
                    <Button icon="open-in-new" onPress={() => Linking.openURL(lotPublicUrl(lot.code))}>Ver página</Button>
                    <Button icon="share-variant" onPress={share}>Compartilhar</Button>
                </Card.Actions>
            </Card>

            <Card style={styles.card}>
                <Card.Title title="Etapas" />
                <Card.Content>
                    {(lot.steps ?? []).length === 0 && <Text style={styles.muted}>Nenhuma etapa registrada.</Text>}
                    {(lot.steps ?? []).map((s, i, arr) => (
                        <View key={s._id} style={styles.step}>
                            <View style={styles.dotCol}>
                                <View style={styles.dot} />
                                {i < arr.length - 1 && <View style={styles.line} />}
                            </View>
                            <View style={{ flex: 1, paddingBottom: 14 }}>
                                <Text style={styles.muted}>{new Date(s.timestamp).toLocaleDateString('pt-BR')} · {STEP_LABEL[s.type] ?? 'Etapa'}</Text>
                                <Text variant="titleSmall">{s.stage}</Text>
                                {!!s.description && <Text>{s.description}</Text>}
                                {!!s.inputs?.length && <Text style={styles.muted}>Insumos: {s.inputs.map((x) => x.name).join(', ')}</Text>}
                                {(s.images ?? []).map((u) => <Image key={u} source={{ uri: resolveImageUrl(u) }} style={styles.stepImg} />)}
                            </View>
                        </View>
                    ))}

                    <Divider style={{ marginVertical: 8 }} />
                    {!showStepForm ? (
                        <Button icon="plus" mode="contained" buttonColor="#2E7D32" onPress={() => setShowStepForm(true)}>Registrar etapa</Button>
                    ) : (
                        <View>
                            <View style={styles.chips}>
                                {STEP_TYPES.map((t) => (
                                    <Chip key={t} compact selected={step.type === t} onPress={() => setStep((p) => ({ ...p, type: t }))}>{STEP_LABEL[t]}</Chip>
                                ))}
                            </View>
                            <TextInput label="Título *" value={step.stage} onChangeText={(v) => setStep((p) => ({ ...p, stage: v }))} mode="outlined" style={styles.input} />
                            <TextInput label="Detalhes" value={step.description} multiline onChangeText={(v) => setStep((p) => ({ ...p, description: v }))} mode="outlined" style={styles.input} />
                            <TextInput label="Insumo usado (ex.: Fungicida X 0,5 L/ha)" value={step.input} onChangeText={(v) => setStep((p) => ({ ...p, input: v }))} mode="outlined" style={styles.input} />
                            <TextInput label="Local" value={step.location} onChangeText={(v) => setStep((p) => ({ ...p, location: v }))} mode="outlined" style={styles.input} />
                            <ImagePickerField label="Foto (opcional)" value={step.image} onChange={(url) => setStep((p) => ({ ...p, image: url }))} folder="traceability" />
                            <Text style={styles.muted}>Depois de registrada, a etapa não pode ser alterada (garante a confiança do registro).</Text>
                            <Button mode="contained" buttonColor="#2E7D32" onPress={saveStep} loading={saving} disabled={saving} style={{ marginTop: 8 }}>Salvar etapa</Button>
                            <Button onPress={() => setShowStepForm(false)} disabled={saving}>Cancelar</Button>
                        </View>
                    )}
                </Card.Content>
            </Card>
        </ScrollView>
    );
};

const styles = StyleSheet.create({
    container: { padding: 16, gap: 12, paddingBottom: 40 },
    card: { borderRadius: 12 },
    qrRow: { flexDirection: 'row', gap: 12, alignItems: 'center' },
    qr: { width: 120, height: 120, backgroundColor: '#fff' },
    label: { fontWeight: 'bold', marginTop: 12, marginBottom: 4 },
    chips: { flexDirection: 'row', flexWrap: 'wrap', gap: 6, marginBottom: 6 },
    muted: { color: '#666', fontSize: 13 },
    input: { backgroundColor: '#fff', marginTop: 6 },
    step: { flexDirection: 'row', gap: 10 },
    dotCol: { alignItems: 'center', width: 14 },
    dot: { width: 12, height: 12, borderRadius: 6, backgroundColor: '#2E7D32', marginTop: 4 },
    line: { flex: 1, width: 2, backgroundColor: '#A5D6A7' },
    stepImg: { width: '100%', height: 140, borderRadius: 8, marginTop: 6 },
});

export default LotDetail;
