import axios from 'axios';
import dayjs from 'dayjs';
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

// Kết quả của play-audio
interface AudioCallEventDto {
    counterId: number;
    counterName?: string | null;
    ticketNumber?: string | null;
    audioFiles?: string[] | null;
    readingSpeed: number;
    repeatCount: number;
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

export interface SelectedCallResult {
    called: QueueTicket[];
    failed: Array<{ sttId: string; message: string }>;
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
        if ('sttId' in obj || 'ticketNumber' in obj || 'id' in obj) {
            return [toCalled(obj as CalledTicketDto)];
        }
    }
    return [];
};

// Ưu tiên số được chọn; nếu không, lấy số chờ cũ nhất trong ngày hiện tại.
async function pickStartSttId(counterId: string, preferredSttId?: string): Promise<string> {
    const today = dayjs();
    const res = await axios.get<PageResult<QueueTicketDto>>(
        `/api/Counters/${counterId}/queue/tickets/filter`,
        {
            params: {
                status: 'WAITING',
                ...(preferredSttId
                    ? {}
                    : {
                        startDate: today.startOf('day').toISOString(),
                        endDate: today.endOf('day').toISOString(),
                    }),
                page: 1,
                pageSize: 100,
            },
        },
    );
    if (res.data.items.length === 0) {
        throw new Error(
            preferredSttId
                ? `Số ${preferredSttId} không còn trong hàng chờ`
                : 'Hôm nay không còn số chờ để gọi',
        );
    }

    if (preferredSttId) {
        const matched = res.data.items.find(
            (t) => t.id === preferredSttId || t.number === preferredSttId,
        );
        if (matched) return matched.id;
        throw new Error(`Số ${preferredSttId} không còn trong hàng chờ`);
    }

    const oldest = [...res.data.items].sort((a, b) => a.issuedAt.localeCompare(b.issuedAt))[0];
    return oldest.id;
}

const userParams = () => ({ userId: getCurrentUserId() });

export const counterService = {
    // Danh sách quầy để chọn trong form của module khác (đường dẫn API tạm, chờ backend)
    async getAll(): Promise<Counter[]> {
        return request(async () => {
            const res = await axios.get<PageResult<CounterDto>>('/api/Counters', {
                params: { page: 1, pageSize: 100 },
            });
            return res.data.items.map(
                (c) => ({ counterId: String(c.id), counterName: c.name }) as unknown as Counter,
            );
        });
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
                        startDate: params.startDate
                            ? dayjs(params.startDate).startOf('day').toISOString()
                            : undefined,
                        endDate: params.endDate
                            ? dayjs(params.endDate).endOf('day').toISOString()
                            : undefined,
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

    // Gọi nhiều số / gọi số có chọn trước: POST queue/call { sttId, count }
    async callBatch(counterId: string, count: number, startSttId?: string): Promise<QueueTicket[]> {
        return request(async () => {
            const sttId = await pickStartSttId(counterId, startSttId);
            const res = await axios.post(`/api/Counters/${counterId}/queue/call`, { sttId, count });
            const tickets = toCalledList(res.data);
            if (tickets.length === 0) throw new Error('BE không trả về số vừa gọi');
            return tickets;
        });
    },

    async callSelectedTickets(counterId: string, sttIds: string[]): Promise<SelectedCallResult> {
        return request(async () => {
            const result: SelectedCallResult = { called: [], failed: [] };
            const uniqueIds = Array.from(new Set(sttIds));

            for (const sttId of uniqueIds) {
                try {
                    const res = await axios.post(
                        `/api/Counters/${counterId}/queue/call`,
                        { sttId, count: 1 },
                    );
                    const ticket = toCalledList(res.data)[0];
                    if (!ticket) {
                        throw new Error('BE không trả về số vừa gọi');
                    }
                    result.called.push({ ...ticket, id: ticket.id || sttId });
                } catch (error) {
                    result.failed.push({
                        sttId,
                        message: getErrorMessage(error),
                    });
                }
            }

            return result;
        });
    },

    async recallSkippedTicket(counterId: string, ticketNumber: string): Promise<QueueTicket> {
        return request(async () => {
            const queueRes = await axios.get<PageResult<QueueTicketDto>>(
                `/api/Counters/${counterId}/queue/tickets/filter`,
                { params: { keyword: ticketNumber, page: 1, pageSize: 100 } },
            );
            const queueTicket = queueRes.data.items.find(
                (ticket) => ticket.number === ticketNumber,
            );
            if (!queueTicket) {
                throw new Error(`Không tìm thấy số ${ticketNumber} trong danh sách quầy`);
            }

            const res = await axios.post(`/api/Counters/${counterId}/queue/call`, {
                sttId: queueTicket.id,
                count: 1,
            });
            const ticket = toCalledList(res.data)[0];
            if (!ticket) throw new Error('BE không trả về số gọi lại');
            return { ...ticket, id: ticket.id || queueTicket.id };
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

    // Lấy danh sách file âm thanh của một số để phát (dùng cho gọi số và gọi lại)
    async getAudio(counterId: string, ticket: { id: string; number: string }): Promise<string[]> {
        return request(async () => {
            const body = { sttId: ticket.id, ticketNumber: ticket.number, repeatCount: 1 };
            const res = await axios.post<AudioCallEventDto>(
                `/api/dsp/counters/${counterId}/play-audio`,
                body,
                { params: body },
            );
            return res.data.audioFiles ?? [];
        });
    },

    // Gọi lại = phát lại âm thanh của số đó
    async recallTicket(counterId: string, ticket: { id: string; number: string }): Promise<string[]> {
        return counterService.getAudio(counterId, ticket);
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
};