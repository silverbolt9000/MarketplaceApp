import React from 'react';
import { View, Text } from 'react-native';
import { Device } from '../services/IoT/deviceService';
import { Telemetry } from '../services/IoT/telemetryService';

interface Props {
    device: Device;
    telemetry?: Telemetry;
}

export default function DeviceTelemetryCard({ device, telemetry }: Props) {
    return (
        <View
            style={{
                backgroundColor: '#fff',
                borderRadius: 12,
                padding: 16,
                marginBottom: 12,
                elevation: 2,
            }}
        >
            <Text style={{ fontSize: 16, fontWeight: 'bold' }}>
                {device.name}
            </Text>

            <Text style={{ color: '#666', marginBottom: 8 }}>
                {device.type.toUpperCase()} • {device.status}
            </Text>

            {telemetry ? (
                <>
                    <Text>🌡 {telemetry.temperatura} °C</Text>
                    <Text>💧 {telemetry.umidade} %</Text>
                    <Text>🕒 {new Date(telemetry.timestamp).toLocaleString()}</Text>
                </>
            ) : (
                <Text style={{ color: '#999' }}>
                    Sem dados de telemetria
                </Text>
            )}
        </View>
    );
}
