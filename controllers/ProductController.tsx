import axios from 'axios';
import api from '../services/middleware/api'

const API_URL = api.defaults.baseURL;

export const getAllProducts = async () => {
    const response = await axios.get(`${API_URL}/products`);
    return response.data;
};
