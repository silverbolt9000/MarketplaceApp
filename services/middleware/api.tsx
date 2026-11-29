import axios, { AxiosError } from 'axios';
import { API_URL, API_TIMEOUT_MS } from '../../config/env';

/**
 * Instância única para falar com o backend. Todas as chamadas do app devem usar esta instância.
 *
 * - Envia o token JWT (definido em setAuthToken).
 * - Desembrulha o formato padrão da API: se a resposta for { success, data, meta },
 *   `response.data` passa a ser o próprio `data` e `meta` fica em `response.meta`.
 * - Em 401 chama o handler registrado pelo AuthProvider (logout).
 */
export const api = axios.create({
    baseURL: API_URL,
    timeout: API_TIMEOUT_MS,
    headers: { 'Content-Type': 'application/json' },
});

let unauthorizedHandler: (() => void) | null = null;

export const setUnauthorizedHandler = (handler: (() => void) | null) => {
    unauthorizedHandler = handler;
};

export const setAuthToken = (token: string | null) => {
    if (token) {
        api.defaults.headers.common.Authorization = `Bearer ${token}`;
    } else {
        delete api.defaults.headers.common.Authorization;
    }
};

api.interceptors.response.use(
    (response) => {
        const body = response.data;
        if (body && typeof body === 'object' && body.success === true && 'data' in body) {
            (response as any).meta = body.meta;
            response.data = body.data;
        }
        return response;
    },
    (error: AxiosError) => {
        const url = error.config?.url ?? '';
        const isAuthCall = url.includes('/auth/login') || url.includes('/auth/register');
        if (error.response?.status === 401 && !isAuthCall && unauthorizedHandler) {
            unauthorizedHandler();
        }
        return Promise.reject(error);
    }
);

/** Mensagem amigável para mostrar ao usuário a partir de qualquer erro da API. */
export const getErrorMessage = (error: any, fallback = 'Algo deu errado. Tente novamente.') => {
    if (error?.response?.data?.message) return error.response.data.message as string;
    if (error?.code === 'ECONNABORTED') return 'O servidor demorou para responder.';
    if (error?.message === 'Network Error') return 'Sem conexão com o servidor.';
    return fallback;
};

/** true quando a falha foi de rede (sem resposta do servidor). */
export const isNetworkError = (error: any) => !!error?.isAxiosError && !error.response;

export default api;
