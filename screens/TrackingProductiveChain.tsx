import React, { useCallback, useEffect, useState } from 'react';
import { ActivityIndicator, Alert, FlatList, StyleSheet, View } from 'react-native';
import { Button, Card, Text, TextInput } from 'react-native-paper';
import { RouteProp, useRoute } from '@react-navigation/native';
import { RootStackParamList } from '../navigation/RootStackParamList';
import { addTraceStep, getTraceByProductId } from '../services/middleware/mongodb-api-connections';
import { getErrorMessage } from '../services/middleware/api';
import { TraceStep } from '../models/TraceStep';

/** Linha do tempo de rastreabilidade de um produto + registro de nova etapa. */
const TrackingProductiveChain: React.FC = () => {
    const { productId } = useRoute<RouteProp<RootStackParamList, 'TrackingProductiveChain'>>().params;
    const [steps, setSteps] = useState<TraceStep[]>([]);
    const [loading, setLoading] = useState(true);
    const [stage, setStage] = useState('');
    const [location, setLocation] = useState('');
    const [saving, setSaving] = useState(false);

    const load = useCallback(async () => {
        setLoading(true);
        try {
            setSteps(await getTraceByProductId(productId));
        } catch (e) {
            Alert.alert('Erro', getErrorMessage(e, 'Não foi possível carregar o rastreio.'));
        } finally {
            setLoading(false);
        }
    }, [productId]);

    useEffect(() => { load(); }, [load]);

    const save = async () => {
        if (!stage.trim()) {
            Alert.alert('Atenção', 'Descreva a etapa (ex.: Plantio, Colheita, Armazenagem).');
            return;
        }
        setSaving(true);
        try {
            await addTraceStep({ productId, stage: stage.trim(), location: location.trim() });
            setStage('');
            setLocation('');
            await load();
        } catch (e) {
            Alert.alert('Erro', getErrorMessage(e, 'Não foi possível registrar a etapa.'));
        } finally {
            setSaving(false);
        }
    };

    return (
        <FlatList
            data={steps}
            keyExtractor={(s, i) => s._id ?? String(i)}
            contentContainerStyle={styles.container}
            ListHeaderComponent={
                <Card style={styles.card}>
                    <Card.Title title="Registrar etapa" />
                    <Card.Content>
                        <TextInput label="Etapa *" value={stage} onChangeText={setStage} mode="outlined" style={styles.input} />
                        <TextInput label="Local" value={location} onChangeText={setLocation} mode="outlined" style={styles.input} />
                        <Button mode="contained" buttonColor="#2E7D32" onPress={save} loading={saving} disabled={saving} style={{ marginTop: 8 }}>
                            Adicionar
                        </Button>
                    </Card.Content>
                </Card>
            }
            ListEmptyComponent={loading ? <ActivityIndicator style={{ marginTop: 24 }} /> : (
                <Text style={styles.empty}>Nenhuma etapa registrada para este produto.</Text>
            )}
            renderItem={({ item, index }) => (
                <View style={styles.step}>
                    <View style={styles.dotCol}>
                        <View style={styles.dot} />
                        {index < steps.length - 1 && <View style={styles.line} />}
                    </View>
                    <View style={{ flex: 1, paddingBottom: 16 }}>
                        <Text variant="titleSmall">{item.stage}</Text>
                        <Text style={styles.muted}>
                            {item.timestamp ? new Date(item.timestamp).toLocaleString('pt-BR') : ''}
                            {item.location ? ` · ${item.location}` : ''}
                        </Text>
                        {!!item.responsible && <Text style={styles.muted}>Responsável: {item.responsible}</Text>}
                    </View>
                </View>
            )}
        />
    );
};

const styles = StyleSheet.create({
    container: { padding: 16 },
    card: { borderRadius: 12, marginBottom: 16 },
    input: { backgroundColor: '#fff', marginBottom: 6 },
    empty: { textAlign: 'center', color: '#666', marginTop: 24 },
    step: { flexDirection: 'row', gap: 12 },
    dotCol: { alignItems: 'center', width: 16 },
    dot: { width: 12, height: 12, borderRadius: 6, backgroundColor: '#2E7D32', marginTop: 4 },
    line: { flex: 1, width: 2, backgroundColor: '#A5D6A7' },
    muted: { color: '#666' },
});

export default TrackingProductiveChain;
