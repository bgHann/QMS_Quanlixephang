import { decodeJwt } from './jwt';

interface TokenPayload {
    Username?: string;
    UnitId?: string;
    RoleId?: string;
    UserId?: string; // TODO: chờ BE thêm vào token
    userId?: string;
    nameid?: string;
    sub?: string;
    'http://schemas.xmlsoap.org/ws/2005/05/identity/claims/nameidentifier'?: string;
}

// Lưu phiên đăng nhập sau khi gọi API thành công
export function saveSession(token: string) {
    localStorage.setItem('accessToken', token);
    const payload = decodeJwt<TokenPayload>(token);
    localStorage.removeItem('userId');
    if (payload?.Username) localStorage.setItem('username', payload.Username);
    if (payload?.RoleId) localStorage.setItem('roleId', payload.RoleId);
    if (payload?.UnitId) localStorage.setItem('unitId', payload.UnitId);
    const userIdEntry = payload
        ? Object.entries(payload).find(([key]) =>
            key.toLowerCase().endsWith('userid') ||
            key.toLowerCase().endsWith('nameidentifier') ||
            key.toLowerCase() === 'nameid' ||
            key.toLowerCase() === 'sub'
        )
        : undefined;
    const userId = userIdEntry?.[1];
    if (userId != null) localStorage.setItem('userId', String(userId));
}

export function clearSession() {
    ['accessToken', 'username', 'roleId', 'unitId', 'userId'].forEach((k) =>
        localStorage.removeItem(k),
    );
}

export const getUsername = () => localStorage.getItem('username') ?? '';
export const getCurrentUserId = (): number | undefined => {
    const isValidUserId = (value: unknown): number | undefined => {
        if (value == null || String(value).trim() === '') {
            return undefined;
        }

        const parsed = Number(value);

        return Number.isSafeInteger(parsed) && parsed > 0
            ? parsed
            : undefined;
    };

    // Ưu tiên userId đã lưu
    const storedUserId = isValidUserId(localStorage.getItem('userId'));

    if (storedUserId !== undefined) {
        return storedUserId;
    }

    // Nếu chưa có thì đọc từ JWT
    const token = localStorage.getItem('accessToken');

    if (!token) return undefined;

    const payload = decodeJwt<Record<string, unknown>>(token);

    if (!payload) return undefined;

    const claimNames = [
        'userid',
        'http://schemas.xmlsoap.org/ws/2005/05/identity/claims/nameidentifier',
        'nameidentifier',
        'nameid',
        'sub',
    ];

    for (const claimName of claimNames) {
        const entry = Object.entries(payload).find(
            ([key]) => key.toLowerCase() === claimName,
        );

        if (!entry) continue;

        const userId = isValidUserId(entry[1]);

        if (userId !== undefined) {
            return userId;
        }
    }

    return undefined;
};