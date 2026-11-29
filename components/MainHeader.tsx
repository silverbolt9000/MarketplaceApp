import React from 'react';
import { View } from 'react-native';
import { Appbar, Badge } from 'react-native-paper';
import { useNavigation } from '@react-navigation/native';
import { useHeader } from '../context/HeaderContext';
import { useNotifications } from '../context/NotificationsContext';

export default function MainHeader() {
    const navigation = useNavigation();
    const { header } = useHeader();
    const { unreadCount } = useNotifications();

    return (
        <Appbar.Header elevated>
            {header.showBackButton && (
                <Appbar.BackAction onPress={() => navigation.goBack()} style={{ marginLeft: 8 }} />
            )}

            <Appbar.Content title={header.title} />

            {header.showAlerts && (
                <View>
                    <Appbar.Action
                        icon="bell-outline"
                        accessibilityLabel="Notificações"
                        onPress={() => navigation.navigate('Notifications' as never)}
                    />
                    {unreadCount > 0 && (
                        <Badge
                            size={18}
                            style={{ position: 'absolute', top: 6, right: 6, backgroundColor: '#e74c3c' }}
                        >
                            {unreadCount > 99 ? '99+' : unreadCount}
                        </Badge>
                    )}
                </View>
            )}

            {header.showProfile && (
                <Appbar.Action
                    icon="account-circle"
                    accessibilityLabel="Minha conta"
                    onPress={() => navigation.navigate('Profile' as never)}
                />
            )}
        </Appbar.Header>
    );
}
