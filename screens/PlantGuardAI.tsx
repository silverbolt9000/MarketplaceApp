import React, { useEffect, useState, useRef } from 'react';
import { View, Text, TouchableOpacity, ActivityIndicator, Alert } from 'react-native';
import { Camera, useCameraDevice } from 'react-native-vision-camera';
import NetInfo from '@react-native-community/netinfo';
import RNFS from 'react-native-fs';
import * as Haptics from 'react-native-haptic-feedback';
import { styles } from '../styles/PlantGuardAIStyles';

const API_URL = 'http://SEU_IP_LOCAL:5000/analyze'; // ajuste para seu backend

const PlantGuardAI: React.FC = () => {
    const [hasPermission, setHasPermission] = useState(false);
    const [loading, setLoading] = useState(false);
    const [queue, setQueue] = useState<string[]>([]);
    const [result, setResult] = useState<any>(null);
    const cameraRef = useRef<Camera>(null);
    const device = useCameraDevice('back');

    // Permissões
    useEffect(() => {
        (async () => {
            const status = await Camera.requestCameraPermission();
            // normalize permission check for both Android ('granted') and iOS ('authorized')
            setHasPermission(['authorized', 'granted'].includes(status as any));
        })();
    }, []);

    // Monitora reconexão de rede
    useEffect(() => {
        const unsubscribe = NetInfo.addEventListener(async (state) => {
            if (state.isConnected && queue.length > 0) {
                await processQueue();
            }
        });
        return () => unsubscribe();
    }, [queue]);

    // Função principal: capturar e processar imagem
    const handleCapture = async () => {
        if (!cameraRef.current || !device) return;
        setLoading(true);

        try {
            const photo = await cameraRef.current.takePhoto({
                flash: 'off',
                enableShutterSound: true,
            });

            const localPath = `file://${photo.path}`;
            const isConnected = (await NetInfo.fetch()).isConnected;

            // Feedback vibratório
            Haptics.trigger('impactMedium');

            if (isConnected) {
                await sendToAPI(localPath);
            } else {
                // Salva na fila local
                const queuedPath = `${RNFS.DocumentDirectoryPath}/queued_${Date.now()}.jpg`;
                await RNFS.copyFile(localPath, queuedPath);
                setQueue((prev) => [...prev, queuedPath]);
                Alert.alert('Sem conexão', 'Foto salva. Será enviada automaticamente quando o sinal voltar.');
            }
        } catch (error) {
            console.error(error);
            Alert.alert('Erro', 'Não foi possível capturar ou processar a imagem.');
        } finally {
            setLoading(false);
        }
    };

    // Envio da imagem para o backend
    const sendToAPI = async (filePath: string) => {
        try {
            const formData = new FormData();
            formData.append('image', {
                uri: filePath,
                name: 'plant.jpg',
                type: 'image/jpeg',
            } as any);

            const response = await fetch(API_URL, {
                method: 'POST',
                body: formData,
                headers: { 'Content-Type': 'multipart/form-data' },
            });

            const data = await response.json();
            setResult(data);
            Haptics.trigger('notificationSuccess');
        } catch (error) {
            console.error('Erro ao enviar:', error);
            Alert.alert('Erro de conexão', 'Não foi possível enviar a imagem.');
        }
    };

    // Processa fila de fotos quando voltar a internet
    const processQueue = async () => {
        if (queue.length === 0) return;
        Alert.alert('Conexão restaurada', 'Enviando análises pendentes...');
        for (const filePath of queue) {
            await sendToAPI(`file://${filePath}`);
            await RNFS.unlink(filePath);
        }
        setQueue([]);
    };

    if (!device) {
        return <View style={styles.container}><Text>Carregando câmera...</Text></View>;
    }

    if (!hasPermission) {
        return (
            <View style={styles.container}>
                <Text>Permissão negada. Vá nas configurações e permita o uso da câmera.</Text>
            </View>
        );
    }

    return (
        <View style={styles.container}>
            <Camera
                ref={cameraRef}
                style={styles.camera}
                device={device}
                isActive={!loading}
                photo={true}
            />

            <View style={styles.controls}>
                <TouchableOpacity
                    style={[styles.captureButton, loading && { opacity: 0.6 }]}
                    onPress={handleCapture}
                    disabled={loading}
                >
                    {loading ? (
                        <ActivityIndicator color="#fff" />
                    ) : (
                        <Text style={styles.buttonText}>Analisar Planta</Text>
                    )}
                </TouchableOpacity>
            </View>

            {result && (
                <View style={styles.resultBox}>
                    <Text style={styles.resultText}>
                        Planta: {result?.plant || 'Desconhecida'}
                    </Text>
                    {result?.confidence && (
                        <Text style={styles.resultConfidence}>
                            Confiança: {(result.confidence * 100).toFixed(1)}%
                        </Text>
                    )}
                </View>
            )}
        </View>
    );
};

export default PlantGuardAI;
