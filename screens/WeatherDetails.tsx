import React from 'react';
import { View, Text, FlatList, TouchableOpacity, Image } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { getWeatherIcon } from '../utils/WeatherIcons';
import { styles } from '../styles/WeatherDetailsStyles';

export default function WeatherDetails({ route }: any) {
    const navigation = useNavigation<any>();
    const { weather } = route.params;

    return (
        <View style={styles.screen}>
            <Text style={styles.title}>Previsão de 15 dias - {weather.city}</Text>

            <View style={styles.currentCard}>
                <Text style={styles.cityName}>{weather.city}</Text>
                <View style={styles.weatherInfo}>
                    <Image source={getWeatherIcon(weather.condition_slug)} style={styles.weatherIcon} />
                    <Text style={styles.temperature}>{weather.temp}°</Text>
                </View>
                <Text style={styles.conditionText}>{weather.description}</Text>
                <View style={styles.detailRow}>
                    <Text style={styles.detailText}>💧 {weather.humidity}%</Text>
                    <Text style={styles.detailText}>💨 {weather.wind_speedy}</Text>
                </View>
            </View>

            <Text style={styles.subtitle}>Próximos dias</Text>

            <FlatList
                data={weather.forecast}
                keyExtractor={(item) => item.date}
                style={styles.forecastContainer}
                renderItem={({ item }) => (
                    <TouchableOpacity
                        style={styles.forecastCard}
                        onPress={() => navigation.navigate('WeatherInsights', { forecast: item })}
                    >
                        <View style={styles.forecastLeft}>
                            <Image source={getWeatherIcon(item.condition)} style={styles.weatherIcon} />
                            <View style={{ marginLeft: 10 }}>
                                <Text style={styles.forecastDate}>
                                    {item.weekday} - {item.date}
                                </Text>
                                <Text style={styles.forecastTemp}>
                                    Min: {item.min}° | Max: {item.max}°
                                </Text>
                                <Text style={styles.conditionText}>{item.description}</Text>
                            </View>
                        </View>
                    </TouchableOpacity>
                )}
            />
        </View>
    );
}
