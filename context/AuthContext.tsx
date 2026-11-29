import React, {
    createContext,
    useContext,
    useEffect,
    useState,
    ReactNode,
} from 'react';

import AsyncStorage from '@react-native-async-storage/async-storage';

import api from '../services/middleware/api';

interface User {
    id: string;
    name: string;
    email: string;
}

interface AuthContextData {
    user: User | null;
    token: string | null;
    loading: boolean;
    login: (email: string, password: string) => Promise<User>;
    register: (
        name: string,
        email: string,
        password: string
    ) => Promise<User>;
    logout: () => Promise<void>;
}

interface AuthProviderProps {
    children: ReactNode;
}

const AuthContext = createContext<AuthContextData | undefined>(
    undefined
);

const TOKEN_KEY = '@DigiAgroNext:token';
const USER_KEY = '@DigiAgroNext:user';

export const AuthProvider = ({
    children,
}: AuthProviderProps) => {
    const [user, setUser] = useState<User | null>(null);
    const [token, setToken] = useState<string | null>(null);
    const [loading, setLoading] = useState(true);

    const loadStoredSession = async () => {
        try {
            const storedToken = await AsyncStorage.getItem(TOKEN_KEY);

            if (!storedToken) {
                return;
            }

            api.defaults.headers.common.Authorization =
                `Bearer ${storedToken}`;

            const response = await api.get('/auth/me');

            const authenticatedUser: User = response.data.user;

            setToken(storedToken);
            setUser(authenticatedUser);

            await AsyncStorage.setItem(
                USER_KEY,
                JSON.stringify(authenticatedUser)
            );
        } catch (error) {
            console.log('Sessão inválida ou expirada.');

            await AsyncStorage.removeItem(TOKEN_KEY);
            await AsyncStorage.removeItem(USER_KEY);

            delete api.defaults.headers.common.Authorization;

            setToken(null);
            setUser(null);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        loadStoredSession();
    }, []);

    const login = async (
        email: string,
        password: string
    ): Promise<User> => {
        const response = await api.post('/auth/login', {
            email,
            password,
        });

        const {
            token: newToken,
            user: newUser,
        } = response.data;

        await AsyncStorage.setItem(TOKEN_KEY, newToken);

        await AsyncStorage.setItem(
            USER_KEY,
            JSON.stringify(newUser)
        );

        api.defaults.headers.common.Authorization =
            `Bearer ${newToken}`;

        setToken(newToken);
        setUser(newUser);

        return newUser;
    };

    const register = async (
        name: string,
        email: string,
        password: string
    ): Promise<User> => {
        const response = await api.post('/auth/register', {
            name,
            email,
            password,
        });

        const {
            token: newToken,
            user: newUser,
        } = response.data;

        await AsyncStorage.setItem(TOKEN_KEY, newToken);

        await AsyncStorage.setItem(
            USER_KEY,
            JSON.stringify(newUser)
        );

        api.defaults.headers.common.Authorization =
            `Bearer ${newToken}`;

        setToken(newToken);
        setUser(newUser);

        return newUser;
    };

    const logout = async (): Promise<void> => {
        await AsyncStorage.removeItem(TOKEN_KEY);
        await AsyncStorage.removeItem(USER_KEY);

        delete api.defaults.headers.common.Authorization;

        setToken(null);
        setUser(null);
    };

    return (
        <AuthContext.Provider
            value={{
                user,
                token,
                loading,
                login,
                register,
                logout,
            }}
        >
            {children}
        </AuthContext.Provider>
    );
};

export const useAuth = (): AuthContextData => {
    const context = useContext(AuthContext);

    if (!context) {
        throw new Error(
            'useAuth deve ser usado dentro de um AuthProvider.'
        );
    }

    return context;
};