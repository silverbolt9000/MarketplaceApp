import { StyleSheet } from 'react-native';

export const styles = StyleSheet.create({
    safeArea: {
        backgroundColor: '#F9FAFB',
    },
    container: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        paddingHorizontal: 16,
        paddingVertical: 10,
        borderBottomWidth: 1,
        borderColor: '#E0E0E0',
        backgroundColor: '#FFFFFF',
    },
    title: {
        fontSize: 18,
        fontWeight: '600',
        color: '#333',
    },
    iconButton: {
        padding: 8,
        borderRadius: 10,
    },
});