import React, { useState } from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';

type Tab = 'active' | 'resolved';

interface Props {
    activeCount: number;
    onChange: (tab: Tab) => void;
}

export function AlertTabs({ activeCount, onChange }: Props) {
    const [tab, setTab] = useState<Tab>('active');

    const select = (value: Tab) => {
        setTab(value);
        onChange(value);
    };

    return (
        <View style={styles.container}>
            <TouchableOpacity
                style={[styles.tab, tab === 'active' && styles.active]}
                onPress={() => select('active')}
            >
                <Text style={styles.text}>
                    Ativos {activeCount > 0 && `(${activeCount})`}
                </Text>
            </TouchableOpacity>

            <TouchableOpacity
                style={[styles.tab, tab === 'resolved' && styles.active]}
                onPress={() => select('resolved')}
            >
                <Text style={styles.text}>Histórico</Text>
            </TouchableOpacity>
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        flexDirection: 'row',
        marginBottom: 12,
    },
    tab: {
        flex: 1,
        paddingVertical: 10,
        alignItems: 'center',
        borderBottomWidth: 2,
        borderBottomColor: 'transparent',
    },
    active: {
        borderBottomColor: '#68d32f',
    },
    text: {
        fontWeight: '600',
    },
});
