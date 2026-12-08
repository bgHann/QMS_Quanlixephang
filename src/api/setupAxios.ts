import axios from "axios";

// ====== ĐỊA CHỈ BACKEND: đổi ở đây, toàn bộ FE đổi theo ======
// Để "" nếu muốn đi qua "proxy" trong package.json
axios.defaults.baseURL = "";

const TOKEN_KEY = "accessToken";

// Gắn token vào mọi request
axios.interceptors.request.use((config) => {
    const token = localStorage.getItem(TOKEN_KEY);
    if (token) {
        config.headers = config.headers ?? {};
        config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
});

// Hết hạn / chưa đăng nhập (401) thì xóa token và về trang đăng nhập
axios.interceptors.response.use(
    (response) => response,
    (error) => {
        const status = error?.response?.status;
        const url: string = error?.config?.url ?? "";
        const isAuthCall = url.includes("/Auth/");

        if (status === 401 && !isAuthCall) {
            localStorage.removeItem(TOKEN_KEY);
            if (window.location.pathname !== "/login") {
                window.location.href = "/login";
            }
        }
        return Promise.reject(error);
    }
);