import { api } from '../middleware/api';

/**
 * Clima via backend (/api/weather), que guarda a chave da HG Brasil.
 * Passe o nome da cidade ou as coordenadas do GPS.
 */
export const getWeather = async (city_name?: string, coords?: { lat: number; lon: number }) => {
    try {
        const params: Record<string, string | number> = {};
        if (city_name && city_name.trim() !== '') params.city_name = city_name.trim();
        else if (coords) { params.lat = coords.lat; params.lon = coords.lon; }

        const { data } = await api.get('/weather', { params });
        return data;
    } catch (error: any) {
        // console.log (e não console.error) para não abrir a tela vermelha do LogBox em dev
        console.log('Clima indisponível:', error.response?.data?.message || error.message);
        return null;
    }
};

export const get15DayForecast = async (city_name?: string, coords?: { lat: number; lon: number }) => {
    const data = await getWeather(city_name, coords);
    return data?.forecast ?? null;
};
