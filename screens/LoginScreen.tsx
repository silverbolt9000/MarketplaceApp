import React, { useState } from 'react';
import {
    View,
    Text,
    TextInput,
    TouchableOpacity,
    StyleSheet,
    Alert,
} from 'react-native';

import { useAuth } from '../context/AuthContext';
import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';

import {
    AuthStackParamList,
} from '../navigation/AuthNavigator';

type LoginNavigationProp =
    NativeStackNavigationProp<
        AuthStackParamList,
        'Login'
    >;

const LoginScreen: React.FC = () => {
    const navigation = useNavigation<LoginNavigationProp>();
    const { login } = useAuth();

    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [loading, setLoading] = useState(false);

    const handleLogin = async () => {
        if (!email.trim() || !password) {
            Alert.alert(
                'Atenção',
                'Informe seu email e sua senha.'
            );

            return;
        }

        try {
            setLoading(true);

            await login(
                email.trim(),
                password
            );
        } catch (error: any) {
            const message =
                error?.response?.data?.message ||
                'Não foi possível realizar o login.';

            Alert.alert('Erro ao entrar', message);
        } finally {
            setLoading(false);
        }
    };

    return (
        <View style={styles.container}>
            <Text style={styles.title}>
                DigiAgroNext
            </Text>

            <Text style={styles.subtitle}>
                Entre na sua conta
            </Text>

            <TextInput
                style={styles.input}
                placeholder="Email"
                keyboardType="email-address"
                autoCapitalize="none"
                autoCorrect={false}
                value={email}
                onChangeText={setEmail}
            />

            <TextInput
                style={styles.input}
                placeholder="Senha"
                secureTextEntry
                value={password}
                onChangeText={setPassword}
            />

            <TouchableOpacity
                style={styles.button}
                onPress={handleLogin}
                disabled={loading}
            >
                <Text style={styles.buttonText}>
                    {loading ? 'Entrando...' : 'Entrar'}
                </Text>
            </TouchableOpacity>

            <TouchableOpacity>
                <Text style={styles.link}>
                    Esqueci minha senha
                </Text>
            </TouchableOpacity>

            <TouchableOpacity
                onPress={() => navigation.navigate('Register')}
            >
                <Text style={styles.registerLink}>
                    Criar uma conta
                </Text>
            </TouchableOpacity>
        </View>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
        justifyContent: 'center',
        paddingHorizontal: 24,
    },

    title: {
        fontSize: 32,
        fontWeight: '700',
        textAlign: 'center',
        marginBottom: 8,
    },

    subtitle: {
        fontSize: 18,
        textAlign: 'center',
        marginBottom: 32,
    },

    input: {
        height: 52,
        borderWidth: 1,
        borderColor: '#ccc',
        borderRadius: 8,
        paddingHorizontal: 16,
        marginBottom: 16,
    },

    button: {
        height: 52,
        borderRadius: 8,
        justifyContent: 'center',
        alignItems: 'center',
        backgroundColor: '#2E7D32',
        marginTop: 8,
        marginBottom: 20,
    },

    buttonText: {
        color: '#fff',
        fontSize: 16,
        fontWeight: '700',
    },

    link: {
        textAlign: 'center',
        marginBottom: 20,
    },

    registerLink: {
        textAlign: 'center',
        fontWeight: '700',
        color: '#2E7D32',
    },
});

export default LoginScreen;