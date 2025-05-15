import { StyleSheet } from 'react-native';

export const styles = StyleSheet.create({
    container: {
        flexGrow: 1,
        padding: 16,
        backgroundColor: '#f7f7f7',
    },
    title: {
        fontSize: 24,
        fontWeight: 'bold',
        marginBottom: 20,
        textAlign: 'center',
        color: '#333',
    },
    card: {
        padding: 16,
        borderRadius: 10,
        backgroundColor: '#fff',
        elevation: 3, // Sombra leve no Android
        shadowColor: '#000', // Sombra no iOS
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.1,
        shadowRadius: 4,
    },
    input: {
        marginBottom: 12,
        borderRadius: 10,
        backgroundColor: '#ffffff',
    },
    textArea: {
        marginBottom: 16,
        height: 120,
        borderRadius: 10,
        backgroundColor: '#ffffff',
        textAlignVertical: 'top', // Garante que o texto comece do topo
    },
    divider: {
        marginVertical: 10,
        backgroundColor: '#ccc',
        height: 1,
    },
    button: {
        margin: 16,
        paddingVertical: 12,
        borderRadius: 10,
    },
});
