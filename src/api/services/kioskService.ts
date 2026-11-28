import type {
    KioskCounterOption,
    KioskLoginCode,
    KioskRatingBody,
    KioskService,
    KioskTicket,
} from '../../types/kiosk';

const CODE_LIFETIME = 60;

const delay = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));
const randomCode = () => String(Math.floor(100000 + Math.random() * 900000));

const MOCK_SERVICES: KioskService[] = [
    { id: 1, name: 'Tổ đấu bán phi địa giới hành chính lĩnh vực nông nghiệp và môi trường', currentTicket: null, isOpen: true },
    { id: 2, name: 'Lĩnh vực Chứng thực', currentTicket: '203010', isOpen: true },
    { id: 3, name: 'Quầy Dịch Vụ Khách Hàng - Hỗ Trợ Thông Tin, Thanh Toán, Bảo Trì Thiết Bị và Giải Đáp Thắc Mắc Ngay', currentTicket: null, isOpen: false },
    { id: 4, name: 'Khám Bệnh', currentTicket: '203011', isOpen: true },
    { id: 5, name: 'Tư vấn', currentTicket: '203012', isOpen: true },
    { id: 6, name: 'Thanh toán', currentTicket: '203013', isOpen: true },
    { id: 7, name: 'Đăng ký', currentTicket: '203014', isOpen: true },
    { id: 8, name: 'Bảo hành', currentTicket: null, isOpen: false },
];

const MOCK_COUNTERS: KioskCounterOption[] = [
    { value: 1, label: 'Quầy 1' },
    { value: 2, label: 'Quầy 2' },
    { value: 3, label: 'Quầy 3' },
];

const lastNumbers: Record<number, number> = {};

export const kioskService = {
    // TODO: thay bằng POST /api/Device/generate-code/{deviceId}
    async generateLoginCode(): Promise<KioskLoginCode> {
        await delay(300);
        const code = randomCode();
        return {
            code,
            qrValue: `qms-kiosk://login?code=${code}`,
            expiresIn: CODE_LIFETIME,
        };
    },

    // TODO: thay bằng gọi lại API kiểm tra ghép nối (POST /api/Device/login...) mỗi vài giây
    async waitForConfirm(): Promise<string> {
        await delay(3000);
        return 'KSK-001';
    },

    // TODO: thay bằng GET /api/Kiosk/{kioskDeviceId}
    async getServices(_kioskDeviceId: string): Promise<KioskService[]> {
        await delay(300);
        return MOCK_SERVICES;
    },

    // TODO: thay bằng POST /api/Kiosk/ticket/{serviceId}?counterId=&userId= (BE đang bắt buộc 2 tham số này)
    async createTicket(serviceId: number): Promise<KioskTicket> {
        await delay(500);
        const service = MOCK_SERVICES.find((s) => s.id === serviceId);
        if (!service || !service.isOpen) {
            throw new Error('Dịch vụ hiện đang ngoài giờ hoạt động');
        }
        const next = (lastNumbers[serviceId] ?? 0) + 1;
        lastNumbers[serviceId] = next;
        const ticketNumber = `A${String(next).padStart(3, '0')}`;
        const now = new Date();
        const endOfDay = new Date(now);
        endOfDay.setHours(23, 59, 59, 999);
        return {
            ticketNumber,
            serviceName: service.name,
            issuedAt: now.toISOString(),
            expiresAt: endOfDay.toISOString(),
            waitMinutes: next * 5,
            qrValue: `https://example.com/evaluate?stt=${ticketNumber}`,
        };
    },

    // TODO: thay bằng API đánh giá của BE khi có
    async getCounterOptions(): Promise<KioskCounterOption[]> {
        await delay(200);
        return MOCK_COUNTERS;
    },

    async submitRating(_body: KioskRatingBody): Promise<void> {
        await delay(500);
    },
};