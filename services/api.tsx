import axios from 'axios';

export const api = axios.create({
    baseURL: 'http://10.0.2.2:5000/api', // substitua pelo seu IP local ou domínio se em produção
});
