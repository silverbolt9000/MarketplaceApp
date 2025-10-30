// PlantGuardianMiddleware.tsx
import axios from 'axios';

export const API_URL = __DEV__
  ? 'http://192.168.1.35:5000'  // ⚠️ SEM /api no final
  : 'https://sua-api.com';

// ⚠️ CORREÇÃO: Endpoints corretos baseados no nosso backend
export const checkPlantGuardianStatus = async () => {
  try {
    const response = await axios.get(`${API_URL}/api/analysis/status`);
    return response.data;
  } catch (error) {
    console.error('Erro ao verificar status do PlantGuardian:', error);
    throw error;
  }
};

// ⚠️ CORREÇÃO: Análise específica por tipo de planta
export const analyzePlantImage = async (plantType: string, imageUri: string) => {
  try {
    const formData = new FormData();

    // Converte a URI da imagem para FormData
    formData.append('image', {
      uri: imageUri,
      type: 'image/jpeg',
      name: 'plant.jpg'
    } as any);

    const response = await axios.post(
      `${API_URL}/api/analysis/analyze/${plantType}`,
      formData,
      {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
        timeout: 30000, // 30 segundos timeout
      }
    );

    return response.data;
  } catch (error: any) {
    console.error('Erro ao analisar imagem da planta:', error);

    // Tratamento de erro mais detalhado
    if (error.response) {
      throw new Error(error.response.data.error || 'Erro no servidor');
    } else if (error.request) {
      throw new Error('Não foi possível conectar ao servidor');
    } else {
      throw new Error('Erro ao processar a requisição');
    }
  }
};

// ⚠️ CORREÇÃO: Análise automática (usa todos os modelos)
export const analyzePlantImageGeneric = async (imageUri: string) => {
  try {
    const formData = new FormData();

    formData.append('image', {
      uri: imageUri,
      type: 'image/jpeg',
      name: 'plant.jpg'
    } as any);

    const response = await axios.post(
      `${API_URL}/api/analysis/analyze`,
      formData,
      {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
        timeout: 30000,
      }
    );

    return response.data;
  } catch (error: any) {
    console.error('Erro ao analisar imagem da planta:', error);

    if (error.response) {
      throw new Error(error.response.data.error || 'Erro no servidor');
    } else if (error.request) {
      throw new Error('Não foi possível conectar ao servidor');
    } else {
      throw new Error('Erro ao processar a requisição');
    }
  }
};

// ⚠️ CORREÇÃO: Lista de plantas disponíveis
export const getSupportedPlants = async () => {
  try {
    const response = await axios.get(`${API_URL}/api/analysis/plants`);
    return response.data;
  } catch (error) {
    console.error('Erro ao obter plantas suportadas:', error);

    // Fallback caso a rota não exista
    return {
      available: ['tomato', 'corn', 'apple'],
      description: 'Use /analyze for auto-detection or /analyze/:plantType for specific analysis'
    };
  }
};

// ⚠️ NOVO: Função para testar a conexão
export const testConnection = async () => {
  try {
    const response = await axios.get(`${API_URL}/health`, { timeout: 5000 });
    return { success: true, data: response.data };
  } catch (error) {
    return {
      success: false,
      error: 'Não foi possível conectar ao servidor. Verifique se o backend está rodando.'
    };
  }
};