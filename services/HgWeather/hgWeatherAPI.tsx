
import axios from 'axios';
import { URI, Authorization } from './APIKEY';

// Retorna clima atual + previsão (até 15 dias)
export const getWeather = async (city_name: string) => {
    try {
        const params: any = {
            key: Authorization,
            format: 'json-cors'
        };

        // Se uma cidade foi fornecida, usa por nome
        if (city_name && city_name.trim() !== '') {
            params.city_name = city_name;
            console.log('Buscando por cidade:', city_name);
        } else {
            // Se não há cidade específica, usa localização por IP
            console.log('Buscando por localização automática');
            params.user_ip = 'remote';
        }

        const response = await axios.get(URI, {
            params,
            timeout: 10000
        });

        console.log('Resposta completa da API:', response.data);

        if (response.data?.results) {
            return response.data.results;
        } else {
            throw new Error('Resposta inesperada da API: ' + JSON.stringify(response.data));
        }
    } catch (error: any) {
        console.error('Erro ao buscar o clima:', error.response?.data || error.message);
        return null;
    }
};

// Pega apenas os próximos 15 dias
export const get15DayForecast = async (city_name?: string) => {
    try {
        const params: any = {
            key: Authorization,
            format: 'json',
            user_ip: 'remote'
        };

        if (city_name && city_name.trim() !== '') {
            params.city_name = city_name;
        }

        const response = await axios.get(URI, { params });

        return response.data?.results?.forecast || [];
    } catch (error) {
        console.error('Erro ao buscar previsão de 15 dias:', error);
        return null;
    }
};