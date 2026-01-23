import { StyleSheet } from 'react-native';

export const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: '#F9FAFB' },
    header: {
        fontSize: 22,
        fontWeight: '700',
        color: '#2E7D32',
        textAlign: 'center',
        marginTop: 20,
        marginBottom: 12,
    },
    card: {
        backgroundColor: '#FFFFFF',
        marginHorizontal: 16,
        borderRadius: 16,
        padding: 16,
        shadowColor: '#000',
        shadowOpacity: 0.1,
        shadowOffset: { width: 0, height: 2 },
        elevation: 2,
    },
    cardTitle: { fontSize: 18, fontWeight: '600', color: '#333', marginBottom: 8 },
    dataText: { fontSize: 15, color: '#555', marginBottom: 4 },
    timestamp: { fontSize: 12, color: '#777', marginTop: 6 },
    empty: { textAlign: 'center', marginTop: 40, color: '#777' },
    loader: { flex: 1, justifyContent: 'center', alignItems: 'center', height: '100%' },
});
