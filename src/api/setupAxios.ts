import axios from "axios";
axios.defaults.baseURL = process.env.REACT_APP_API_BASE_URL ?? "";

// Tự gắn token đăng nhập vào mọi request
axios.interceptors.request.use((config) => {
    const token = localStorage.getItem("accessToken");
    if (token) {
        config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
});

// Hết hạn hoặc chưa đăng nhập thì về trang đăng nhập
axios.interceptors.response.use(
    (res) => res,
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

// Gắn token cho cả fetch (dashboard đang dùng fetch)
const originalFetch = window.fetch.bind(window);

window.fetch = (input: RequestInfo | URL, init?: RequestInit) => {
    const url =
        typeof input === "string"
            ? input
            : input instanceof URL
                ? input.href
                : input.url;

    // Chỉ gắn token cho API của mình (đường dẫn tương đối hoặc localhost:5201)
    const isOwnApi = url.startsWith("/") || url.includes("localhost:5201");
    const token = localStorage.getItem("accessToken");

    if (isOwnApi && token) {
        const headers = new Headers(
            init?.headers ?? (input instanceof Request ? input.headers : undefined),
        );
        if (!headers.has("Authorization")) {
            headers.set("Authorization", `Bearer ${token}`);
        }
        return originalFetch(input, { ...init, headers });
    }

    return originalFetch(input, init);
};