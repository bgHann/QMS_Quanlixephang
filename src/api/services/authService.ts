import axios from 'axios';

export const authService = {
    // Trả về token JWT
    async login(userName: string, password: string): Promise<string> {
        const res = await axios.post<{ token: string }>('/api/Auth/login', { userName, password });
        return res.data.token;
    },

    async logout(): Promise<void> {
        await axios.post('/api/Auth/logout');
    },
};