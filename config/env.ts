import { Platform } from 'react-native';

/**
 * Endereço da API por ambiente.
 *
 * - Emulador Android: 10.0.2.2 aponta para o PC.
 * - Simulador iOS: localhost.
 * - Celular físico na mesma rede: troque DEV_HOST_OVERRIDE pelo IP do PC (ex.: '192.168.1.35').
 * - Produção: troque PROD_API_URL quando a API estiver publicada.
 */
const DEV_HOST_OVERRIDE: string | null = null;
const DEV_PORT = 5000;
const PROD_API_URL = 'https://api.digiagronext.com.br';

const devHost = DEV_HOST_OVERRIDE ?? (Platform.OS === 'android' ? '10.0.2.2' : 'localhost');

export const SERVER_URL = __DEV__ ? `http://${devHost}:${DEV_PORT}` : PROD_API_URL;
export const API_URL = `${SERVER_URL}/api`;
export const API_TIMEOUT_MS = 15000;
