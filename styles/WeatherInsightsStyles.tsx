import { StyleSheet } from 'react-native';

export const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#f8f8f8',
        padding: 16,
    },
    header: {
        flexDirection: 'row',
        alignItems: 'center',
        marginBottom: 20,
    },
    icon: {
        width: 70,
        height: 70,
        marginRight: 12,
    },
    title: {
        fontSize: 22,
        fontWeight: 'bold',
        color: '#333',
    },
    description: {
        fontSize: 16,
        color: '#555',
    },
    dataCard: {
        backgroundColor: '#fff',
        borderRadius: 12,
        padding: 16,
        marginBottom: 20,
        elevation: 3,
    },
    dataLabel: {
        fontSize: 16,
        color: '#777',
        marginTop: 10,
    },
    dataValue: {
        fontSize: 18,
        fontWeight: '600',
        color: '#333',
    },
    insightBox: {
        backgroundColor: '#e0f8e0',
        borderRadius: 12,
        padding: 16,
        borderLeftWidth: 5,
        borderLeftColor: '#2ecc71',
    },
    insightTitle: {
        fontSize: 18,
        fontWeight: 'bold',
        color: '#2e7d32',
        marginBottom: 8,
    },
    insightText: {
        fontSize: 16,
        color: '#2e7d32',
    },
});
