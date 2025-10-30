// src/services/mongodb-api-connection.ts
import axios from 'axios';
import { Product } from '../../models/Product';
import { Supplier } from '../../models/Supplier';

// URL base da API
export const API_BASE_URL = 'http://192.168.1.35:5000/api'; // Substitua pela URL da sua API

// Função para buscar produtos
export const getAllProducts = async () => {
    try {
        const response = await axios.get(`${API_BASE_URL}/products`);
        if (!response.data.products || !Array.isArray(response.data.products)) {
            throw new Error('Resposta da API não contém um array de produtos');
        }
        return response.data.products; // Retorna apenas o array de produtos
    } catch (error) {
        console.error('Erro ao buscar produtos:', error);
        throw error;
    }
};

//função para buscar produto único
export const getProduct = async (id: string) => {
    try {
        const response = await axios.get(`${API_BASE_URL}/products/${id}`);
        console.log('Resposta da API:', response.data); // Depuração
        return response.data;
    } catch (error) {
        console.error('Erro ao buscar produto:', error);
        throw error;
    }
};

//função para criar um novo produto
export const createProduct = async (product: Product) => {
    try {
        const response = await axios.post(`${API_BASE_URL}/products`, product);
        return response.data;
    } catch (error) {
        console.error('Erro ao criar produto:', error);
        throw error;
    }
}

//função para buscar fornecedor por ID
export const getSupplierById = async (id: string) => {
    try {
        const response = await axios.get(`${API_BASE_URL}/suppliers/${id}`);
        console.log('Resposta da API:', response.data); // Depuração
        return response.data; // Retorna os detalhes do fornecedor
    } catch (error) {
        console.error('Erro ao buscar fornecedor:', error);
        throw error;
    }
};

// Função para buscar fornecedores
export const getSuppliers = async () => {
    try {
        const response = await axios.get(`${API_BASE_URL}/suppliers`);

        // Verifique se a resposta contém a chave 'suppliers' e se é um array
        if (!response.data.suppliers || !Array.isArray(response.data.suppliers)) {
            throw new Error('Resposta da API não contém um array de fornecedores');
        }

        return response.data.suppliers; // Retorna o array de fornecedores
    } catch (error) {
        console.error('Erro ao buscar fornecedores:', error);
        throw error;
    }
};

//função pra criar um novo fornecedor

export const createSupplier = async (supplier: Supplier) => {
    try {
        const response = await axios.post(`${API_BASE_URL}/suppliers`, supplier);
        return response.data;
    } catch (error) {
        console.error('Erro ao criar fornecedor:', error);
        throw error;
    }
}

//Função pra atualizar um fornecedor
export const updateSupplier = async (supplier: Supplier) => {
    try {
        const response = await axios.put(`${API_BASE_URL}/suppliers/${supplier.id}`, supplier);
        return response.data;
    } catch (error) {
        console.error('Erro ao atualizar fornecedor:', error);
        throw error;
    }
}

//função para buscar pedidos
export const getOrders = async () => {
    try {
        const response = await axios.get(`${API_BASE_URL}/orders`);
        return response.data;
    } catch (error) {
        console.error('Erro ao buscar pedidos:', error);
        throw error;
    }
};
//função para buscar pedido único
export const getOrder = async (id: string) => {
    try {
        const response = await axios.get(`${API_BASE_URL}/orders/${id}`);
        return response.data;
    } catch (error) {
        console.error('Erro ao buscar pedido:', error);
        throw error;
    }
};
//função para buscar os produtos rastreaveis

export const getTraceableProducts = async () => {
    try {
        const response = await axios.get(`${API_BASE_URL}/trace`);
        return response.data;
    } catch (error) {
        console.error('Erro ao buscar produtos rastreáveis:', error);
        throw error;
    }
};

export const getFarmData = async () => {
    try {
        const response = await axios.get(`${API_BASE_URL}/farm`);
        return response.data;
    } catch (error) {
        console.error('Erro ao buscar dados da fazenda:', error);
        throw error;
    }
}
//função para criar um novo pedido
//função para atualizar um pedido
//função para deletar um pedidos

// Lista de produtos com paginação