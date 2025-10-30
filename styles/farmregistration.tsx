import { StyleSheet } from 'react-native';

export const styles = StyleSheet.create({
    container: { padding: 16, backgroundColor: '#f0f4f0' },
    card: { borderRadius: 12, paddingBottom: 10, elevation: 4 },
    sectionTitle: { marginTop: 12, fontSize: 16, fontWeight: '600', color: '#2e7d32' },
    infoRow: { flexDirection: 'row', alignItems: 'center', marginVertical: 8 },
    value: { marginLeft: 10, fontSize: 16, flexShrink: 1 },
    error: { textAlign: 'center', marginTop: 40, fontSize: 16, color: 'red' },
    button: { marginTop: 10, borderColor: '#2e7d32' },
});