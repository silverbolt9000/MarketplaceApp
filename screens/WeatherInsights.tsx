import React from 'react';
import { View, Text, Image, StyleSheet, ScrollView } from 'react-native';
import { getWeatherIcon } from '../utils/WeatherIcons';
import { styles } from '../styles/WeatherInsightsStyles';

export default function WeatherInsights({ route }: any) {
    const { forecast } = route.params;

    // Geração de insights básicos conforme as condições do dia
    const generateInsight = () => {
        const { condition, rain, max, min } = forecast;

        if (rain > 10) return 'Alta probabilidade de chuva — evite pulverizações e colheitas.';
        if (condition.includes('clear')) return 'Dia ensolarado — ideal para atividades a campo.';
        if (condition.includes('cloud')) return 'Dia nublado — bom para preparo de solo.';
        if (max > 32) return 'Temperatura alta — irrigação recomendada para evitar estresse térmico.';
        if (min < 10) return 'Temperatura baixa — risco de geada em áreas abertas.';

        return 'Condições estáveis — bom para manutenção de maquinário e manejo leve.';
    };

    return (
        <ScrollView style={styles.container}>
            <View style={styles.header}>
                <Image source={getWeatherIcon(forecast.condition)} style={styles.icon} />
                <View>
                    <Text style={styles.title}>{forecast.weekday} - {forecast.date}</Text>
                    <Text style={styles.description}>{forecast.description}</Text>
                </View>
            </View>

            <View style={styles.dataCard}>
                <Text style={styles.dataLabel}>🌡 Temperatura máxima:</Text>
                <Text style={styles.dataValue}>{forecast.max}°C</Text>

                <Text style={styles.dataLabel}>🌡 Temperatura mínima:</Text>
                <Text style={styles.dataValue}>{forecast.min}°C</Text>

                <Text style={styles.dataLabel}>🌧 Chuva:</Text>
                <Text style={styles.dataValue}>{forecast.rain} mm</Text>

                <Text style={styles.dataLabel}>💨 Vento:</Text>
                <Text style={styles.dataValue}>{forecast.wind_speedy || 'Sem dados'}</Text>

                <Text style={styles.dataLabel}>💧 Umidade:</Text>
                <Text style={styles.dataValue}>{forecast.humidity ? `${forecast.humidity}%` : 'Sem dados'}</Text>

                <Text style={styles.dataLabel}>🌅 Nascer do sol:</Text>
                <Text style={styles.dataValue}>{forecast.sunrise || 'Sem dados'}</Text>

                <Text style={styles.dataLabel}>🌇 Pôr do sol:</Text>
                <Text style={styles.dataValue}>{forecast.sunset || 'Sem dados'}</Text>
            </View>

            <View style={styles.insightBox}>
                <Text style={styles.insightTitle}>Insight Agrícola</Text>
                <Text style={styles.insightText}>{generateInsight()}</Text>
            </View>
        </ScrollView>
    );
}

