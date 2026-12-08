
import { mockTickets, mockTicketRules } from "../../mock/tickets.mock";

import type {
  Ticket,
  TicketFilter,
  TicketStatistics,
  TicketStatus,
  TicketRule,
  PageResult,
} from "../../types/ticket";

// Dùng chung Axios instance của toàn dự án
import setupAxios from "../setupAxios";

const COUNTER_ID = 1;

const TICKET_KEY = "qms_tickets";
const RULE_KEY = "qms_ticket_rules";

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

// Dữ liệu quy tắc cấp số từ API NumberFomular
export interface ApiNumberFormula {
  id: number;
  serviceId: number;
  numberType: string | null;
  firstName: string | null;
  lastName: string | null;
  startNumber: number;
  endNumber: number;
  isDailyLimitEnabled: boolean;
  dailyEndNumber: number | null;
  limitDay: string | null;
  sequenceMode: string | null;
  service: unknown | null;
}

// ==================== API REQUEST ====================

// GET request
async function apiRequest<T>(endpoint: string): Promise<T> {
  const response = await setupAxios.get<T>(endpoint);
  return response.data;
}

// POST request không có body
async function apiPost(endpoint: string): Promise<unknown> {
  const response = await setupAxios.post(endpoint);
  return response.data ?? null;
}

// PUT request có JSON body
async function apiPutJson<T>(
  endpoint: string,
  body: unknown,
): Promise<T | null> {
  const response = await setupAxios.put<T>(endpoint, body);
  return response.data ?? null;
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
function normalizeDateTime(
  date: string,
  isEndDate = false,
): string {
  if (!date) return date;

  // Nếu đã là DateTime thì giữ nguyên
  if (date.includes("T")) {
    return date;
  }

  return isEndDate
    ? `${date}T23:59:59`
    : `${date}T00:00:00`;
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
  const storedTickets = readStorage<unknown>(
    TICKET_KEY,
    mockTickets,
  );

  if (!Array.isArray(storedTickets) || storedTickets.length === 0) {
    saveStorage(TICKET_KEY, [...mockTickets]);
    return [...mockTickets];
  }

  return storedTickets as Ticket[];
}

function getRules(): TicketRule[] {
  const storedRules = readStorage<unknown>(
    RULE_KEY,
    mockTicketRules,
  );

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
    return apiRequest<TicketDashboardStatus>(
      "/api/Dashboard/tickets/status",
    );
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
    const params = new URLSearchParams();

    params.append("page", String(page));
    params.append("pageSize", String(pageSize));

    // Tìm kiếm theo từ khóa
    if (filters.keyword?.trim()) {
      params.append("keyword", filters.keyword.trim());
    }

    // Lọc theo tên dịch vụ
    if (filters.serviceName?.trim()) {
      params.append("serviceName", filters.serviceName.trim());
    }

    // Lọc theo trạng thái
    if (filters.status) {
      params.append("status", String(filters.status));
    }

    // Lọc từ ngày
    if (filters.startDate) {
      params.append(
        "startDate",
        normalizeDateTime(filters.startDate),
      );
    }

    // Lọc đến ngày
    if (filters.endDate) {
      params.append(
        "endDate",
        normalizeDateTime(filters.endDate, true),
      );
    }

    return apiRequest<ApiPageResult<ApiTicket>>(
      `/api/Stickers/tickets?${params.toString()}`,
    );
  },

  // ==================== ISSUE TICKET API ====================

  // API 3: Cấp số mới
  async issueTicketApi(
    serviceId: number,
    counterId = COUNTER_ID,
  ): Promise<unknown> {
    if (!Number.isInteger(serviceId) || serviceId <= 0) {
      throw new Error("ID dịch vụ không hợp lệ.");
    }

    let userId = 4;

    try {
      const token = localStorage.getItem("accessToken") ?? "";
      const payload = JSON.parse(atob(token.split(".")[1]));

      userId = Number(payload?.UserId) || 4;
    } catch {
      // Sử dụng userId mặc định nếu không đọc được token
    }

    return apiPost(
      `/api/Kiosk/ticket/${serviceId}?counterId=${counterId}&userId=${userId}`,
    );
  },

  // ==================== NUMBER FORMULAR API ====================

  // Lấy toàn bộ quy tắc cấp số từ backend
  async getNumberFormulasApi(): Promise<ApiNumberFormula[]> {
    return apiRequest<ApiNumberFormula[]>(
      "/api/NumberFomular/All",
    );
  },

  // Cập nhật một quy tắc cấp số
  async updateNumberFormulaApi(
    formula: ApiNumberFormula,
  ): Promise<void> {
    if (!formula.id || formula.id <= 0) {
      throw new Error("ID quy tắc cấp số không hợp lệ.");
    }

    await apiPutJson(
      `/api/NumberFomular?id=${formula.id}`,
      formula,
    );
  },

  // Đặt lại bộ đếm của một quy tắc
  async resetNumberFormulaApi(id: number): Promise<void> {
    if (!Number.isInteger(id) || id <= 0) {
      throw new Error("ID quy tắc cấp số không hợp lệ.");
    }

    await apiPost(`/api/NumberFomular/reset?id=${id}`);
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
      result = result.filter(
        (ticket) => ticket.status === filters.status,
      );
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

    const rule = rules.find(
      (r) => r.serviceName === serviceName,
    );

    if (!rule) {
      throw new Error(
        "Không tìm thấy quy tắc cấp số của dịch vụ.",
      );
    }

    if (rule.currentNumber > rule.endNumber) {
      throw new Error("Dải số của dịch vụ đã hết.");
    }

    const number = `${rule.prefix}${String(
      rule.currentNumber,
    ).padStart(4, "0")}`;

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
      r.id === rule.id
        ? {
            ...r,
            currentNumber: r.currentNumber + 1,
          }
        : r,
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
