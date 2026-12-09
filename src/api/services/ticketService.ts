import axios from "axios";

import { mockTickets, mockTicketRules } from "../../mock/tickets.mock";

import type {
  Ticket,
  TicketFilter,
  TicketStatistics,
  TicketStatus,
  TicketRule,
  PageResult,
} from "../../types/ticket";

const TICKET_KEY = "qms_tickets";
const RULE_KEY = "qms_ticket_rules";

// Đường dẫn API quy tắc cấp số. Đổi ở một chỗ này khi backend đổi route
// (ví dụ ticket-rules/get, ticket-rules/update).
const FORMULA_ENDPOINT = "/api/NumberFomular";
const FORMULA_ALL = `${FORMULA_ENDPOINT}/All`;
const FORMULA_UPDATE = `${FORMULA_ENDPOINT}/ticket-rules/update`;

// ==================== API TYPES ====================

export interface ApiPageResult<T> {
  items: T[];
  page: number;
  pageSize: number;
  total: number;
}

export interface TicketDashboardStatus {
  totalIssued: number;
  totalWaiting: number;
  totalUsed: number;
  totalSkipped: number;
}

export type ApiTicketStatus =
  | "Waiting"
  | "Processing"
  | "Absent"
  | "Completed"
  | "Used"
  | string;

// Dữ liệu phiếu cấp số trả về từ API
export interface ApiTicket {
  id: string;
  ticketNumber: string;
  serviceName: string;
  issuedTime: string;
  usedTime: string;
  status: ApiTicketStatus;
  staffName: string;
  counterName: string;
}

// Dữ liệu thiết bị từ API /api/Device/getAll
export interface ApiDevice {
  deviceId: number;
  deviceCode: string;
  deviceName: string;
  deviceType: string;
  availability: string;
  connectionStatus: string;
  ipAddress?: string | null;
  serviceIds: string[];
  counterIds: string[];
}

// Phản hồi của API POST /api/Kiosk/ticket/{serviceId}
export interface IssuedTicketResponse {
  ticketNumber: string;
  serviceName: string;
  issuedAt: string;
  expiresAt: string;
  waitMinutes: number;
  qrValue: string;
}

export interface ApiTicketRule {
  id: number;
  serviceId: number;
  name: string;
  code: string;
  prefix: string;
  start: number;
  end: number;
  currentNumber: number;
}

export interface ApiTicketRulesSettings {
  prefixMode: string;
  customPrefix: string;
  useServiceCode: boolean;
  rangeMode: string;
  systemStartNumber: number;
  systemEndNumber: number;
  systemCurrentNumber: number;
  rules: ApiTicketRule[];
}

export interface UpdateTicketRulesRequest {
  prefixMode: string;
  customPrefix: string;
  useServiceCode: boolean;
  rangeMode: string;
  rules: Array<{
    serviceId: number;
    prefix: string;
    startNumber: number;
    endNumber: number;
  }>;
}

export interface ApiService {
  id: number;
  serviceId?: string | null;
  serviceName?: string | null;
}

// ==================== HELPERS ====================

// Lấy thông báo lỗi dễ đọc từ lỗi axios
export function getApiErrorMessage(
  error: unknown,
  fallback = "Đã có lỗi xảy ra.",
): string {
  if (axios.isAxiosError(error)) {
    const data = error.response?.data;

    if (typeof data === "string" && data) return data;

    if (data && typeof data === "object") {
      const body = data as Record<string, unknown>;
      if (typeof body.message === "string") return body.message;
      if (typeof body.title === "string") return body.title;
    }

    return error.message || fallback;
  }

  return error instanceof Error ? error.message : fallback;
}

// API có thể trả về mảng trực tiếp hoặc object chứa items/data/results
function extractArray<T>(response: unknown): T[] {
  if (Array.isArray(response)) {
    return response as T[];
  }

  if (response && typeof response === "object") {
    const data = response as Record<string, unknown>;

    if (Array.isArray(data.items)) return data.items as T[];
    if (Array.isArray(data.data)) return data.data as T[];
    if (Array.isArray(data.results)) return data.results as T[];
  }

  return [];
}

function parseTicketRulesSettings(response: unknown): ApiTicketRulesSettings {
  if (!response || typeof response !== "object") {
    throw new Error("Dữ liệu cài đặt quy tắc cấp số không hợp lệ.");
  }

  const data = response as Record<string, unknown>;

  if (
    typeof data.prefixMode !== "string" ||
    typeof data.customPrefix !== "string" ||
    typeof data.useServiceCode !== "boolean" ||
    typeof data.rangeMode !== "string" ||
    typeof data.systemStartNumber !== "number" ||
    typeof data.systemEndNumber !== "number" ||
    typeof data.systemCurrentNumber !== "number" ||
    !Array.isArray(data.rules)
  ) {
    throw new Error("Dữ liệu cài đặt quy tắc cấp số không hợp lệ.");
  }

  const rules = data.rules.map((item): ApiTicketRule => {
    if (!item || typeof item !== "object") {
      throw new Error("Dữ liệu quy tắc cấp số không hợp lệ.");
    }

    const rule = item as Record<string, unknown>;

    if (
      typeof rule.id !== "number" ||
      typeof rule.serviceId !== "number" ||
      typeof rule.name !== "string" ||
      typeof rule.code !== "string" ||
      typeof rule.prefix !== "string" ||
      typeof rule.start !== "number" ||
      typeof rule.end !== "number" ||
      typeof rule.currentNumber !== "number"
    ) {
      throw new Error("Dữ liệu quy tắc cấp số không hợp lệ.");
    }

    return {
      id: rule.id,
      serviceId: rule.serviceId,
      name: rule.name,
      code: rule.code,
      prefix: rule.prefix,
      start: rule.start,
      end: rule.end,
      currentNumber: rule.currentNumber,
    };
  });

  return {
    prefixMode: data.prefixMode,
    customPrefix: data.customPrefix,
    useServiceCode: data.useServiceCode,
    rangeMode: data.rangeMode,
    systemStartNumber: data.systemStartNumber,
    systemEndNumber: data.systemEndNumber,
    systemCurrentNumber: data.systemCurrentNumber,
    rules,
  };
}

// GET request
async function apiRequest<T>(endpoint: string): Promise<T> {
  const { data } = await axios.get<T>(endpoint);
  return data;
}

// ==================== SERVICE HELPERS ====================

// Lấy tên dịch vụ từ nhiều dạng response API khác nhau
function extractServiceNames(payload: unknown): string[] {
  if (Array.isArray(payload)) {
    const names = payload
      .map((item) => {
        if (typeof item === "string") {
          return item.trim();
        }

        if (!item || typeof item !== "object") {
          return "";
        }

        const service = item as Record<string, unknown>;

        const name =
          service.serviceName ??
          service.ServiceName ??
          service.name ??
          service.Name ??
          service.service_Name ??
          service.tenDichVu ??
          service.TenDichVu;

        return typeof name === "string" ? name.trim() : "";
      })
      .filter((name): name is string => name.length > 0);

    return Array.from(new Set(names));
  }

  if (payload && typeof payload === "object") {
    const data = payload as Record<string, unknown>;

    // Một số API trả về { data: [...] }
    // hoặc { items: [...] }, { result: [...] }
    const possibleArrays = [
      data.items,
      data.Items,
      data.data,
      data.Data,
      data.result,
      data.Result,
      data.services,
      data.Services,
    ];

    for (const value of possibleArrays) {
      if (Array.isArray(value)) {
        return extractServiceNames(value);
      }
    }

    // Trường hợp data được bọc nhiều lớp
    for (const key of ["data", "Data", "result", "Result"]) {
      if (data[key] && typeof data[key] === "object") {
        const result = extractServiceNames(data[key]);

        if (result.length > 0) {
          return result;
        }
      }
    }
  }

  return [];
}

// ==================== FILTER HELPERS ====================

// Chuyển ngày YYYY-MM-DD thành định dạng DateTime API nhận được
function normalizeDateTime(date: string, isEndDate = false): string {
  if (!date) return date;

  if (date.includes("T")) {
    return date;
  }

  return isEndDate ? `${date}T23:59:59` : `${date}T00:00:00`;
}

// ==================== LOCAL STORAGE ====================

function readStorage<T>(key: string, fallback: T): T {
  try {
    const value = localStorage.getItem(key);

    if (value === null) {
      localStorage.setItem(key, JSON.stringify(fallback));
      return fallback;
    }

    return JSON.parse(value) as T;
  } catch {
    localStorage.setItem(key, JSON.stringify(fallback));
    return fallback;
  }
}

function saveStorage<T>(key: string, value: T): void {
  localStorage.setItem(key, JSON.stringify(value));
}

function getTickets(): Ticket[] {
  const storedTickets = readStorage<unknown>(TICKET_KEY, mockTickets);

  if (!Array.isArray(storedTickets) || storedTickets.length === 0) {
    saveStorage(TICKET_KEY, [...mockTickets]);
    return [...mockTickets];
  }

  return storedTickets as Ticket[];
}

function getRules(): TicketRule[] {
  const storedRules = readStorage<unknown>(RULE_KEY, mockTicketRules);

  if (!Array.isArray(storedRules) || storedRules.length === 0) {
    saveStorage(RULE_KEY, [...mockTicketRules]);
    return [...mockTicketRules] as TicketRule[];
  }

  return storedRules as TicketRule[];
}

function matchesDate(
  ticket: Ticket,
  startDate?: string,
  endDate?: string,
): boolean {
  if (!startDate && !endDate) return true;

  const datePart = ticket.issueTime.split(" - ")[1];

  if (!datePart) return true;

  const [day, month, year] = datePart.split("/");

  const ticketDate = `${year}-${month.padStart(
    2,
    "0",
  )}-${day.padStart(2, "0")}`;

  if (startDate && ticketDate < startDate) return false;
  if (endDate && ticketDate > endDate) return false;

  return true;
}

// ==================== TICKET SERVICE ====================

export const ticketService = {
  // ==================== DASHBOARD API ====================

  // API 1: Thống kê cấp số
  async getDashboardStatus(): Promise<TicketDashboardStatus> {
    const { data } = await axios.get<TicketDashboardStatus>(
      "/api/Dashboard/tickets/status",
    );

    return data;
  },

  // ==================== SERVICE API ====================

  // Lấy danh sách tên dịch vụ để hiển thị bộ lọc
  async getServiceNamesApi(): Promise<string[]> {
    const response = await apiRequest<unknown>(
      "/api/Services/getAllServices",
    );

    return extractServiceNames(response);
  },

  // ==================== TICKET LIST API ====================

  // API 2: Danh sách phiếu cấp số toàn hệ thống
  async getFilteredTickets(
    filters: TicketFilter,
    page = 1,
    pageSize = 10,
  ): Promise<ApiPageResult<ApiTicket>> {
    const params: Record<string, string | number> = {
      page,
      pageSize,
    };

    // Tìm kiếm theo từ khóa
    if (filters.keyword?.trim()) {
      params.keyword = filters.keyword.trim();
    }

    // Lọc theo tên dịch vụ
    if (filters.serviceName?.trim()) {
      params.serviceName = filters.serviceName.trim();
    }

    // Lọc theo trạng thái
    if (filters.status) {
      params.status = String(filters.status);
    }

    // Lọc từ ngày
    if (filters.startDate) {
      params.startDate = normalizeDateTime(filters.startDate);
    }

    // Lọc đến ngày
    if (filters.endDate) {
      params.endDate = normalizeDateTime(filters.endDate, true);
    }

    const { data } = await axios.get<ApiPageResult<ApiTicket>>(
      "/api/Stickers/tickets",
      { params },
    );

    return data;
  },

  // API 3a: Lấy danh sách kiosk đang kết nối để chọn thiết bị cấp số
  async getKiosksApi(): Promise<ApiDevice[]> {
    const { data } = await axios.get<unknown>("/api/Device/getAll");

    return extractArray<ApiDevice>(data).filter(
      (device) =>
        device.deviceType?.toLowerCase() === "kiosk" &&
        device.connectionStatus?.toLowerCase() === "connected",
    );
  },

  // API 3b: Cấp số mới
  // kioskDeviceId là MÃ thiết bị (ví dụ "DEV001"), không phải ID số.
  async issueTicketApi(
    serviceId: number,
    kioskDeviceId: string,
  ): Promise<IssuedTicketResponse> {
    if (!Number.isInteger(serviceId) || serviceId <= 0) {
      throw new Error("ID dịch vụ không hợp lệ.");
    }

    if (!kioskDeviceId) {
      throw new Error("Chưa chọn thiết bị kiosk để cấp số.");
    }

    const { data } = await axios.post<IssuedTicketResponse>(
      `/api/Kiosk/ticket/${serviceId}`,
      null,
      { params: { kioskDeviceId } },
    );

    return data;
  },

  // ==================== NUMBER FORMULAR API ====================

  async getTicketRulesSettingsApi(): Promise<ApiTicketRulesSettings> {
    const { data } = await axios.get<unknown>(FORMULA_ALL);

    return parseTicketRulesSettings(data);
  },

  // Lấy danh sách dịch vụ để hiển thị tên/mã dịch vụ
  async getServicesApi(): Promise<ApiService[]> {
    const { data } = await axios.get<unknown>(
      "/api/Services/getAllServices",
      { params: { page: 1, pageSize: 100 } },
    );

    return extractArray<ApiService>(data);
  },

  async updateTicketRulesApi(
    request: UpdateTicketRulesRequest,
  ): Promise<void> {
    await axios.put(FORMULA_UPDATE, request);
  },

  // ==================== CÁC HÀM LOCAL CŨ ====================

  getAll(): Ticket[] {
    return getTickets();
  },

  getStatistics(): TicketStatistics {
    const tickets = getTickets();

    return {
      totalIssued: tickets.length,
      waiting: tickets.filter((t) => t.status === "WAITING").length,
      inUse: tickets.filter((t) => t.status === "PROCESSING").length,
      skipped: tickets.filter((t) => t.status === "SKIPPED").length,
    };
  },

  search(filters: TicketFilter): Ticket[] {
    let result = getTickets();

    // Tìm kiếm theo số thứ tự, tên dịch vụ hoặc nhân viên
    if (filters.keyword?.trim()) {
      const keyword = filters.keyword.toLowerCase().trim();

      result = result.filter(
        (ticket) =>
          String(ticket.ticketNumber)
            .toLowerCase()
            .includes(keyword) ||
          ticket.serviceName.toLowerCase().includes(keyword) ||
          ticket.staffName.toLowerCase().includes(keyword),
      );
    }

    // Lọc theo tên dịch vụ
    if (filters.serviceName) {
      result = result.filter(
        (ticket) => ticket.serviceName === filters.serviceName,
      );
    }

    // Lọc theo trạng thái
    if (filters.status) {
      result = result.filter((ticket) => ticket.status === filters.status);
    }

    // Lọc theo thời gian
    result = result.filter((ticket) =>
      matchesDate(ticket, filters.startDate, filters.endDate),
    );

    return result;
  },

  getPaged(
    filters: TicketFilter,
    page: number,
    pageSize: number,
  ): PageResult<Ticket> {
    const result = this.search(filters);
    const start = (page - 1) * pageSize;

    return {
      data: result.slice(start, start + pageSize),
      total: result.length,
      page,
      pageSize,
    };
  },

  // Cấp số bằng dữ liệu Local Storage
  issueTicket(serviceName: string): Ticket {
    const tickets = getTickets();
    const rules = getRules();

    const rule = rules.find((r) => r.serviceName === serviceName);

    if (!rule) {
      throw new Error(
        "Không tìm thấy quy tắc cấp số của dịch vụ.",
      );
    }

    if (rule.currentNumber > rule.endNumber) {
      throw new Error("Dải số của dịch vụ đã hết.");
    }

    const number = `${rule.prefix}${String(rule.currentNumber).padStart(4, "0")}`;

    const now = new Date();

    const newTicket: Ticket = {
      id: Date.now().toString(),
      ticketNumber: number,
      serviceName,
      issueTime:
        now.toLocaleTimeString("vi-VN", {
          hour: "2-digit",
          minute: "2-digit",
        }) +
        " - " +
        now.toLocaleDateString("vi-VN"),
      useTime: "-",
      status: "WAITING",
      staffName: "Nguyễn Văn A",
      counterName: "Phòng số 1",
    };

    saveStorage(TICKET_KEY, [newTicket, ...tickets]);

    const updatedRules = rules.map((r) =>
      r.id === rule.id ? { ...r, currentNumber: r.currentNumber + 1 } : r,
    );

    saveStorage(RULE_KEY, updatedRules);

    return newTicket;
  },

  updateStatus(id: string, status: TicketStatus): void {
    const tickets = getTickets();

    const updated = tickets.map((ticket) =>
      ticket.id === id
        ? { ...ticket, status }
        : ticket,
    );

    saveStorage(TICKET_KEY, updated);
  },

  getRules(): TicketRule[] {
    return getRules();
  },

  updateRule(rule: TicketRule): void {
    const rules = getRules();

    const updated = rules.map((item) =>
      item.id === rule.id ? rule : item,
    );

    saveStorage(RULE_KEY, updated);
  },

  resetTickets(): void {
    // Giữ nguyên dữ liệu lịch sử cấp số.
  },

  resetRange(): void {
    const rules = getRules();

    const updated = rules.map((rule) => ({
      ...rule,
      currentNumber: rule.startNumber,
    }));

    saveStorage(RULE_KEY, updated);
  },

  restoreMockTickets(): void {
    saveStorage(TICKET_KEY, [...mockTickets]);
  },
};