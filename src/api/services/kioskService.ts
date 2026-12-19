import axios from 'axios';
import type {
    KioskCounterOption,
    KioskLoginCode,
    KioskRatingBody,
    KioskService,
    KioskTicket,
} from '../../types/kiosk';
import { getErrorMessage } from '../../utils/error';

const CODE_LIFETIME = 60;
let currentKioskDeviceId = '';


const delay = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));
const randomCode = () => String(Math.floor(100000 + Math.random() * 900000));

async function request<T>(fn: () => Promise<T>): Promise<T> {
    try {
        return await fn();
    } catch (error) {
        throw new Error(getErrorMessage(error));
    }
}

// ===== Kiểu dữ liệu BE trả về =====
interface ServiceKioskDto {
    serviceId: string;
    serviceName: string;
    statusActive: string;
    isDisabled: boolean; // ngoài giờ làm việc
    isBlurred: boolean; // trong giờ nhưng chưa có quầy mở
    lastSTT?: string; // số cấp gần nhất, "Chưa có" nếu chưa cấp
    LastSTT?: string;
    lastMinutes: number;
}

interface TicketReceiptDto {
    ticketNumber: string;
    serviceName: string;
    issuanceTime: string;
    expiryTime: string;
    waitMinute: number | null;
    qrCodeData: string;
}

interface DeviceLoginResult {
    deviceId: string;
    deviceName: string;
    sessionToken: string;
    sessionExpiresAt: string;
}

const toKioskService = (d: ServiceKioskDto): KioskService => {
    const last = d.lastSTT ?? d.LastSTT ?? '';
    return {
        id: Number(String(d.serviceId).replace(/\D/g, '')),
        name: d.serviceName,
        currentTicket: last && last !== 'Chưa có' ? last : null,
        // Chỉ cho bấm khi trong giờ làm việc và có quầy đang mở
        isOpen: !d.isDisabled && !d.isBlurred,
    };
};

export const kioskService = {
    // TODO: luồng thật của BE là CMS tạo mã (POST /api/Device/generate-code/{deviceId}),
    // rồi nhập deviceId + mã vào Kiosk. Tạm giữ bản giả cho màn QR hiện tại.
    async generateLoginCode(): Promise<KioskLoginCode> {
        await delay(300);
        const code = randomCode();
        return {
            code,
            qrValue: `qms-kiosk://login?code=${code}`,
            expiresIn: CODE_LIFETIME,
        };
    },

    // TODO: BE chưa có API chờ xác nhận ghép nối
    async waitForConfirm(): Promise<string> {
        await delay(3000);
        return 'DEV001';
    },

    // Đăng nhập thiết bị bằng deviceId + mã 6 số (POST /api/Device/login)
    async loginDevice(deviceId: string, code: string): Promise<DeviceLoginResult> {
        return request(async () => {
            const res = await axios.post<DeviceLoginResult>('/api/Device/login', { deviceId, code });
            return res.data;
        });
    },

    // CMS dùng để tạo mã đăng nhập cho một thiết bị (POST /api/Device/generate-code/{deviceId})
    async generateCodeForDevice(deviceId: string): Promise<string> {
        return request(async () => {
            const res = await axios.post<{ message: string; code: string }>(
                `/api/Device/generate-code/${encodeURIComponent(deviceId)}`,
            );
            return res.data.code;
        });
    },

    // Danh sách dịch vụ gắn với thiết bị Kiosk
    async getServices(kioskDeviceId: string): Promise<KioskService[]> {
        currentKioskDeviceId = kioskDeviceId;
        return request(async () => {
            // ... giữ nguyên phần còn lại
            const res = await axios.get<ServiceKioskDto[]>(
                `/api/Kiosk/${encodeURIComponent(kioskDeviceId)}`,
            );
            return res.data.map(toKioskService);
        });
    },

    // Bấm dịch vụ để lấy số
    async createTicket(serviceId: number): Promise<KioskTicket> {
        return request(async () => {
            const res = await axios.post<TicketReceiptDto>(
                `/api/Kiosk/ticket/${serviceId}`,
                null,
                { params: { kioskDeviceId: currentKioskDeviceId } },
            );
            const t = res.data;
            try {
                new BroadcastChannel('qms-tickets').postMessage('created'); // báo cho trang quầy tải lại ngay
            } catch {
                // trình duyệt không hỗ trợ thì bỏ qua, quầy vẫn tự làm mới theo chu kỳ
            }
            return {
                ticketNumber: t.ticketNumber,
                serviceName: t.serviceName,
                issuedAt: t.issuanceTime,
                expiresAt: t.expiryTime,
                waitMinutes: t.waitMinute,
                qrValue: t.qrCodeData,
            };
        });
    },

    async getCounterOptions(): Promise<KioskCounterOption[]> {
        if (!currentKioskDeviceId) {
            throw new Error('Thiết bị Kiosk chưa được xác định');
        }

        return request(async () => {
            const res = await axios.get<KioskCounterOption[]>(
                `/api/Kiosk/counters/${encodeURIComponent(currentKioskDeviceId)}`,
            );
            if (!Array.isArray(res.data)) {
                throw new Error('Dữ liệu danh sách quầy không hợp lệ.');
            }
            return res.data;
        });
    },

    async submitRating(body: KioskRatingBody): Promise<void> {
        if (!currentKioskDeviceId) {
            throw new Error('Thiết bị Kiosk chưa được xác định');
        }

        await request(async () => {
            await axios.post('/api/Kiosk/rating', {
                deviceId: currentKioskDeviceId,
                ticketNumber: body.ticketNumber,
                counterId: body.counterId,
                processingTime: body.scores.time,
                staffAttitude: body.scores.attitude,
                facilities: body.scores.facility,
                satisfaction: body.scores.satisfaction,
                comment: body.comment.trim() || null,
            });
        });
    },
};