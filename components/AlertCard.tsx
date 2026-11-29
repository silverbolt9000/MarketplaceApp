import React from 'react';
import { View, Text, TouchableOpacity, Alert } from 'react-native';
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';
import { AlertModel } from '../models/Alert';

interface Props {
    alert: AlertModel;
    onResolve?: (id: string) => void;
}

const severityConfig = {
    info: {
        color: '#2e86de',
        label: 'Info',
        icon: 'information-outline',
    },
    warning: {
        color: '#f1c40f',
        label: 'Atenção',
        icon: 'alert-outline',
    },
    critical: {
        color: '#e74c3c',
        label: 'Crítico',
        icon: 'alert-octagon-outline',
    },
};

export default function AlertCard({ alert, onResolve }: Props) {
    const severity = severityConfig[alert.severity];

    const handleResolve = () => {
        if (!onResolve) return;
        Alert.alert(
            'Resolver alerta',
            'Tem certeza que deseja marcar este alerta como resolvido?',
            [
                { text: 'Cancelar', style: 'cancel' },
                { text: 'Resolver', onPress: () => onResolve(alert._id) },
            ]
        );
    };

    return (
        <View
            style={{
                backgroundColor: alert.resolved ? '#f5f5f5' : '#fff',
                padding: 16,
                marginVertical: 8,
                borderRadius: 12,
                borderLeftWidth: 6,
                borderLeftColor: severity.color,
                borderStyle: alert.resolved ? 'dashed' : 'solid',
                elevation: alert.resolved ? 0 : 2,
                opacity: alert.resolved ? 0.6 : 1,
            }}
        >
            {/* BADGE SEVERIDADE */}
            <View
                style={{
                    flexDirection: 'row',
                    alignSelf: 'flex-start',
                    alignItems: 'center',
                    backgroundColor: severity.color,
                    paddingHorizontal: 8,
                    paddingVertical: 4,
                    borderRadius: 8,
                    marginBottom: 8,
                }}
            >
                <MaterialCommunityIcons
                    name={severity.icon}
                    size={14}
                    color="#fff"
                />
                <Text style={{ color: '#fff', marginLeft: 4, fontSize: 12 }}>
                    {severity.label}
                </Text>
            </View>

            {/* TÍTULO */}
            <Text style={{ fontWeight: 'bold', fontSize: 16 }}>
                {alert.message}
            </Text>

            {/* STATUS RESOLVIDO */}
            {alert.resolved && (
                <Text
                    style={{
                        marginTop: 4,
                        fontSize: 12,
                        fontWeight: 'bold',
                        color: '#2ecc71',
                    }}
                >
                    ✔ Resolvido
                </Text>
            )}

            <Text style={{ marginTop: 4, color: '#555' }}>
                Dispositivo: {alert.deviceId}
            </Text>

            {alert.metric && (
                <Text style={{ color: '#555' }}>
                    {alert.metric}: {alert.value} (limite {alert.threshold})
                </Text>
            )}

            <Text style={{ marginTop: 4, fontSize: 12, color: '#888' }}>
                {new Date(alert.createdAt).toLocaleString()}
            </Text>

            {/* BOTÃO RESOLVER */}
            {onResolve && !alert.resolved && (
                <TouchableOpacity
                    onPress={handleResolve}
                    style={{
                        marginTop: 12,
                        alignSelf: 'flex-start',
                        backgroundColor: '#2ecc71',
                        paddingVertical: 6,
                        paddingHorizontal: 12,
                        borderRadius: 8,
                    }}
                >
                    <Text style={{ color: '#fff', fontWeight: 'bold' }}>
                        Resolver
                    </Text>
                </TouchableOpacity>
            )}
        </View>
    );
}
