import React, { createContext, useCallback, useContext, useEffect, useState, ReactNode } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';

import api, { isNetworkError, setAuthToken, setUnauthorizedHandler } from '../services/middleware/api';
import { stopPush } from '../services/pushService';

export type UserRole = 'producer' | 'supplier' | 'buyer' | 'admin';

export interface User {
    id: string;
    name: string;
    email: string;
    phone?: string;
    role: UserRole;
}

interface AuthContextData {
    user: User | null;
    token: string | null;
    loading: boolean;
    login: (email: string, password: string) => Promise<User>;
    register: (name: string, email: string, password: string, role?: UserRole) => Promise<User>;
    logout: () => Promise<void>;
    refreshUser: () => Promise<void>;
}

const AuthContext = createContext<AuthContextData | undefined>(undefined);

const TOKEN_KEY = '@DigiAgroNext:token';
const USER_KEY = '@DigiAgroNext:user';

export const AuthProvider = ({ children }: { children: ReactNode }) => {
    const [user, setUser] = useState<User | null>(null);
    const [token, setToken] = useState<string | null>(null);
    const [loading, setLoading] = useState(true);

    const clearSession = useCallback(async () => {
        await AsyncStorage.multiRemove([TOKEN_KEY, USER_KEY]);
        // Para de receber push neste aparelho (precisa do token de sessão ainda válido)
        await stopPush().catch(() => undefined);
        setAuthToken(null);
        setToken(null);
        setUser(null);
    }, []);

    const saveSession = async (newToken: string, newUser: User) => {
        await AsyncStorage.multiSet([[TOKEN_KEY, newToken], [USER_KEY, JSON.stringify(newUser)]]);
        setAuthToken(newToken);
        setToken(newToken);
        setUser(newUser);
    };

    // Qualquer 401 da API encerra a sessão e volta para o login.
    useEffect(() => {
        setUnauthorizedHandler(() => {
            clearSession();
        });
        return () => setUnauthorizedHandler(null);
    }, [clearSession]);

    // Restaura a sessão salva. Sem internet, mantém o usuário salvo (uso no campo);
    // só desloga se o servidor disser que o token não vale mais.
    useEffect(() => {
        (async () => {
            try {
                const [[, storedToken], [, storedUser]] = await AsyncStorage.multiGet([TOKEN_KEY, USER_KEY]);
                if (!storedToken) return;

                setAuthToken(storedToken);
                try {
                    const response = await api.get('/auth/me');
                    await saveSession(storedToken, response.data.user);
                } catch (error) {
                    if (isNetworkError(error) && storedUser) {
                        setToken(storedToken);
                        setUser(JSON.parse(storedUser));
                    } else {
                        await clearSession();
                    }
                }
            } finally {
                setLoading(false);
            }
        })();
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);

    const login = async (email: string, password: string): Promise<User> => {
        const response = await api.post('/auth/login', { email, password });
        await saveSession(response.data.token, response.data.user);
        return response.data.user;
    };

    const register = async (name: string, email: string, password: string, role: UserRole = 'producer'): Promise<User> => {
        const response = await api.post('/auth/register', { name, email, password, role });
        await saveSession(response.data.token, response.data.user);
        return response.data.user;
    };

    const refreshUser = async () => {
        if (!token) return;
        const response = await api.get('/auth/me');
        await saveSession(token, response.data.user);
    };

    return (
        <AuthContext.Provider
            value={{ user, token, loading, login, register, logout: clearSession, refreshUser }}
        >
            {children}
        </AuthContext.Provider>
    );
};

export const useAuth = (): AuthContextData => {
    const context = useContext(AuthContext);
    if (!context) {
        throw new Error('useAuth deve ser usado dentro de um AuthProvider.');
    }
    return context;
};
