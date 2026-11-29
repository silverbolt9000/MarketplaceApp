/**
 * Notificações push (Firebase Cloud Messaging).
 *
 * Funciona só quando o app foi compilado com android/app/google-services.json.
 * Sem ele, todas as funções viram "não faz nada", e o app segue com a central de notificações
 * (que consulta o servidor a cada 30 s).
 */
import { Alert, PermissionsAndroid, Platform, ToastAndroid } from 'react-native';
import { getApps } from '@react-native-firebase/app';
import messaging, { FirebaseMessagingTypes } from '@react-native-firebase/messaging';
import { api } from './middleware/api';

export interface PushData {
    kind?: 'order' | 'alert' | 'product' | 'lot';
    id?: string;
    notificationId?: string;
}

const isConfigured = () => {
    try {
        return getApps().length > 0;
    } catch {
        return false;
    }
};

let currentToken: string | null = null;
let unsubscribers: (() => void)[] = [];

async function askPermission(): Promise<boolean> {
    if (Platform.OS === 'android') {
        if (Platform.Version >= 33) {
            const result = await PermissionsAndroid.request(PermissionsAndroid.PERMISSIONS.POST_NOTIFICATIONS);
            return result === PermissionsAndroid.RESULTS.GRANTED;
        }
        return true;
    }
    const status = await messaging().requestPermission();
    return status === messaging.AuthorizationStatus.AUTHORIZED || status === messaging.AuthorizationStatus.PROVISIONAL;
}

async function sendTokenToServer(token: string) {
    await api.post('/auth/push-token', { token, platform: Platform.OS === 'ios' ? 'ios' : 'android' });
    currentToken = token;
}

/**
 * Chamar depois do login (e ao restaurar a sessão).
 * - pede permissão, registra o token no servidor e acompanha a renovação do token;
 * - onForeground: chamado quando chega push com o app aberto (atualizar contador etc.);
 * - onOpen: chamado quando o usuário toca na notificação (abrir pedido etc.).
 */
export async function startPush(onForeground: (data: PushData) => void, onOpen: (data: PushData) => void) {
    if (!isConfigured()) {
        console.log('Push desativado: app compilado sem google-services.json.');
        return;
    }
    stopPushListeners();
    try {
        if (!(await askPermission())) return;
        await messaging().registerDeviceForRemoteMessages().catch(() => undefined);
        await sendTokenToServer(await messaging().getToken());

        unsubscribers.push(messaging().onTokenRefresh((t) => { sendTokenToServer(t).catch(() => undefined); }));

        // App aberto: o sistema não mostra a notificação, então avisamos dentro do app
        unsubscribers.push(messaging().onMessage(async (msg: FirebaseMessagingTypes.RemoteMessage) => {
            const title = msg.notification?.title ?? 'DigiAgroNext';
            const body = msg.notification?.body ?? '';
            if (Platform.OS === 'android') ToastAndroid.show(`${title}\n${body}`, ToastAndroid.LONG);
            else Alert.alert(title, body);
            onForeground((msg.data ?? {}) as PushData);
        }));

        // Toque na notificação com o app em segundo plano
        unsubscribers.push(messaging().onNotificationOpenedApp((msg) => onOpen((msg.data ?? {}) as PushData)));

        // Toque na notificação com o app fechado
        const initial = await messaging().getInitialNotification();
        if (initial) onOpen((initial.data ?? {}) as PushData);
    } catch (error: any) {
        console.log('Não foi possível ativar o push:', error?.message);
    }
}

export function stopPushListeners() {
    unsubscribers.forEach((u) => u());
    unsubscribers = [];
}

/** Chamar no logout (antes de apagar o token de sessão) */
export async function stopPush() {
    stopPushListeners();
    if (!isConfigured()) return;
    // Zera antes de chamar a API: se a sessão já expirou (401), o logout automático
    // chama stopPush de novo e não pode entrar em laço.
    const token = currentToken;
    currentToken = null;
    try {
        if (token) await api.delete('/auth/push-token', { data: { token } });
    } catch {
        // sessão já expirada: o servidor limpa o token quando o envio falhar
    }
    try {
        await messaging().deleteToken();
    } catch {
        // ignora
    }
}

/** Registrado no index.js: mensagens recebidas com o app em segundo plano/fechado. */
export function registerBackgroundHandler() {
    if (!isConfigured()) return;
    messaging().setBackgroundMessageHandler(async () => {
        // O sistema já exibe a notificação; nada a fazer aqui por enquanto.
    });
}
