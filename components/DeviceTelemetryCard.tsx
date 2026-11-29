import React from 'react';
import { View, Text } from 'react-native';
import { Device } from '../models/Device';
import { Telemetry } from '../models/Telemetry';

interface Props {
    device: Device;
    telemetry?: Telemetry;
}

export default function DeviceTelemetryCard({ device, telemetry }: Props) {
    const temp = telemetry?.payload?.temperatura ?? telemetry?.payload?.temperature;
    const hum = telemetry?.payload?.umidade ?? telemetry?.payload?.humidity;

    return (
        <View style={{ backgroundColor: '#fff', borderRadius: 12, padding: 16, marginBottom: 12, elevation: 2 }}>
            <Text style={{ fontSize: 16, fontWeight: 'bold' }}>{device.name}</Text>
            <Text style={{ color: '#666', marginBottom: 8 }}>
                {device.type.toUpperCase()} • {device.status}
            </Text>

            {telemetry ? (
                <>
                    {temp !== undefined && <Text>🌡 {temp} °C</Text>}
                    {hum !== undefined && <Text>💧 {hum} %</Text>}
                    <Text>🕒 {new Date(telemetry.timestamp).toLocaleString('pt-BR')}</Text>
                </>
            ) : (
                <Text style={{ color: '#999' }}>Sem dados de telemetria</Text>
            )}
        </View>
    );
}
