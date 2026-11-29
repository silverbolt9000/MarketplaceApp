import React, { useCallback, useEffect, useState } from 'react';
import { ActivityIndicator, Dimensions, ScrollView, StyleSheet, View } from 'react-native';
import { SegmentedButtons, Text } from 'react-native-paper';
import { LineChart } from 'react-native-chart-kit';
import { RouteProp, useRoute } from '@react-navigation/native';
import { RootStackParamList } from '../../navigation/RootStackParamList';
import { getTelemetryHistory } from '../../services/IoT/TelemetryService';
import { getErrorMessage } from '../../services/middleware/api';
import { Telemetry } from '../../models/Telemetry';

type Range = '24h' | '7d' | '30d';
const RANGE_MS: Record<Range, number> = { '24h': 24 * 3600e3, '7d': 7 * 24 * 3600e3, '30d': 30 * 24 * 3600e3 };

const width = Dimensions.get('window').width - 32;

// Reduz a série para no máximo N pontos (média por bloco) para o gráfico ficar legível
const downsample = (values: number[], max = 24) => {
    if (values.length <= max) return values;
    const size = Math.ceil(values.length / max);
    const out: number[] = [];
    for (let i = 0; i < values.length; i += size) {
        const chunk = values.slice(i, i + size);
        out.push(chunk.reduce((a, b) => a + b, 0) / chunk.length);
    }
    return out;
};

const metric = (t: Telemetry, keys: string[]) => {
    for (const k of keys) {
        const v = t.payload?.[k];
        if (typeof v === 'number') return v;
    }
    return undefined;
};

const chartConfig = (color: string) => ({
    backgroundGradientFrom: '#fff',
    backgroundGradientTo: '#fff',
    decimalPlaces: 1,
    color: () => color,
    labelColor: () => '#666',
    propsForDots: { r: '2' },
});

/** Histórico de leituras de um dispositivo (temperatura e umidade). */
const DeviceHistory: React.FC = () => {
    const { deviceId, name } = useRoute<RouteProp<RootStackParamList, 'DeviceHistory'>>().params;
    const [range, setRange] = useState<Range>('7d');
    const [readings, setReadings] = useState<Telemetry[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');

    const load = useCallback(async () => {
        setLoading(true);
        setError('');
        try {
            setReadings(await getTelemetryHistory(deviceId, new Date(Date.now() - RANGE_MS[range]), new Date()));
        } catch (e) {
            setError(getErrorMessage(e, 'Não foi possível carregar o histórico.'));
        } finally {
            setLoading(false);
        }
    }, [deviceId, range]);

    useEffect(() => { load(); }, [load]);

    const series = (keys: string[]) => readings.map((r) => metric(r, keys)).filter((v): v is number => v !== undefined);
    const temps = series(['temperatura', 'temperature']);
    const hums = series(['umidade', 'humidity']);

    const stats = (v: number[]) => (v.length ? {
        min: Math.min(...v).toFixed(1), max: Math.max(...v).toFixed(1), avg: (v.reduce((a, b) => a + b, 0) / v.length).toFixed(1),
    } : null);

    const renderChart = (title: string, values: number[], unit: string, color: string) => {
        const s = stats(values);
        return (
            <View style={styles.block}>
                <Text variant="titleMedium">{title}</Text>
                {s ? (
                    <>
                        <Text style={styles.muted}>mín {s.min}{unit} · média {s.avg}{unit} · máx {s.max}{unit}</Text>
                        <LineChart
                            data={{ labels: [], datasets: [{ data: downsample(values) }] }}
                            width={width}
                            height={180}
                            chartConfig={chartConfig(color)}
                            bezier
                            withInnerLines={false}
                            yAxisSuffix={unit}
                            style={{ marginTop: 8, borderRadius: 8 }}
                        />
                    </>
                ) : <Text style={styles.muted}>Sem leituras no período.</Text>}
            </View>
        );
    };

    return (
        <ScrollView contentContainerStyle={styles.container}>
            <Text variant="titleLarge">{name ?? deviceId}</Text>
            <SegmentedButtons
                value={range}
                onValueChange={(v) => setRange(v as Range)}
                buttons={[{ value: '24h', label: '24 h' }, { value: '7d', label: '7 dias' }, { value: '30d', label: '30 dias' }]}
                style={{ marginVertical: 12 }}
            />
            {loading ? <ActivityIndicator size="large" /> : error ? <Text style={{ color: '#C62828' }}>{error}</Text> : (
                <>
                    <Text style={styles.muted}>{readings.length} leituras</Text>
                    {renderChart('Temperatura', temps, '°', '#E65100')}
                    {renderChart('Umidade', hums, '%', '#1565C0')}
                </>
            )}
        </ScrollView>
    );
};

const styles = StyleSheet.create({
    container: { padding: 16, paddingBottom: 40 },
    block: { marginTop: 16 },
    muted: { color: '#666' },
});

export default DeviceHistory;
