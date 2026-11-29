import React, { useState } from 'react';
import { ActivityIndicator, Alert, Image, StyleSheet, View } from 'react-native';
import { Button, Text } from 'react-native-paper';
import { Asset, launchCamera, launchImageLibrary } from 'react-native-image-picker';
import { uploadImage, UploadFolder } from '../services/uploadService';
import { getErrorMessage } from '../services/middleware/api';
import { resolveImageUrl } from '../utils/imageUrl';

interface Props {
    label?: string;
    value?: string; // URL já salva (/uploads/... ou https://...)
    onChange: (url: string | undefined) => void;
    folder?: UploadFolder;
}

/** Campo de foto: tira com a câmera ou escolhe da galeria, envia e devolve a URL. */
export default function ImagePickerField({ label = 'Foto', value, onChange, folder = 'misc' }: Props) {
    const [uploading, setUploading] = useState(false);

    const handleAsset = async (asset?: Asset) => {
        if (!asset?.uri) return;
        setUploading(true);
        try {
            const url = await uploadImage(asset.uri, folder, asset.type || 'image/jpeg');
            onChange(url);
        } catch (e) {
            Alert.alert('Erro ao enviar a foto', getErrorMessage(e));
        } finally {
            setUploading(false);
        }
    };

    const fromGallery = async () => {
        const r = await launchImageLibrary({ mediaType: 'photo', quality: 0.8, selectionLimit: 1 });
        if (r.errorMessage) Alert.alert('Erro', r.errorMessage);
        else if (!r.didCancel) await handleAsset(r.assets?.[0]);
    };

    const fromCamera = async () => {
        const r = await launchCamera({ mediaType: 'photo', quality: 0.8, saveToPhotos: false });
        if (r.errorCode === 'camera_unavailable') Alert.alert('Câmera', 'Câmera indisponível neste aparelho.');
        else if (r.errorMessage) Alert.alert('Erro', r.errorMessage);
        else if (!r.didCancel) await handleAsset(r.assets?.[0]);
    };

    const preview = resolveImageUrl(value);

    return (
        <View style={styles.wrap}>
            <Text style={styles.label}>{label}</Text>
            {preview ? <Image source={{ uri: preview }} style={styles.preview} /> : null}
            {uploading ? (
                <View style={styles.row}><ActivityIndicator /><Text> Enviando foto…</Text></View>
            ) : (
                <View style={styles.row}>
                    <Button icon="camera" mode="outlined" compact onPress={fromCamera}>Câmera</Button>
                    <Button icon="image" mode="outlined" compact onPress={fromGallery}>Galeria</Button>
                    {preview ? <Button icon="delete" compact textColor="#C62828" onPress={() => onChange(undefined)}>Remover</Button> : null}
                </View>
            )}
        </View>
    );
}

const styles = StyleSheet.create({
    wrap: { marginVertical: 6 },
    label: { fontWeight: 'bold', marginBottom: 6 },
    preview: { width: '100%', height: 180, borderRadius: 10, marginBottom: 8, backgroundColor: '#eee' },
    row: { flexDirection: 'row', gap: 8, alignItems: 'center', flexWrap: 'wrap' },
});
