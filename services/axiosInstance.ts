import axios from 'axios';

const BASE_URL = import.meta.env.VITE_API_BASE_URL || '/api';

const axiosInstance = axios.create({
    baseURL: BASE_URL,
    timeout: 10000, // ← 10 second timeout — prevents infinite loading spinners
    headers: {
        'Content-Type': 'application/json',
    },
});

// ── Request Interceptor ─────────────────────────────────────────────────────
axiosInstance.interceptors.request.use(
    (config) => {
        const token = localStorage.getItem('token');
        if (token) {
            config.headers.Authorization = `Bearer ${token}`;
        }
        return config;
    },
    (error) => Promise.reject(error)
);

// ── Response Interceptor ────────────────────────────────────────────────────
axiosInstance.interceptors.response.use(
    (response) => {
        // If the backend returned our standardized ApiResponse wrapper,
        // unwrap the data payload so frontend components get what they expect.
        if (response.data && response.data.success !== undefined && response.data.data !== undefined) {
            return {
                ...response,
                data: response.data.data,
                message: response.data.message
            };
        }
        return response;
    },
    async (error) => {
        const { response } = error;

        // Network error or timeout — don't redirect, just reject so components
        // can show their own error state instead of spinning forever
        if (!response) {
            return Promise.reject(error);
        }

        if (response?.status === 401) {
            localStorage.removeItem('token');
            localStorage.removeItem('refreshToken');
            localStorage.removeItem('auth_user');
            const { toast } = await import('react-hot-toast');
            toast.error('Session expired. Please log in again.');
            window.location.href = '/#/login';
        }

        return Promise.reject(error);
    }
);

export default axiosInstance;
