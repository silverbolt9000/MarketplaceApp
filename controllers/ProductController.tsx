import axios from 'axios';
import { API_BASE_URL } from '../services/middleware/mongodb-api-connections';

const API_URL = API_BASE_URL

export const getAllProducts = async () => {
    const response = await axios.get(`${API_URL}/products`);
    return response.data;
};
