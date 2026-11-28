import axios from 'axios';

// Tự gắn token đăng nhập vào mọi request gọi API
axios.interceptors.request.use((config) => {
    const token = localStorage.getItem('accessToken');
    if (token) config.headers.Authorization = `Bearer ${token}`;
    return config;
});