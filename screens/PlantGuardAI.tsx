import React, { useEffect, useState, useRef } from 'react';
import { View, Text, TouchableOpacity, ActivityIndicator, Alert } from 'react-native';
import { Camera, useCameraDevice } from 'react-native-vision-camera';
import NetInfo from '@react-native-community/netinfo';
import RNFS from 'react-native-fs';
import * as Haptics from 'react-native-haptic-feedback';
import { Chip } from 'react-native-paper';
import { styles } from '../styles/PlantGuardAIStyles';
import {
    analyzePlant, getSupportedPlants, PLANT_LABEL, PlantAnalysisResult,
} from '../services/plantGuardService';
import { getErrorMessage } from '../services/middleware/api';

const DEFAULT_PLANTS = ['tomato', 'corn', 'apple', 'potato'];

const PlantGuardAI: React.FC = () => {
    const [hasPermission, setHasPermission] = useState(false);
    const [loading, setLoading] = useState(false);
    const [queue, setQueue] = useState<string[]>([]);
    const [result, setResult] = useState<PlantAnalysisResult | null>(null);
    const [plants, setPlants] = useState<string[]>(DEFAULT_PLANTS);
    const [plantType, setPlantType] = useState<string>('tomato');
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

    // Culturas disponíveis no servidor
    useEffect(() => {
        getSupportedPlants()
            .then((list) => { if (list.length) setPlants(list); })
            .catch(() => undefined);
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

    // Envio da imagem para o backend (rota autenticada /analysis/analyze/:plantType)
    const sendToAPI = async (filePath: string) => {
        try {
            const data = await analyzePlant(filePath, plantType);
            setResult(data);
            Haptics.trigger('notificationSuccess');
        } catch (error) {
            console.error('Erro ao enviar:', error);
            Alert.alert('Erro na análise', getErrorMessage(error, 'Não foi possível enviar a imagem.'));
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

            <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 6, padding: 8 }}>
                {plants.map((p) => (
                    <Chip key={p} selected={plantType === p} onPress={() => setPlantType(p)} compact>
                        {PLANT_LABEL[p] ?? p}
                    </Chip>
                ))}
            </View>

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
                        {PLANT_LABEL[result.plantType] ?? result.plantType}: {result.diagnosis}
                    </Text>
                    <Text style={styles.resultConfidence}>
                        Confiança: {(result.confidence * 100).toFixed(1)}%
                    </Text>
                    {result.allPredictions.slice(1, 3).map((p) => (
                        <Text key={p.class} style={styles.resultConfidence}>
                            {p.class}: {(p.confidence * 100).toFixed(1)}%
                        </Text>
                    ))}
                    <Text style={[styles.resultConfidence, { fontSize: 11, marginTop: 4 }]}>
                        Resultado indicativo. Confirme com um agrônomo antes de aplicar defensivos.
                    </Text>
                </View>
            )}
        </View>
    );
};

export default PlantGuardAI;
