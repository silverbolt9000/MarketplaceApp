import { StyleSheet } from 'react-native';

export const styles = StyleSheet.create({
    container: {
        padding: 16,
        backgroundColor: '#f0f0f0',
        borderRadius: 8,
        marginBottom: 16,
    },
    cityName: {
        fontSize: 18,
        fontWeight: 'bold',
        textAlign: 'center',
    },
    weatherInfo: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        marginTop: 8,
    },
    temperature: {
        fontSize: 24,
        marginLeft: 8,
    },
    condition: {
        fontSize: 16,
        marginLeft: 8,
        color: '#555',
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
    button: {
        backgroundColor: '#008000',
        padding: 8,
        borderRadius: 5,
        marginTop: 16,
        alignItems: 'center',
    },
    buttonText: {
        color: '#fff',
    },
    city: {
        fontSize: 18,
        fontWeight: 'bold',
        //cor da fonte em preto
        color: '#000',
    },
    weatherIcon: {
        width: 50,
        height: 50,
    },
    conditionText: {
        fontSize: 16,
        color: '#333',
    },
    lightningIcon: {
        width: 20,
        height: 20,
        marginRight: 8,
    },
    weatherDetails: {
        padding: 16,
    },
    weatherDetailsText: {
        fontSize: 16,
        color: '#333',
        marginBottom: 8,
    },
    weatherDetailsTitle: {
        fontSize: 18,
        fontWeight: 'bold',
        marginBottom: 8,
    },
    loading: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
    },
    error: {
        fontSize: 16,
        color: '#f00',
        textAlign: 'center',
    },
    badge: {
        position: 'absolute',
        top: -4,
        right: -4,
    },
});