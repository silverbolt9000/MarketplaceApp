// src/styles/DevicesScreenStyles.ts
import { StyleSheet } from 'react-native';

export const DevicesScreenStyles = StyleSheet.create({
    container: {
        flex: 1,
    },

    header: {
        height: 60,
        backgroundColor: '#fff',
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        paddingHorizontal: 16,
        elevation: 4,
    },

    headerTitle: {
        fontSize: 20,
        fontWeight: 'bold',
    },

    headerButtons: {
        flexDirection: 'row',
        gap: 20,
    },
});
