import React, { useEffect, useState } from 'react';
import { View, Text, Image, TouchableOpacity, StyleSheet } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { getWeather } from '../services/accuweather/accuweather_api';
import { RootStackParamList } from '../navigation/RootStackParamList';
import { StackNavigationProp } from '@react-navigation/stack';
import Svg, { Defs, LinearGradient, Stop, Rect } from 'react-native-svg';

const WeatherWidget: React.FC = () => {
    const [weather, setWeather] = useState<any>(null);
    const navigation = useNavigation<StackNavigationProp<RootStackParamList, 'WeatherDetails'>>();

    useEffect(() => {
        const fetchWeather = async () => {
            try {
                const response = await getWeather('Pato Branco');
                console.log('Resposta da API:', response);
                setWeather(response);
            } catch (error) {
                console.error('Erro ao buscar previsão do tempo:', error);
            }
        };

        fetchWeather();
    }, []);

    if (!weather) {
        return <Text style={styles.loadingText}>Carregando previsão...</Text>;
    }

    return (
        <View style={styles.container}>
            {/* Gradiente de fundo com SVG */}
            <Svg height="100%" width="100%" style={StyleSheet.absoluteFill}>
                <Defs>
                    <LinearGradient id="grad" x1="0%" y1="0%" x2="100%" y2="100%">
                        <Stop offset="0%" stopColor="#4facfe" stopOpacity="1" />
                        <Stop offset="100%" stopColor="#00f2fe" stopOpacity="1" />
                    </LinearGradient>
                </Defs>
                <Rect width="100%" height="100%" fill="url(#grad)" rx="15" ry="15" />
            </Svg>

            <Text style={styles.city}>Pato Branco</Text>

            <View style={styles.weatherInfo}>
                {/* Ícone do clima */}
                <Image
                    source={{ uri: `https://developer.accuweather.com/sites/default/files/${weather.Day.Icon < 10 ? '0' : ''}${weather.Day.Icon}-s.png` }}
                    style={styles.weatherIcon}
                />
                <Text style={styles.temperature}>
                    {weather.Temperature.Maximum.Value}°C / {weather.Temperature.Minimum.Value}°C
                </Text>
                <Text style={styles.conditionText}>{weather.Day.IconPhrase}</Text>
            </View>

            <TouchableOpacity style={styles.button} onPress={() => navigation.navigate('WeatherDetails')}>
                <Text style={styles.buttonText}>Ver previsão completa</Text>
            </TouchableOpacity>
        </View>
    );
};

const styles = StyleSheet.create({
    container: {
        borderRadius: 15,
        padding: 20,
        margin: 15,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.2,
        shadowRadius: 5,
        elevation: 5,
        alignItems: 'center',
        overflow: 'hidden', // Para manter o gradiente dentro das bordas arredondadas
    },
    city: {
        fontSize: 22,
        fontWeight: 'bold',
        color: '#fff',
        marginBottom: 10,
    },
    weatherInfo: {
        alignItems: 'center',
    },
    weatherIcon: {
        width: 80,
        height: 80,
        marginBottom: 10,
    },
    temperature: {
        fontSize: 20,
        fontWeight: '600',
        color: '#fff',
    },
    conditionText: {
        fontSize: 16,
        fontWeight: '500',
        color: '#fff',
        marginTop: 5,
    },
    button: {
        marginTop: 15,
        backgroundColor: '#ff7e5f',
        paddingVertical: 8,
        paddingHorizontal: 15,
        borderRadius: 8,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.2,
        shadowRadius: 3,
    },
    buttonText: {
        color: '#fff',
        fontSize: 16,
        fontWeight: 'bold',
    },
    loadingText: {
        fontSize: 16,
        fontWeight: '500',
        textAlign: 'center',
        marginTop: 20,
    },
});

export default WeatherWidget;
