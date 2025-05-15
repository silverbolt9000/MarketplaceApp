import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, TextInput, Switch, Button, Alert } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import Geolocation from '@react-native-community/geolocation';

const Options: React.FC = () => {
    const [city, setCity] = useState('');
    const [useGPS, setUseGPS] = useState(false);

    // Carrega as configurações salvas ao abrir a tela
    useEffect(() => {
        const loadSettings = async () => {
            const savedCity = await AsyncStorage.getItem('weatherCity');
            const savedGPS = await AsyncStorage.getItem('useGPS');
            if (savedCity) setCity(savedCity);
            if (savedGPS) setUseGPS(savedGPS === 'true');
        };
        loadSettings();
    }, []);

    // Salva as configurações quando o usuário altera
    const saveSettings = async () => {
        await AsyncStorage.setItem('weatherCity', city);
        await AsyncStorage.setItem('useGPS', useGPS.toString());
        Alert.alert('Configuração salva!', 'A previsão do tempo será atualizada na Home.');
    };

    // Obtém a localização via GPS
    const getLocation = () => {
        Geolocation.getCurrentPosition(
            async (position) => {
                const { latitude, longitude } = position.coords;
                Alert.alert('Localização obtida!', `Lat: ${latitude}, Long: ${longitude}`);
                await AsyncStorage.setItem('useGPS', 'true');
                setUseGPS(true);
            },
            (error) => Alert.alert('Erro ao obter localização', error.message),
            { enableHighAccuracy: true, timeout: 15000, maximumAge: 10000 }
        );
    };

    return (
        <View style={styles.container}>
            <Text style={styles.title}>Opções do Sistema</Text>

            {/* Campo para definir a cidade */}
            <Text style={styles.label}>Cidade para previsão do tempo:</Text>
            <TextInput
                style={styles.input}
                placeholder="Digite o nome da cidade"
                value={city}
                onChangeText={setCity}
                editable={!useGPS} // Bloqueia se GPS estiver ativado
            />

            {/* Alternar entre cidade e GPS */}
            <View style={styles.switchContainer}>
                <Text>Usar localização GPS</Text>
                <Switch value={useGPS} onValueChange={(value) => {
                    setUseGPS(value);
                    if (value) {
                        getLocation(); // Se ativado, obtém a localização
                    }
                }} />
            </View>

            {/* Botão para salvar configurações */}
            <Button title="Salvar Configuração" onPress={saveSettings} />
        </View>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
        padding: 20,
        backgroundColor: '#f5f5f5',
    },
    title: {
        fontSize: 22,
        fontWeight: 'bold',
        marginBottom: 20,
        textAlign: 'center',
    },
    label: {
        fontSize: 16,
        marginBottom: 5,
    },
    input: {
        borderWidth: 1,
        borderColor: '#ccc',
        padding: 10,
        borderRadius: 5,
        marginBottom: 15,
        backgroundColor: '#fff',
    },
    switchContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        marginBottom: 20,
    },
});

export default Options;
