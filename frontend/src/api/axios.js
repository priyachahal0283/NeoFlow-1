import axios from 'axios';

const api = axios.create({
    baseURL: 'https://neoflow-1.onrender.com/', // Backend URL
    // changed for docker earlier localhost x
});

// Interceptor to add token to headers
api.interceptors.request.use(
    (config) => {
        const token = localStorage.getItem('token');
        if (token) {
            config.headers.Authorization = `Bearer ${token}`;
        }
        return config;
    },
    (error) => {
        return Promise.reject(error);
    }
);

export default api;
