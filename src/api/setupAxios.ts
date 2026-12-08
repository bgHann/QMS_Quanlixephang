
import axios from "axios";

// ==================== AXIOS INSTANCE ====================

// Chỉ cần đổi địa chỉ API tại đây khi chuyển môi trường
const setupAxios = axios.create({
    baseURL: process.env.REACT_APP_API_URL || "http://localhost:5201",
    headers: {
        Accept: "application/json",
    },
});

// ==================== REQUEST INTERCEPTOR ====================

// Tự động gắn token đăng nhập vào mọi request Axios
setupAxios.interceptors.request.use(
    (config) => {
        const token = localStorage.getItem("accessToken");

        if (token) {
            config.headers.Authorization = `Bearer ${token}`;
        }

        return config;
    },
    (error) => Promise.reject(error),
);

// ==================== RESPONSE INTERCEPTOR ====================

// Hết hạn hoặc chưa đăng nhập thì về trang đăng nhập
setupAxios.interceptors.response.use(
    (response) => response,
    (error) => {
        const url: string = error?.config?.url ?? "";
        const isLoginCall = url.includes("/Auth/");

        if (error?.response?.status === 401 && !isLoginCall) {
            localStorage.removeItem("accessToken");
            window.location.href = "/login";
        }

        return Promise.reject(error);
    },
);

// ==================== FETCH INTERCEPTOR ====================

// Gắn token cho cả fetch (dashboard đang dùng fetch)
const originalFetch = window.fetch.bind(window);

window.fetch = (input: RequestInfo | URL, init?: RequestInit) => {
    const url =
        typeof input === "string"
            ? input
            : input instanceof URL
                ? input.href
                : input.url;

    // Chỉ gắn token cho API của dự án
    const isOwnApi =
        url.startsWith("/") || url.includes("localhost:5201");

    const token = localStorage.getItem("accessToken");

    if (isOwnApi && token) {
        const headers = new Headers(
            init?.headers ??
            (input instanceof Request ? input.headers : undefined),
        );

        if (!headers.has("Authorization")) {
            headers.set("Authorization", `Bearer ${token}`);
        }

        return originalFetch(input, {
            ...init,
            headers,
        });
    }

    return originalFetch(input, init);
};

// ==================== EXPORT ====================

export default setupAxios;
