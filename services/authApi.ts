import axiosInstance from './axiosInstance';
import { AuthResponse } from '../types';

export const authApi = {
    login: async (email: string, password: string): Promise<AuthResponse> => {
        const res = await axiosInstance.post('/auth/login', { email, password });
        return res.data;
    },

    register: async (
        name: string,
        email: string,
        password: string,
        role: string
    ): Promise<AuthResponse> => {
        const res = await axiosInstance.post('/auth/register', { name, email, password, role });
        return res.data;
    },

    refresh: async (refreshToken: string): Promise<AuthResponse> => {
        const res = await axiosInstance.post('/auth/refresh', { refreshToken });
        return res.data;
    },
};
