import { StyleSheet } from "react-native";

export const styles = StyleSheet.create({
    container: {
        padding: 16,
        backgroundColor: '#F5F5F5',
    },
    card: {
        borderRadius: 12,
        overflow: 'hidden',
        elevation: 3,
    },
    image: {
        height: 250,
        backgroundColor: '#EEE',
    },
    title: {
        fontSize: 22,
        fontWeight: 'bold',
        flex: 1,
    },
    category: {
        backgroundColor: '#E8F5E9',
    },
    price: {
        fontSize: 24,
        fontWeight: 'bold',
        color: '#388E3C',
        marginVertical: 8,
    },
    description: {
        fontSize: 16,
        marginBottom: 8,
        color: '#555',
    },
    stock: {
        fontSize: 14,
        color: '#757575',
        marginBottom: 8,
    },
    info: {
        fontSize: 16,
        fontWeight: '600',
    },
    actions: {
        flexDirection: 'row',
        justifyContent: 'space-around',
        padding: 8,
    },
    badge: {
        backgroundColor: '#FF5722',
        position: 'absolute',
        top: 8,
        right: 0,
    },
    headerRow: {
        flexDirection: 'row',
        alignItems: 'center',
    },
    loading: {
        marginTop: 50,
    },
    error: {
        marginTop: 50,
        textAlign: 'center',
        color: 'red',
    },
});