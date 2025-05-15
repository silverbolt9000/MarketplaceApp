import { useEffect, useState } from 'react';
import axios from 'axios';
import { Authorization, URI, city } from './APIKEY';




export const getWeather = async (city: string) => {
    try {
        // 1. Buscar a Location Key da cidade
        const locationRes = await axios.get(`${URI}locations/v1/cities/search`, {
            params: {
                apikey: Authorization,
                q: city,
                language: 'pt-br'
            }
        });

        if (locationRes.data.length === 0) {
            throw new Error('Cidade não encontrada.');
        }

        const locationKey = locationRes.data[0].Key;

        // 2. Buscar a previsão do tempo de 1 dia
        const forecastRes = await axios.get(`${URI}forecasts/v1/daily/1day/${locationKey}`, {
            params: {
                apikey: Authorization,
                language: 'pt-br',
                metric: true // Para exibir temperaturas em Celsius
            }
        });

        return forecastRes.data.DailyForecasts[0]; // Retorna a previsão do tempo para 1 dia
    } catch (error) {
        console.error('Erro ao buscar o clima:', error instanceof Error ? error.message : error);
        return null;
    }
};


