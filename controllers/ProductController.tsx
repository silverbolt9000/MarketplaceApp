import axios from 'axios';

const API_URL = 'http://192.168.9.101:5000/api'; // ajuste aqui

export const getAllProducts = async () => {
    const response = await axios.get(`${API_URL}/trace`);
    return response.data;
};
