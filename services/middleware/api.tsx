import axios from 'axios';

export const api = axios.create({
    baseURL: 'http://10.0.2.2:5000/api',
    timeout: 5000,
    headers: {
        'Content-Type': 'application/json',
    },
});

export default api;
