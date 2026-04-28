import axiosInstance from './axiosInstance';

export interface UserDto {
    id?: string | number;
    name: string;
    email: string;
    role: 'ADMIN' | 'RESEARCHER' | string;
    password?: string;
    createdAt?: string;
}

export const userApi = {
    getAll: async (): Promise<UserDto[]> => {
        const res = await axiosInstance.get('/users');
        return res.data.data;
    },

    getById: async (id: string | number): Promise<UserDto> => {
        const res = await axiosInstance.get(`/users/${id}`);
        return res.data.data;
    },

    create: async (user: UserDto): Promise<UserDto> => {
        const res = await axiosInstance.post('/users', user);
        return res.data.data;
    },

    update: async (id: string | number, user: UserDto): Promise<UserDto> => {
        const res = await axiosInstance.put(`/users/${id}`, user);
        return res.data.data;
    },

    delete: async (id: string | number): Promise<void> => {
        await axiosInstance.delete(`/users/${id}`);
    },
};
