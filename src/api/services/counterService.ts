import axios from 'axios';
import type {
    Counter,
    CounterSummary,
    CounterListParams,
    QueueTicket,
    QueueListParams,
    QueueStats,
    QueueStatus,
    HandlingHistory,
    HistoryResult,
    TransferPriority,
} from '../../types/counter';
import type { PageResult } from '../../types/common';
import { countersMock } from '../../mock/counters.mock';
import { getErrorMessage } from '../../utils/error';
import { getCurrentUserId } from '../../utils/auth';
import { ticketNumberFromAudio } from '../../utils/playAudioSequence';

const delay = (ms = 300) => new Promise((r) => setTimeout(r, ms));

// Gọi API, nếu lỗi thì ném lại đúng câu báo lỗi của BE để giao diện hiện được
async function request<T>(fn: () => Promise<T>): Promise<T> {
    try {
        return await fn();
    } catch (error) {
        throw new Error(getErrorMessage(error));
    }
}

// ===== Kiểu dữ liệu BE trả về =====
interface CounterDto {
    id: string | number;
    name: string;
    deviceCode: string | null;
    services: string[] | null;
    inUse: unknown; // BE đang trả "DONE"/"ABSENT"/...: chờ BE sửa
}

interface SessionDto {
    counterId: number;
    counterName: string;
    isActive: boolean;
    currentUserId: number | null;
}

interface QueueTicketDto {
    id: string;
    number: string;
    issuedAt: string; // "2026-11-17 06:19:11"
    serviceName: string;
    status: string;
}

interface HistoryDto {
    id: string;
    number: string;
    serviceName: string;
    staffName: string;
    result: string;
}

// Số vừa được gọi (giả định theo schema CounterCalledTicketDto: sttId, ticketNumber)
interface CalledTicketDto {
    sttId?: string | null;
    id?: string | null;
    ticketNumber?: number | null;
    number?: string | null;
    serviceName?: string | null;
    issuedAt?: string | null;
    issuanceTime?: string | null;
    audioSequence?: string[] | null;
    status?: string | null;
}

// ===== Hàm đổi dữ liệu BE sang kiểu của FE =====
const toCounter = (dto: CounterDto): CounterSummary => ({
    id: String(dto.id),
    name: dto.name,
    deviceCode: dto.deviceCode ?? '',
    services: dto.services ?? [],
    // TODO: BE chưa trả đúng trạng thái "đang sử dụng", tạm coi true khi BE trả true hoặc "IN_USE"
    inUse: dto.inUse === true || dto.inUse === 'IN_USE',
});

const toIso = (s: string) => s.replace(' ', 'T');

const HISTORY_RESULT_MAP: Record<string, HistoryResult> = {
    DONE: 'DONE',
    COMPLETED: 'DONE',
    TRANSFERRED: 'TRANSFERRED',
    ABSENT: 'ABSENT',
    SKIPPED: 'ABSENT',
};
// TODO: BE đang trả "Idle" cho mọi dòng, chờ BE sửa
const toHistoryResult = (r: string): HistoryResult =>
    HISTORY_RESULT_MAP[(r ?? '').toUpperCase()] ?? (r as HistoryResult);

const toCalled = (d: CalledTicketDto): QueueTicket => {
    const fromBe = d.number ?? (d.ticketNumber != null ? String(d.ticketNumber) : '');
    return {
        id: d.sttId ?? d.id ?? '',
        // BE chưa trả số thứ tự nên tạm ghép từ audioSequence
        number: fromBe || ticketNumberFromAudio(d.audioSequence ?? []) || String(d.sttId ?? ''),
        issuedAt: toIso(d.issuedAt ?? d.issuanceTime ?? ''),
        serviceName: d.serviceName ?? '',
        status: (d.status as QueueStatus) ?? 'ACCEPTED',
        audioSequence: d.audioSequence ?? [],
    };
};
// BE có thể trả một đối tượng, một mảng, hoặc mảng nằm trong tickets/items/data
const toCalledList = (data: unknown): QueueTicket[] => {
    if (Array.isArray(data)) return data.map(toCalled);
    if (data && typeof data === 'object') {
        const obj = data as Record<string, unknown>;
        for (const key of ['tickets', 'items', 'data']) {
            if (Array.isArray(obj[key])) return (obj[key] as CalledTicketDto[]).map(toCalled);
        }
        if ('sttId' in obj || 'ticketNumber' in obj || 'id' in obj) return [toCalled(obj as CalledTicketDto)];
    }
    return [];
};

// Lấy số chờ tiếp nhận cũ nhất, dùng làm sttId bắt đầu khi gọi nhiều số
// TODO: hỏi BE sttId của queue/call có nghĩa là gì (số bắt đầu hay số cụ thể?)
async function pickStartSttId(counterId: string): Promise<string> {
    const res = await axios.get<PageResult<QueueTicketDto>>(
        `/api/Counters/${counterId}/queue/tickets/filter`,
        { params: { status: 'WAITING_ACCEPT', page: 1, pageSize: 100 } },
    );
    if (res.data.items.length === 0) throw new Error('Không còn số chờ để gọi');
    const oldest = [...res.data.items].sort((a, b) => a.issuedAt.localeCompare(b.issuedAt))[0];
    return oldest.id;
}

const userParams = () => ({ userId: getCurrentUserId() });

export const counterService = {
    // Danh sách quầy để chọn trong form của module khác (đường dẫn API tạm, chờ backend)
    async getAll(): Promise<Counter[]> {
        return delay(300).then(() => countersMock);
    },

    // ===== Đọc dữ liệu =====
    async getList(params: CounterListParams): Promise<PageResult<CounterSummary>> {
        return request(async () => {
            const res = await axios.get<PageResult<CounterDto>>('/api/Counters', { params });
            return { ...res.data, items: res.data.items.map(toCounter) };
        });
    },

    // BE không có API lấy một quầy, dùng thông tin phiên
    async getSummary(counterId: string): Promise<CounterSummary | undefined> {
        return request(async () => {
            const res = await axios.get<SessionDto>(`/api/counters/${counterId}/session`);
            const s = res.data;
            return {
                id: String(s.counterId),
                name: s.counterName,
                deviceCode: '', // phiên không trả mã thiết bị và dịch vụ
                services: [],
                inUse: s.isActive && s.currentUserId != null,
            };
        });
    },

    async getQueueStats(counterId: string): Promise<QueueStats> {
        return request(async () => {
            const res = await axios.get<QueueStats>(`/api/Counters/${counterId}/queue/tickets`);
            return res.data;
        });
    },

    async getQueue(counterId: string, params: QueueListParams): Promise<PageResult<QueueTicket>> {
        return request(async () => {
            const res = await axios.get<PageResult<QueueTicketDto>>(
                `/api/Counters/${counterId}/queue/tickets/filter`,
                {
                    params: {
                        ...params,
                        // endDate là cuối ngày để lấy trọn ngày được chọn
                        endDate: params.endDate ? `${params.endDate}T23:59:59` : undefined,
                    },
                },
            );
            return {
                ...res.data,
                items: res.data.items.map((t) => ({
                    ...t,
                    issuedAt: toIso(t.issuedAt),
                    status: t.status as QueueStatus,
                })),
            };
        });
    },

    async getHistory(counterId: string): Promise<HandlingHistory[]> {
        return request(async () => {
            const res = await axios.get<HistoryDto[]>(`/api/Counters/${counterId}/queue/history`);
            return res.data.map((h) => ({ ...h, result: toHistoryResult(h.result) }));
        });
    },

    // ===== Hành động =====

    // Gọi 1 số: POST tickets/call (không body). Gọi nhiều số: POST queue/call { sttId, count }
    async callBatch(counterId: string, count: number): Promise<QueueTicket[]> {
        return request(async () => {
            let data: unknown;
            if (count <= 1) {
                const res = await axios.post(`/api/counters/${counterId}/tickets/call`, null, {
                    params: userParams(),
                });
                data = res.data;
            } else {
                const sttId = await pickStartSttId(counterId);
                const res = await axios.post(`/api/Counters/${counterId}/queue/call`, { sttId, count });
                data = res.data;
            }
            console.log('[callBatch] phản hồi của BE:', data); // tạm, để kiểm tra dữ liệu thật
            const tickets = toCalledList(data);
            if (tickets.length === 0) throw new Error('BE không trả về số vừa gọi');
            return tickets;
        });
    },

    // Hoàn thành hoặc bỏ qua (vắng) các số: gọi lần lượt từng số
    async finishTickets(
        counterId: string,
        tickets: QueueTicket[],
        result: 'DONE' | 'ABSENT',
    ): Promise<void> {
        return request(async () => {
            for (const t of tickets) {
                const base = `/api/counters/${counterId}/tickets/${encodeURIComponent(t.id)}`;
                if (result === 'DONE') {
                    await axios.post(`${base}/complete`, null, { params: userParams() });
                } else {
                    await axios.post(`${base}/skip`, {}, { params: userParams() }); // note để trống
                }
            }
        });
    },

    // Gọi lại một số, trả về danh sách file âm thanh để phát (nếu BE có trả)
    async recallTicket(counterId: string, ticketId: string): Promise<string[]> {
        return request(async () => {
            const res = await axios.post(
                `/api/counters/${counterId}/tickets/${encodeURIComponent(ticketId)}/recall`,
                null,
                { params: userParams() },
            );
            return toCalledList(res.data)[0]?.audioSequence ?? [];
        });
    },

    // Đóng / Mở quầy (trả về câu thông báo của BE)
    async closeCounter(counterId: string): Promise<string> {
        return request(async () => {
            const res = await axios.post<{ message: string }>(`/api/counters/${counterId}/close`);
            return res.data.message;
        });
    },

    async openCounter(counterId: string): Promise<string> {
        return request(async () => {
            const res = await axios.post<{ message: string }>(`/api/counters/${counterId}/open`);
            return res.data.message;
        });
    },

    // Vào quầy (một quầy một người, BE kiểm tra) và rời quầy
    async enterCounter(counterId: string): Promise<void> {
        return request(async () => {
            await axios.post(`/api/counters/${counterId}/session`, { userId: getCurrentUserId() });
        });
    },

    async leaveCounter(counterId: string): Promise<void> {
        return request(async () => {
            await axios.post(`/api/counters/${counterId}/session/close`, null, { params: userParams() });
        });
    },

    // ===== Chuyển quầy: danh sách quầy lấy thật, thao tác chuyển còn tạm (chưa nối Transfers) =====
    async getTransferTargets(counterId: string): Promise<CounterSummary[]> {
        const res = await counterService.getList({ page: 1, pageSize: 100 });
        return res.items.filter((c) => c.id !== counterId);
    },

    // Gửi yêu cầu chuyển các số sang quầy khác
    async transferTickets(
        counterId: string,
        tickets: QueueTicket[],
        targetCounterId: string,
        priority: TransferPriority,
    ): Promise<void> {
        // TODO: nối API Transfers khi BE sẵn sàng
        await delay(300);
    },
};