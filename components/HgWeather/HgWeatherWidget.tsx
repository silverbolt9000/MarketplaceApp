import React, { useEffect, useRef, useState } from 'react';
import { View, Text, Image, TouchableOpacity, StyleSheet } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { getWeather } from '../../services/HgWeather/hgWeatherAPI';
import { RootStackParamList } from '../../navigation/RootStackParamList';
import { StackNavigationProp } from '@react-navigation/stack';
import Svg, { Defs, LinearGradient, Stop, Rect } from 'react-native-svg';
import { styles } from '../../styles/hgweatherwidget';
import { getWeatherIcon } from '../../utils/WeatherIcons';
import AsyncStorage from '@react-native-async-storage/async-storage';
import Geolocation from '@react-native-community/geolocation';

// Posição atual do GPS (ou null se não houver permissão/sinal)
const getCoords = () => new Promise<{ lat: number; lon: number } | null>((resolve) => {
    Geolocation.getCurrentPosition(
        (pos) => resolve({ lat: pos.coords.latitude, lon: pos.coords.longitude }),
        () => resolve(null),
        { enableHighAccuracy: false, timeout: 10000, maximumAge: 10 * 60 * 1000 }
    );
});

const WeatherWidget: React.FC = () => {
    const [weather, setWeather] = useState<any>(null);
    const navigation = useNavigation<StackNavigationProp<RootStackParamList, 'WeatherDetails'>>();
    const [loading, setLoading] = useState(true);
    const [currentCity, setCurrentCity] = useState('');
    const [useGPS, setUseGPS] = useState(false);
    // Evita nova consulta a cada vez que a Home recebe foco
    const lastFetch = useRef<{ key: string; at: number; ok: boolean } | null>(null);

    useEffect(() => {
        loadCityAndWeather(true);
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);

    // Carrega a cidade salva e depois o clima
    const loadCityAndWeather = async (force = false) => {
        try {
            const savedCity = await AsyncStorage.getItem('weatherCity');
            const savedUseGPS = await AsyncStorage.getItem('useGPS');

            // Só consulta de novo se a configuração mudou, se passou 10 min desde o último
            // sucesso ou 1 min desde a última falha.
            const key = `${savedCity ?? ''}|${savedUseGPS ?? ''}`;
            const last = lastFetch.current;
            const wait = last?.ok ? 10 * 60 * 1000 : 60 * 1000;
            if (!force && last && last.key === key && Date.now() - last.at < wait) return;
            lastFetch.current = { key, at: Date.now(), ok: false };

            if (savedUseGPS === 'true') {
                setUseGPS(true);
                // GPS ativado: busca pelas coordenadas do aparelho
                await fetchWeather('', (await getCoords()) ?? undefined);
            } else if (savedCity && savedCity.trim() !== '') {
                setCurrentCity(savedCity);
                setUseGPS(false);
                await fetchWeather(savedCity);
            } else {
                // Se não há cidade salva nem GPS, usa localização padrão
                await fetchWeather('');
            }
        } catch (error) {
            console.log('Erro ao carregar configurações do clima:', error);
            await fetchWeather('');
        }
    };

    const fetchWeather = async (city: string, coords?: { lat: number; lon: number }) => {
        const data = await getWeather(city, coords);
        if (data && lastFetch.current) lastFetch.current.ok = true;
        setWeather(data);
        setLoading(false);
    };

    // Atualiza o widget quando a tela recebe foco
    React.useEffect(() => {
        const unsubscribe = navigation.addListener('focus', () => {
            loadCityAndWeather();
        });

        return unsubscribe;
    }, [navigation]);

    if (loading) {
        return (
            <View style={styles.loadingContainer}>
                <Text style={styles.loadingText}>Carregando clima...</Text>
            </View>
        );
    }

    if (!weather) {
        return (
            <View style={styles.loadingContainer}>
                <Text style={styles.loadingText}>Clima indisponível no momento.</Text>
            </View>
        );
    }

    const gradientColors = weather.temp >= 25 ? ['#ff7e5f', '#feb47b'] : ['#00c6ff', '#0072ff'];

    // CORREÇÃO: Use condition_slug do weather atual, não do forecast
    const iconSource = getWeatherIcon(weather.condition_slug);

    return (
        <TouchableOpacity
            style={styles.cardContainer}
            onPress={() => navigation.navigate('WeatherDetails' as any, { weather })}
        >
            <Svg height="100%" width="100%" style={StyleSheet.absoluteFill}>
                <Defs>
                    <LinearGradient id="grad" x1="0" y1="0" x2="0" y2="1">
                        <Stop offset="0" stopColor={gradientColors[0]} stopOpacity="1" />
                        <Stop offset="1" stopColor={gradientColors[1]} stopOpacity="1" />
                    </LinearGradient>
                </Defs>
                <Rect x="0" y="0" width="100%" height="100%" fill="url(#grad)" rx="20" ry="20" />
            </Svg>

            <View style={styles.content}>
                <Text style={styles.city}>{weather.city}</Text>

                <View style={styles.row}>
                    <Image source={iconSource} style={styles.icon} />
                    <View style={styles.tempContainer}>
                        {!!weather.forecast?.[0] && (
                            <Text style={styles.day}>Dia: {weather.forecast[0].date}, {weather.forecast[0].weekday}</Text>
                        )}
                        <Text style={styles.temperature}>{weather.temp}°</Text>
                        {!!weather.forecast?.[0] && (
                            <Text style={styles.minMax}>Min: {weather.forecast[0].min}°  Max: {weather.forecast[0].max}°</Text>
                        )}
                    </View>
                </View>

                <Text style={styles.description}>{weather.description}</Text>

                <View style={styles.infoRow}>
                    <Text style={styles.infoText}>💧 {weather.humidity}%</Text>
                    <Text style={styles.infoText}>💨 {weather.wind_speedy}</Text>
                </View>

                {/* DEBUG - Mostrar qual cidade está sendo usada */}
                <Text style={styles.infoText}>📍 {useGPS ? 'Localização GPS' : currentCity || 'Cidade automática'}</Text>
            </View>
        </TouchableOpacity>
    );
};

export default WeatherWidget;