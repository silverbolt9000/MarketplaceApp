import { StyleSheet } from "react-native";

export const styles = StyleSheet.create({
    container: {
        width: 350,
        height: 180,
        backgroundColor: '#2b6dad',
        borderRadius: 10,
        padding: 15,
        justifyContent: 'space-between',
    },
    header: {
        flexDirection: 'row',
        alignItems: 'center',
    },
    icon: {
        width: 20,
        height: 20,
        marginRight: 8,
    },
    city: {
        fontSize: 18,
        color: '#fff',
        fontWeight: 'bold',
    },
    weatherInfo: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
    },
    weatherIcon: {
        width: 50,
        height: 50,
    },
    temperature: {
        fontSize: 28,
        fontWeight: 'bold',
        color: '#fff',
    },
    condition: {
        flexDirection: 'row',
        alignItems: 'center',
    },
    lightningIcon: {
        width: 20,
        height: 20,
        marginRight: 8,
    },
    conditionText: {
        fontSize: 16,
        color: '#fff',
    },
    button: {
        backgroundColor: 'rgba(255, 255, 255, 0.2)',
        borderRadius: 5,
        padding: 8,
        alignItems: 'center',
    },
    buttonText: {
        color: '#fff',
        fontSize: 14,
    },
});