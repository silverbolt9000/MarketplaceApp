import { StyleSheet } from 'react-native';

export const styles = StyleSheet.create({
    card: {
        backgroundColor: '#FFFFFF',
        borderRadius: 16,
        padding: 16,
        marginBottom: 16,
        shadowColor: '#000',
        shadowOpacity: 0.08,
        shadowRadius: 4,
        elevation: 3,
    },
    header: { flexDirection: 'row', alignItems: 'center', marginBottom: 12 },
    icon: { width: 32, height: 32, marginRight: 8 },
    title: { fontSize: 18, fontWeight: '600', color: '#1E293B' },
    content: { marginTop: 4 },
    label: { color: '#64748B', fontSize: 14 },
    value: { color: '#0F172A', fontSize: 16, fontWeight: '500', marginBottom: 8 },
});
