import React, { useCallback, useState } from 'react';
import { View, FlatList, Text, ActivityIndicator, TouchableOpacity, RefreshControl } from 'react-native';
import { Button } from 'react-native-paper';
import { useFocusEffect, useNavigation } from '@react-navigation/native';
import { StackNavigationProp } from '@react-navigation/stack';
import { RootStackParamList } from '../../navigation/RootStackParamList';
import { DevicesService } from '../../services/IoT/deviceService';
import { TelemetryService } from '../../services/IoT/TelemetryService';
import { Device } from '../../models/Device';
import { Telemetry } from '../../models/Telemetry';

interface DeviceWithTelemetry extends Device {
    telemetry?: Telemetry;
}

export const DevicesTelemetryScreen = () => {
    const [devices, setDevices] = useState<DeviceWithTelemetry[]>([]);
    const [loading, setLoading] = useState(true);
    const navigation = useNavigation<StackNavigationProp<RootStackParamList>>();
    const formatValue = (value?: number | string, unit = '') =>
        typeof value === 'number' ? `${value}${unit}` : '--';


    const loadDevicesAndTelemetry = async () => {
        try {
            setLoading(true);
            const devicesData = await DevicesService.getAll();

            const devicesWithTelemetry = await Promise.all(
                devicesData.map(async (device) => {
                    try {
                        const telemetry = await TelemetryService.getLatestByDevice(
                            device.deviceId
                        );
                        return { ...device, telemetry };
                    } catch {
                        return { ...device };
                    }
                })
            );
            setDevices(devicesWithTelemetry);
        } catch (error) {
            console.error('Erro ao carregar devices:', error);
        } finally {
            setLoading(false);
        }
    };

    // Recarrega ao voltar para a tela (ex.: depois de cadastrar um dispositivo)
    useFocusEffect(useCallback(() => {
        loadDevicesAndTelemetry();
    }, []));

    if (loading && devices.length === 0) {
        return <ActivityIndicator size="large" />;
    }

    return (
        <FlatList
            data={devices}
            keyExtractor={(item) => item._id}
            refreshControl={<RefreshControl refreshing={loading} onRefresh={loadDevicesAndTelemetry} />}
            ListHeaderComponent={
                <Button icon="plus" mode="contained" buttonColor="#2E7D32" style={{ margin: 12 }}
                    onPress={() => navigation.navigate('DeviceRegistration')}>
                    Cadastrar dispositivo
                </Button>
            }
            ListEmptyComponent={
                <Text style={{ textAlign: 'center', color: '#666', margin: 24 }}>
                    Nenhum sensor cadastrado. Cadastre uma estação de clima ou sensor de solo para acompanhar a fazenda.
                </Text>
            }
            renderItem={({ item }) => (
                <TouchableOpacity
                    onPress={() => navigation.navigate('DeviceHistory', { deviceId: item.deviceId, name: item.name })}
                    style={{
                        padding: 16,
                        margin: 12,
                        borderRadius: 12,
                        backgroundColor: '#fff',
                        elevation: 2,
                    }}
                >
                    <Text style={{ fontSize: 18, fontWeight: 'bold' }}>
                        {item.name}
                    </Text>
                    <Text>ID: {item.deviceId}</Text>
                    <Text>Status: {item.status}</Text>

                    {item.telemetry ? (
                        <>
                            <Text>
                                🌡 Temp:{' '}
                                {formatValue(item.telemetry.payload?.temperatura, '°C')}
                            </Text>

                            <Text>
                                💧 Umidade:{' '}
                                {formatValue(item.telemetry.payload?.umidade, '%')}
                            </Text>

                            <Text>
                                🌬 Pressão:{' '}
                                {formatValue(item.telemetry.payload?.pressao, ' hPa')}
                            </Text>

                            <Text>
                                ☀️ Luz:{' '}
                                {formatValue(item.telemetry.payload?.luminosidade, ' lx')}
                            </Text>
                        </>
                    ) : (
                        <Text>Sem telemetria recente</Text>
                    )}
                    <Text style={{ color: '#2E7D32', marginTop: 6 }}>Ver histórico ›</Text>
                </TouchableOpacity>
            )}
        />
    );
};

export default DevicesTelemetryScreen;