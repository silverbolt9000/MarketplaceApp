import React, { useEffect, useState } from 'react';
import { Alert, ScrollView, Share, StyleSheet, View } from 'react-native';
import { Button, Card, Chip, Text, TextInput } from 'react-native-paper';
import { useNavigation } from '@react-navigation/native';
import { DevicesService } from '../../services/IoT/deviceService';
import { getFarms } from '../../services/middleware/mongodb-api-connections';
import { getErrorMessage } from '../../services/middleware/api';
import { API_URL } from '../../config/env';
import { Farm } from '../../models/Farm';

const TYPES: { value: string; label: string }[] = [
    { value: 'clima', label: 'Estação de clima' },
    { value: 'solo', label: 'Sensor de solo' },
    { value: 'irrigação', label: 'Irrigação' },
    { value: 'colheita', label: 'Colheita' },
];

/** Cadastro de sensor/dispositivo. Mostra a chave (apiKey) uma única vez, para configurar o equipamento. */
const DeviceRegistration: React.FC = () => {
    const navigation = useNavigation();
    const [farms, setFarms] = useState<Farm[]>([]);
    const [farmId, setFarmId] = useState('');
    const [deviceId, setDeviceId] = useState('');
    const [name, setName] = useState('');
    const [type, setType] = useState('clima');
    const [saving, setSaving] = useState(false);
    const [created, setCreated] = useState<{ deviceId: string; apiKey: string } | null>(null);

    useEffect(() => {
        getFarms().then((f) => { setFarms(f); if (f.length) setFarmId(f[0]._id); }).catch(() => undefined);
    }, []);

    const save = async () => {
        if (deviceId.trim().length < 2 || name.trim().length < 2) {
            return Alert.alert('Atenção', 'Informe o identificador (impresso no equipamento) e um nome.');
        }
        setSaving(true);
        try {
            const device = await DevicesService.create({
                deviceId: deviceId.trim(),
                name: name.trim(),
                type,
                ...(farmId ? { farmId } : {}),
            });
            setCreated({ deviceId: device.deviceId, apiKey: device.apiKey ?? '' });
        } catch (e) {
            Alert.alert('Erro', getErrorMessage(e));
        } finally {
            setSaving(false);
        }
        return undefined;
    };

    if (created) {
        const endpoint = `${API_URL}/devices/${created.deviceId}/telemetry`;
        const instructions = `Configuração do sensor ${created.deviceId}\n\nPOST ${endpoint}\nHeader: x-device-key: ${created.apiKey}\nCorpo (JSON): {"temperatura": 25.4, "umidade": 61}`;
        return (
            <ScrollView contentContainerStyle={styles.container}>
                <Card style={styles.card}>
                    <Card.Title title="Dispositivo cadastrado" subtitle={created.deviceId} />
                    <Card.Content>
                        <Text style={styles.warn}>Guarde a chave abaixo: ela é mostrada só agora.</Text>
                        <Text selectable style={styles.code}>{created.apiKey}</Text>
                        <Text style={styles.label}>Como o equipamento envia leituras</Text>
                        <Text selectable style={styles.code}>{instructions}</Text>
                    </Card.Content>
                    <Card.Actions>
                        <Button icon="share-variant" onPress={() => Share.share({ message: instructions })}>Enviar instruções</Button>
                        <Button mode="contained" buttonColor="#2E7D32" onPress={() => navigation.goBack()}>Concluir</Button>
                    </Card.Actions>
                </Card>
            </ScrollView>
        );
    }

    return (
        <ScrollView contentContainerStyle={styles.container} keyboardShouldPersistTaps="handled">
            <TextInput label="Identificador do equipamento *" placeholder="ex.: EST-001" autoCapitalize="characters" value={deviceId} onChangeText={setDeviceId} mode="outlined" style={styles.input} />
            <TextInput label="Nome *" placeholder="ex.: Estação sede" value={name} onChangeText={setName} mode="outlined" style={styles.input} />
            <Text style={styles.label}>Tipo</Text>
            <View style={styles.chips}>
                {TYPES.map((t) => <Chip key={t.value} selected={type === t.value} onPress={() => setType(t.value)}>{t.label}</Chip>)}
            </View>
            {farms.length > 0 && (
                <>
                    <Text style={styles.label}>Fazenda</Text>
                    <View style={styles.chips}>
                        {farms.map((f) => <Chip key={f._id} selected={farmId === f._id} onPress={() => setFarmId(f._id)}>{f.farmName}</Chip>)}
                    </View>
                </>
            )}
            <Button mode="contained" buttonColor="#2E7D32" onPress={save} loading={saving} disabled={saving} style={{ marginTop: 16 }}>
                Cadastrar
            </Button>
        </ScrollView>
    );
};

const styles = StyleSheet.create({
    container: { padding: 16, gap: 8 },
    card: { borderRadius: 12 },
    input: { backgroundColor: '#fff' },
    label: { fontWeight: 'bold', marginTop: 12, marginBottom: 4 },
    chips: { flexDirection: 'row', flexWrap: 'wrap', gap: 6 },
    warn: { color: '#C62828', marginBottom: 6 },
    code: { fontFamily: 'monospace', backgroundColor: '#F1F1F1', padding: 8, borderRadius: 6, fontSize: 12 },
});

export default DeviceRegistration;
