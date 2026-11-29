import { api } from './middleware/api';

export type UploadFolder = 'products' | 'traceability' | 'farms' | 'suppliers' | 'misc';

/** Envia uma foto do aparelho e devolve a URL relativa salva no servidor (/uploads/...). */
export const uploadImage = async (uri: string, folder: UploadFolder = 'misc', mimeType = 'image/jpeg'): Promise<string> => {
    const form = new FormData();
    form.append('image', { uri, type: mimeType, name: `foto.${mimeType.split('/')[1] || 'jpg'}` } as any);
    form.append('folder', folder);
    const { data } = await api.post('/uploads/image', form, {
        headers: { 'Content-Type': 'multipart/form-data' },
        transformRequest: (body) => body,
        timeout: 60000,
    });
    return data.url;
};
