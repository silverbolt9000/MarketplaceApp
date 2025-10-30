import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, TextInput, Switch, Button, Alert } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import Geolocation from '@react-native-community/geolocation';
import { styles } from '../styles/options';
import { useNavigation } from '@react-navigation/native';

const Options: React.FC = () => {
    const [city, setCity] = useState('');
    const [useGPS, setUseGPS] = useState(false);
    const navigation = useNavigation<any>();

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
        console.log('Salvando configurações:', { city, useGPS });
        await AsyncStorage.setItem('weatherCity', city);
        await AsyncStorage.setItem('useGPS', useGPS.toString());
        Alert.alert('Configuração salva!', `A previsão do tempo será atualizada na Home.\nCidade: ${city || 'GPS'}`);

        // Limpa o cache se necessário
        if (!useGPS && city) {
            // Força uma nova busca pela cidade
            await AsyncStorage.setItem('weatherCity', city);
            await AsyncStorage.setItem('useGPS', 'false');
        }

        // Navega para Home e força atualização do widget
        navigation.navigate('Home', {
            refresh: true, // Flag para indicar que precisa atualizar
            timestamp: Date.now() // Garante que seja uma navegação "nova"
        });
    };

    // Obtém a localização via GPS
    const getLocation = () => {
        Geolocation.getCurrentPosition(
            async (position) => {
                const { latitude, longitude } = position.coords;
                Alert.alert('Localização obtida!', `Lat: ${latitude}, Long: ${longitude}`);
                await AsyncStorage.setItem('useGPS', 'true');
                setUseGPS(true);

                // Limpa a cidade quando usa GPS
                await AsyncStorage.setItem('weatherCity', '');
                setCity('');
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
                    } else {
                        // Se desativado, limpa o GPS
                        AsyncStorage.setItem('useGPS', 'false');
                    }
                }} />
            </View>

            {/* Botão para salvar configurações */}
            <Button title="Salvar Configuração" onPress={saveSettings} />
        </View>
    );
};

export default Options;