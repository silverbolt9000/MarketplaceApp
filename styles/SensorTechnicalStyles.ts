import { StyleSheet } from 'react-native';

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#F5F7FA',
        padding: 16,
    },
    header: {
        fontSize: 22,
        fontWeight: '700',
        color: '#1E293B',
        marginBottom: 8,
    },
    subheader: {
        fontSize: 15,
        color: '#64748B',
        marginBottom: 20,
    },
    cardContainer: {
        backgroundColor: '#FFFFFF',
        borderRadius: 16,
        padding: 20,
        marginBottom: 16,
        shadowColor: '#000',
        shadowOpacity: 0.1,
        shadowRadius: 4,
        elevation: 3,
    },
    label: {
        fontWeight: '600',
        color: '#334155',
        marginBottom: 4,
    },
    value: {
        fontSize: 15,
        color: '#475569',
        marginBottom: 10,
    },
    mapContainer: {
        marginTop: 10,
        borderRadius: 12,
        overflow: 'hidden',
        height: 200,
    },
});

export default styles;
