import axios from 'axios';

export const api = axios.create({
    baseURL: 'http://192.168.1.34:5000/api',
    timeout: 5000,
});

export default api;
