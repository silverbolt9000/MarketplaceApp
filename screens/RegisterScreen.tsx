import React, { useState } from 'react';
import {
    View,
    Text,
    TextInput,
    TouchableOpacity,
    StyleSheet,
    Alert,
} from 'react-native';

import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';

import { useAuth, UserRole } from '../context/AuthContext';
import {
    AuthStackParamList,
} from '../navigation/AuthNavigator';

type RegisterNavigationProp =
    NativeStackNavigationProp<
        AuthStackParamList,
        'Register'
    >;

const RegisterScreen: React.FC = () => {
    const navigation =
        useNavigation<RegisterNavigationProp>();

    const { register } = useAuth();
    const [role, setRole] = useState<UserRole>('producer');

    const [name, setName] = useState('');
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [confirmPassword, setConfirmPassword] =
        useState('');

    const [loading, setLoading] = useState(false);

    const handleRegister = async () => {
        if (
            !name.trim() ||
            !email.trim() ||
            !password ||
            !confirmPassword
        ) {
            Alert.alert(
                'Atenção',
                'Preencha todos os campos.'
            );

            return;
        }

        if (password !== confirmPassword) {
            Alert.alert(
                'Atenção',
                'As senhas não coincidem.'
            );

            return;
        }

        if (password.length < 6) {
            Alert.alert(
                'Atenção',
                'A senha deve possuir pelo menos 6 caracteres.'
            );

            return;
        }

        try {
            setLoading(true);

            await register(
                name.trim(),
                email.trim(),
                password,
                role
            );
        } catch (error: any) {
            const message =
                error?.response?.data?.message ||
                'Não foi possível criar sua conta.';

            Alert.alert(
                'Erro no cadastro',
                message
            );
        } finally {
            setLoading(false);
        }
    };

    return (
        <View style={styles.container}>
            <Text style={styles.title}>
                Criar conta
            </Text>

            <Text style={styles.subtitle}>
                Comece a usar o DigiAgroNext
            </Text>

            <View style={styles.roleRow}>
                {([
                    ['producer', 'Produtor'],
                    ['buyer', 'Comprador'],
                    ['supplier', 'Fornecedor'],
                ] as [UserRole, string][]).map(([value, label]) => (
                    <TouchableOpacity
                        key={value}
                        style={[styles.roleOption, role === value && styles.roleOptionActive]}
                        onPress={() => setRole(value)}
                        accessibilityRole="radio"
                        accessibilityState={{ selected: role === value }}
                    >
                        <Text style={[styles.roleText, role === value && styles.roleTextActive]}>{label}</Text>
                    </TouchableOpacity>
                ))}
            </View>

            <TextInput
                style={styles.input}
                placeholder="Nome"
                value={name}
                onChangeText={setName}
            />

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

            <TextInput
                style={styles.input}
                placeholder="Confirmar senha"
                secureTextEntry
                value={confirmPassword}
                onChangeText={setConfirmPassword}
            />

            <TouchableOpacity
                style={styles.button}
                onPress={handleRegister}
                disabled={loading}
            >
                <Text style={styles.buttonText}>
                    {loading
                        ? 'Criando conta...'
                        : 'Criar conta'}
                </Text>
            </TouchableOpacity>

            <TouchableOpacity
                onPress={() => navigation.goBack()}
            >
                <Text style={styles.loginLink}>
                    Já tenho uma conta
                </Text>
            </TouchableOpacity>
        </View>
    );
};

const styles = StyleSheet.create({
    roleRow: {
        flexDirection: 'row',
        gap: 8,
        marginBottom: 12,
    },

    roleOption: {
        flex: 1,
        borderWidth: 1,
        borderColor: '#2E7D32',
        borderRadius: 8,
        paddingVertical: 10,
        alignItems: 'center',
    },

    roleOptionActive: {
        backgroundColor: '#2E7D32',
    },

    roleText: {
        color: '#2E7D32',
        fontWeight: '600',
    },

    roleTextActive: {
        color: '#fff',
    },

    container: {
        flex: 1,
        justifyContent: 'center',
        paddingHorizontal: 24,
    },

    title: {
        fontSize: 30,
        fontWeight: '700',
        textAlign: 'center',
        marginBottom: 8,
    },

    subtitle: {
        fontSize: 17,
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

    loginLink: {
        textAlign: 'center',
        fontWeight: '700',
        color: '#2E7D32',
    },
});

export default RegisterScreen;