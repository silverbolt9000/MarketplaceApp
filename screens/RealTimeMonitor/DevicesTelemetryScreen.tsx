import React, { useEffect, useState } from 'react';
import { View, FlatList, Text, ActivityIndicator } from 'react-native';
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

    useEffect(() => {
        loadDevicesAndTelemetry();
    }, []);

    if (loading) {
        return <ActivityIndicator size="large" />;
    }

    return (
        <FlatList
            data={devices}
            keyExtractor={(item) => item._id}
            renderItem={({ item }) => (
                <View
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

                </View>
            )}
        />
    );
};

export default DevicesTelemetryScreen;