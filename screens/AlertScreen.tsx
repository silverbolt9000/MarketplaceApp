import React, { useEffect, useState } from 'react';
import {
    FlatList,
    Text,
    ActivityIndicator,
    RefreshControl,
    View,
} from 'react-native';

import AlertCard from '../components/AlertCard';
import { AlertTabs } from '../components/AlertTabs';
import { useAlerts } from '../hooks/useAlerts';
import { AlertService } from '../services/IoT/AlertService';
import { AlertModel } from '../models/alert';

export const AlertsScreen = () => {
    const { alerts, alertCount, loading, reload, resolve } = useAlerts();

    const [tab, setTab] = useState<'active' | 'resolved'>('active');
    const [resolvedAlerts, setResolvedAlerts] = useState<AlertModel[]>([]);
    const [loadingResolved, setLoadingResolved] = useState(false);

    useEffect(() => {
        if (tab === 'resolved') {
            setLoadingResolved(true);
            AlertService.getResolved()
                .then(setResolvedAlerts)
                .finally(() => setLoadingResolved(false));
        }
    }, [tab]);

    const data = tab === 'active' ? alerts : resolvedAlerts;
    const isLoading = tab === 'active' ? loading : loadingResolved;

    if (isLoading) {
        return <ActivityIndicator size="large" />;
    }

    return (
        <View style={{ flex: 1 }}>
            <FlatList
                data={data}
                keyExtractor={(item) => item._id}
                refreshControl={
                    tab === 'active' ? (
                        <RefreshControl refreshing={loading} onRefresh={reload} />
                    ) : undefined
                }
                ListHeaderComponent={
                    <AlertTabs
                        activeCount={alertCount}
                        onChange={setTab}
                    />
                }
                ListEmptyComponent={
                    <Text style={{ textAlign: 'center', marginTop: 40 }}>
                        {tab === 'active'
                            ? 'Nenhum alerta ativo 🚜'
                            : 'Nenhum alerta resolvido'}
                    </Text>
                }
                renderItem={({ item }) => (
                    <AlertCard
                        alert={item}
                        onResolve={tab === 'active' ? resolve : undefined}
                    />
                )}
                contentContainerStyle={{ padding: 16 }}
            />
        </View>
    );
};

export default AlertsScreen;
