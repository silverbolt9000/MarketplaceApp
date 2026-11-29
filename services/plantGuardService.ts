import { api } from './middleware/api';

export interface PlantPrediction {
    class: string;
    confidence: number;
}

export interface PlantAnalysisResult {
    analysisId: string;
    plantType: string;
    diagnosis: string;
    confidence: number;
    confidencePercentage: string;
    allPredictions: PlantPrediction[];
    timestamp: string;
    detectedPlantType?: string;
}

export const PLANT_LABEL: Record<string, string> = {
    tomato: 'Tomate',
    corn: 'Milho',
    apple: 'Maçã',
    potato: 'Batata',
};

export const getSupportedPlants = async (): Promise<string[]> => {
    const { data } = await api.get('/analysis/plants', { timeout: 60000 });
    return data.available ?? [];
};

/** Envia a foto para análise. plantType = 'auto' testa todos os modelos. */
export const analyzePlant = async (imageUri: string, plantType: string, farmId?: string): Promise<PlantAnalysisResult> => {
    const formData = new FormData();
    formData.append('image', { uri: imageUri, type: 'image/jpeg', name: 'plant.jpg' } as any);
    if (farmId) formData.append('farmId', farmId);

    const path = plantType === 'auto' ? '/analysis/analyze' : `/analysis/analyze/${plantType}`;
    const { data } = await api.post(path, formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
        // Envia o FormData como está (o axios 1.x tenta serializar e quebra o upload no RN)
        transformRequest: (body) => body,
        timeout: 90000, // a primeira análise carrega os modelos e demora mais
    });
    return data;
};

export const getAnalysisHistory = async () => {
    const { data } = await api.get('/analysis/history');
    return data;
};
