import { StyleSheet } from "react-native";

export const styles = StyleSheet.create({
    container: {
        flexGrow: 1,
        justifyContent: 'center',
        padding: 16,
    },
    price: {
        fontSize: 20,
        fontWeight: 'bold',
        marginTop: 8,
    },
    badge: {
        position: 'absolute',
        top: -4,
        right: 4,
        backgroundColor: '#FF0000',
        color: '#FFF',
    },
    loading: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
    },
    error: {
        textAlign: 'center',
        color: 'red',
        fontSize: 16,
    },
});