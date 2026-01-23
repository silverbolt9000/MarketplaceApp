import React from 'react';
import { View, Text } from 'react-native';
import Ionicons from 'react-native-vector-icons/Ionicons';
import { useAlerts } from '../hooks/useAlerts';

export function AlertsBadge() {
    const { alertCount } = useAlerts();

    if (alertCount === 0) return null;

    return (
        <View style={{
            backgroundColor: 'red',
            borderRadius: 12,
            paddingHorizontal: 6,
            flexDirection: 'row',
            alignItems: 'center',
            gap: 4
        }}>
            <Ionicons name="alert-circle-outline" size={18} color="#fff" />
            <Text style={{ color: '#fff', fontWeight: 'bold' }}>
                {alertCount}
            </Text>
        </View>
    );
}
