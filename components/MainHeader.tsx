import React from 'react';
import { View } from 'react-native';
import { Appbar, Badge } from 'react-native-paper';
import { useNavigation } from '@react-navigation/native';
import { useHeader } from '../context/HeaderContext';
import { useAlerts } from '../hooks/useAlerts';

export default function MainHeader() {
    const navigation = useNavigation();
    const { header } = useHeader();
    const { alertCount } = useAlerts();

    return (
        <Appbar.Header elevated>
            {header.showBackButton && (
                <Appbar.BackAction
                    onPress={() => navigation.goBack()}
                    style={{ marginLeft: 8 }}
                />
            )}

            <Appbar.Content title={header.title} />

            {header.showAlerts && (
                <View>
                    <Appbar.Action
                        icon="bell-outline"
                        onPress={() => navigation.navigate('AlertScreen' as never)}
                    />

                    {alertCount > 0 && (
                        <Badge
                            size={18}
                            style={{
                                position: 'absolute',
                                top: 6,
                                right: 6,
                                backgroundColor: '#e74c3c',
                            }}
                        >
                            {alertCount}
                        </Badge>
                    )}
                </View>
            )}



            {header.showProfile && (
                <Appbar.Action
                    icon="account-circle"
                    onPress={() => navigation.navigate('FarmRegistration' as never)}
                />
            )}
        </Appbar.Header>
    );
}
