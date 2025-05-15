//css basico dos detalhes da previsão do tempo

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
        color: '#333',
    },
    weatherIcon: {
        width: 50,
        height: 50,
    },
    conditionText: {
        fontSize: 16,
        color: '#333',
    },
});