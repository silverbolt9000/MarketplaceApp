import React, { useEffect, useState, useRef } from 'react';
import { View, Text, TouchableOpacity, ActivityIndicator, Alert, ScrollView } from 'react-native';
import { Camera, useCameraDevice } from 'react-native-vision-camera';
import { useIsFocused } from '@react-navigation/native';
import NetInfo from '@react-native-community/netinfo';
import RNFS from 'react-native-fs';
import * as Haptics from 'react-native-haptic-feedback';
import { launchImageLibrary } from 'react-native-image-picker';
import { Chip } from 'react-native-paper';
import { styles } from '../styles/PlantGuardAIStyles';
import {
    analyzePlant, getSupportedPlants, PLANT_LABEL, PlantAnalysisResult,
} from '../services/plantGuardService';
import { getErrorMessage, isNetworkError } from '../services/middleware/api';

const DEFAULT_PLANTS = ['tomato', 'corn', 'apple', 'potato'];

const PlantGuardAI: React.FC = () => {
    const [hasPermission, setHasPermission] = useState(false);
    const [capturing, setCapturing] = useState(false); // tirando a foto
    const [analyzing, setAnalyzing] = useState(false); // aguardando o servidor
    const [queue, setQueue] = useState<string[]>([]);
    const [result, setResult] = useState<PlantAnalysisResult | null>(null);
    const [plants, setPlants] = useState<string[]>(DEFAULT_PLANTS);
    const [plantType, setPlantType] = useState<string>('tomato');
    const cameraRef = useRef<Camera>(null);
    const device = useCameraDevice('back');
    const isFocused = useIsFocused();
    const busy = capturing || analyzing;

    // Permissão da câmera
    useEffect(() => {
        (async () => {
            const status = await Camera.requestCameraPermission();
            setHasPermission(['authorized', 'granted'].includes(status as any));
        })();
    }, []);

    // Culturas disponíveis no servidor
    useEffect(() => {
        getSupportedPlants()
            .then((list) => { if (list.length) setPlants(list); })
            .catch(() => undefined);
    }, []);

    // Envia as fotos guardadas quando a internet voltar
    useEffect(() => {
        const unsubscribe = NetInfo.addEventListener(async (state) => {
            if (state.isConnected && queue.length > 0 && !analyzing) {
                await processQueue();
            }
        });
        return () => unsubscribe();
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [queue, analyzing]);

    // Envio da imagem para o backend (rota autenticada /analysis/analyze/:plantType)
    const sendToAPI = async (fileUri: string, queueOnNetworkError = true) => {
        setAnalyzing(true);
        try {
            const data = await analyzePlant(fileUri, plantType);
            setResult(data);
            Haptics.trigger('notificationSuccess');
            return true;
        } catch (error) {
            if (queueOnNetworkError && isNetworkError(error)) {
                await enqueue(fileUri);
                Alert.alert('Sem conexão com o servidor', 'A foto foi guardada e será enviada quando a conexão voltar.');
            } else {
                Alert.alert('Erro na análise', getErrorMessage(error, 'Não foi possível analisar a imagem.'));
            }
            return false;
        } finally {
            setAnalyzing(false);
        }
    };

    const enqueue = async (fileUri: string) => {
        const queuedPath = `${RNFS.DocumentDirectoryPath}/queued_${Date.now()}.jpg`;
        await RNFS.copyFile(fileUri.replace('file://', ''), queuedPath);
        setQueue((prev) => [...prev, queuedPath]);
    };

    // Tira a foto com a câmera. A câmera precisa continuar ativa durante a captura
    // (antes ela era desligada ao iniciar, o que gerava "camera closed").
    const handleCapture = async () => {
        if (!cameraRef.current || !device || busy) return;
        setCapturing(true);
        let photoUri: string;
        try {
            const photo = await cameraRef.current.takePhoto({ flash: 'off', enableShutterSound: true });
            photoUri = photo.path.startsWith('file://') ? photo.path : `file://${photo.path}`;
            Haptics.trigger('impactMedium');
        } catch (error: any) {
            console.log('Falha ao capturar foto:', error?.code, error?.message);
            Alert.alert('Erro na câmera', `Não foi possível tirar a foto.${error?.message ? `\n(${error.message})` : ''}`);
            return;
        } finally {
            setCapturing(false);
        }

        const isConnected = (await NetInfo.fetch()).isConnected;
        if (isConnected) {
            await sendToAPI(photoUri);
        } else {
            await enqueue(photoUri);
            Alert.alert('Sem conexão', 'Foto salva. Será enviada automaticamente quando o sinal voltar.');
        }
    };

    // Alternativa à câmera (útil no emulador): escolher uma foto da galeria
    const handlePickFromGallery = async () => {
        if (busy) return;
        const response = await launchImageLibrary({ mediaType: 'photo', quality: 0.8, selectionLimit: 1 });
        const uri = response.assets?.[0]?.uri;
        if (response.didCancel || !uri) return;
        if (response.errorMessage) {
            Alert.alert('Erro', response.errorMessage);
            return;
        }
        await sendToAPI(uri, false);
    };

    // Processa fila de fotos quando voltar a internet
    const processQueue = async () => {
        if (queue.length === 0) return;
        const pending = [...queue];
        setQueue([]);
        for (const filePath of pending) {
            const sent = await sendToAPI(`file://${filePath}`, false);
            if (sent) await RNFS.unlink(filePath).catch(() => undefined);
            else setQueue((prev) => [...prev, filePath]);
        }
    };

    if (!hasPermission || !device) {
        return (
            <View style={styles.container}>
                <Text style={{ color: '#fff', textAlign: 'center', padding: 24 }}>
                    {!hasPermission
                        ? 'Permissão da câmera negada. Você ainda pode analisar uma foto da galeria.'
                        : 'Câmera não encontrada neste aparelho.'}
                </Text>
                <TouchableOpacity style={styles.captureButton} onPress={handlePickFromGallery} disabled={busy}>
                    {analyzing ? <ActivityIndicator color="#fff" /> : <Text style={styles.buttonText}>Escolher da galeria</Text>}
                </TouchableOpacity>
            </View>
        );
    }

    return (
        <View style={styles.container}>
            <Camera
                ref={cameraRef}
                style={styles.camera}
                device={device}
                isActive={isFocused}
                photo={true}
                onError={(e) => console.log('Câmera:', e.code, e.message)}
            />

            <ScrollView horizontal style={{ position: 'absolute', top: 8, left: 0, right: 0 }}
                contentContainerStyle={{ gap: 6, paddingHorizontal: 8 }}>
                {plants.map((p) => (
                    <Chip key={p} selected={plantType === p} onPress={() => setPlantType(p)} compact>
                        {PLANT_LABEL[p] ?? p}
                    </Chip>
                ))}
            </ScrollView>

            <View style={[styles.controls, { flexDirection: 'row', gap: 12, alignItems: 'center' }]}>
                <TouchableOpacity
                    style={[styles.captureButton, { paddingHorizontal: 18, backgroundColor: '#1976D2' }, busy && { opacity: 0.6 }]}
                    onPress={handlePickFromGallery}
                    disabled={busy}
                >
                    <Text style={[styles.buttonText, { fontSize: 14 }]}>Galeria</Text>
                </TouchableOpacity>
                <TouchableOpacity
                    style={[styles.captureButton, busy && { opacity: 0.6 }]}
                    onPress={handleCapture}
                    disabled={busy}
                >
                    {busy ? (
                        <ActivityIndicator color="#fff" />
                    ) : (
                        <Text style={styles.buttonText}>Analisar Planta</Text>
                    )}
                </TouchableOpacity>
            </View>

            {analyzing && (
                <View style={[styles.resultBox, { top: 56 }]}>
                    <Text style={styles.resultConfidence}>Analisando… a primeira análise pode levar até 1 minuto.</Text>
                </View>
            )}

            {result && !analyzing && (
                <View style={[styles.resultBox, { top: 56 }]}>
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

            {queue.length > 0 && (
                <View style={[styles.resultBox, { top: undefined, bottom: 110 }]}>
                    <Text style={styles.resultConfidence}>{queue.length} foto(s) aguardando conexão</Text>
                </View>
            )}
        </View>
    );
};

export default PlantGuardAI;
