import axios from "axios";
import { SERVICE_STATUS } from "../../types/service";
import type {
  Service,
  ServiceAssignmentMethod,
  ServiceListParams,
  ServiceSchedule,
  ServiceScheduleDay,
  ServiceStatus,
} from "../../types/service";
import { SERVICE_HISTORY_STATUS } from "../../types/serviceHistory";
import type {
  ServiceHistory,
  ServiceHistoryStatus,
} from "../../types/serviceHistory";
import type { PageResult } from "../../types/common";

const extractApiErrorMessage = (error: unknown, fallback: string): string => {
  if (axios.isAxiosError(error)) {
    const data = error.response?.data as
      | string
      | { message?: string; title?: string; error?: string; errors?: Record<string, string[]> }
      | undefined;

    if (typeof data === "string" && data.trim()) {
      const firstLine = data.split("\n")[0]?.trim();
      const colonIdx = firstLine.indexOf(":");
      return firstLine.startsWith("System.") && colonIdx !== -1
        ? firstLine.slice(colonIdx + 1).trim()
        : firstLine;
    }

    if (data && typeof data === "object") {
      if (data.message) return data.message;
      if (data.error) return data.error;
      if (data.title) return data.title;
      if (data.errors) {
        const firstErr = Object.values(data.errors).flat()[0];
        if (firstErr) return firstErr;
      }
    }

    if (error.message) return error.message;
  }

  return error instanceof Error && error.message ? error.message : fallback;
};

const computeTotalItems = (
  totalPages: number,
  page: number,
  pageSize: number,
  itemCount: number,
): number => {
  if (!Number.isFinite(totalPages) || totalPages <= 0) return 0;
  return page >= totalPages
    ? (totalPages - 1) * pageSize + itemCount
    : totalPages * pageSize;
};

// ==================== API TYPES (dùng cho module khác) ====================

export interface ApiService {
  id: number;
  serviceCode: string;
  serviceName: string;
  counterIds: string[];
  status: string;
  createdAt: string;
  description?: string;
  assignmentMethod?: string;
  imageUrl?: string | null;
}

export interface ApiServicePageResult {
  items: ApiService[];
  page: number;
  pageSize: number;
  total: number;
}

export interface ServicePageResult {
  items: Service[];
  page: number;
  pageSize: number;
  total: number;
}

export interface ServiceCreateValues {
  serviceCode: string;
  serviceName: string;
  description: string;
  counterIds?: string[];

  status: ServiceStatus;
  assignmentMethod: ServiceAssignmentMethod;

  schedule?: ServiceSchedule;

  imageUrl?: string;
}

export interface ServiceHistoryListParams {
  page?: number;
  pageSize?: number;
  keyword?: string;
  status?: ServiceHistoryStatus;
  fromDate?: string;
  toDate?: string;
}

// ==================== KIỂU DỮ LIỆU BE TRẢ VỀ (nội bộ) ====================

interface ApiServiceScheduleDay {
  enabled?: boolean;
  startTime?: string | null;
  endTime?: string | null;
  shiftIds?: string[] | null;
}

interface ApiServiceRaw {
  id?: number;
  serviceId?: number | string;
  serviceCode?: string | null;
  serviceName?: string | null;
  counterIds?: string[] | null;
  status?: string | null;
  createdAt?: string | null;
  description?: string | null;
  assignmentMethod?: string | null;
  schedule?: Record<string, ApiServiceScheduleDay> | null;
  imageUrl?: string | null;
}

interface ApiServiceListResponse {
  items?: ApiServiceRaw[];
  page?: number;
  pageSize?: number;
  total?: number;
}

interface ApiServiceHistoryItem {
  id?: string | number;
  serviceId?: string | number;
  serviceCode?: string | null;
  ticketNumber?: string | null;
  status?: string | null;
  performedBy?: string | null;
  usedAt?: string | null;
  counterName?: string | null;
}

interface ApiServiceHistoryResponse {
  items?: ApiServiceHistoryItem[];
  page?: number;
  pageSize?: number;
  total?: number;
}

interface ApiCounterItem {
  id?: string | number;
  name?: string | null;
}

const API_SHIFT_ID_TO_CODE: Record<string, string> = {
  "1": "CA_01",
  "2": "CA_02",
  "3": "CA_03",
};

const normalizeServiceStatus = (status?: string | null): ServiceStatus => {
  const normalized = (status ?? "").trim().toUpperCase();
  if (normalized === "INACTIVE" || normalized === "NGUNG_HOAT_DONG") {
    return SERVICE_STATUS.INACTIVE;
  }
  return SERVICE_STATUS.ACTIVE;
};

const toApiServiceStatus = (status: ServiceStatus): string => {
  return status === SERVICE_STATUS.INACTIVE ? "Inactive" : "Active";
};

const normalizeAssignmentMethod = (
  method?: string | null,
): ServiceAssignmentMethod => {
  const normalized = (method ?? "").trim().toUpperCase();
  if (normalized === "ASSIGN_ON_CALL" || normalized === "MANUAL") {
    return "ASSIGN_ON_CALL";
  }
  return "ASSIGN_ON_ISSUE";
};

const normalizeScheduleFromApi = (
  raw?: Record<string, ApiServiceScheduleDay> | null,
): ServiceSchedule | undefined => {
  if (!raw || typeof raw !== "object") {
    return undefined;
  }

  const normalized: ServiceSchedule = {};
  for (const [dayKey, day] of Object.entries(raw)) {
    if (!day || typeof day !== "object") continue;
    const normalizedDayKey = dayKey.trim().toLowerCase();
    const mappedShiftIds = Array.isArray(day.shiftIds)
      ? day.shiftIds.map((id) => API_SHIFT_ID_TO_CODE[String(id)] ?? String(id))
      : [];

    const scheduleDay: ServiceScheduleDay = {
      enabled: Boolean(day.enabled),
      startTime: day.startTime ?? undefined,
      endTime: day.endTime ?? undefined,
      shiftIds: mappedShiftIds,
    };
    normalized[normalizedDayKey] = scheduleDay;
  }

  return normalized;
};

const normalizeImageUrl = (raw?: string | null): string | undefined => {
  if (!raw) return undefined;
  const trimmed = raw.trim();
  if (!trimmed) return undefined;
  if (
    trimmed.startsWith("data:") ||
    trimmed.startsWith("http://") ||
    trimmed.startsWith("https://") ||
    trimmed.startsWith("/")
  ) {
    return trimmed;
  }

  // Backend stores raw bytes and serializes as base64 without data URI prefix
  let mime = "image/png";
  if (trimmed.startsWith("/9j/")) {
    mime = "image/jpeg";
  } else if (trimmed.startsWith("UklGR")) {
    mime = "image/webp";
  }
  return `data:${mime};base64,${trimmed}`;
};

const mapApiService = (item: ApiServiceRaw): Service => {
  const rawId = item.id ?? item.serviceId ?? "";
  return {
    serviceId: String(rawId),
    serviceCode: item.serviceCode ?? "",
    serviceName: item.serviceName ?? "",
    counterIds: Array.isArray(item.counterIds)
      ? item.counterIds.map(String)
      : [],
    status: normalizeServiceStatus(item.status),
    createdAt: item.createdAt ?? "",
    description: item.description ?? undefined,
    assignmentMethod: normalizeAssignmentMethod(item.assignmentMethod),
    schedule: normalizeScheduleFromApi(item.schedule),
    imageUrl: normalizeImageUrl(item.imageUrl),
  };
};

const normalizeHistoryStatus = (status?: string | null): ServiceHistoryStatus => {
  const normalized = (status ?? "").trim().toUpperCase();
  if (normalized === "COMPLETED" || normalized === "DONE") {
    return SERVICE_HISTORY_STATUS.COMPLETED;
  }
  if (
    normalized === "IN_PROGRESS" ||
    normalized === "INPROGRESS" ||
    normalized === "PROCESSING"
  ) {
    return SERVICE_HISTORY_STATUS.IN_PROGRESS;
  }
  if (normalized === "SKIPPED" || normalized === "ABSENT") {
    return SERVICE_HISTORY_STATUS.ABSENT;
  }
  return SERVICE_HISTORY_STATUS.WAITING;
};

const toApiHistoryStatus = (status: ServiceHistoryStatus): string => {
  switch (status) {
    case SERVICE_HISTORY_STATUS.COMPLETED:
      return "Completed";
    case SERVICE_HISTORY_STATUS.IN_PROGRESS:
      return "InProgress";
    case SERVICE_HISTORY_STATUS.ABSENT:
      return "Skipped";
    case SERVICE_HISTORY_STATUS.WAITING:
    default:
      return "Waiting";
  }
};

const formatUtcDateStart = (date?: string): string | undefined =>
  date ? `${date}T00:00:00Z` : undefined;

const formatUtcDateEnd = (date?: string): string | undefined =>
  date ? `${date}T23:59:59Z` : undefined;

// ==================== SERVICE SERVICE ====================

export const serviceService = {
  // Lấy danh sách dịch vụ đang hoạt động (dùng cho module cấp số)
  getActiveApiServices: async (): Promise<ApiService[]> => {
    try {
      const res = await axios.get<ApiServicePageResult>(
        "/api/Services/getAllServices",
        { params: { page: 1, pageSize: 100 } },
      );

      if (!res.data || !Array.isArray(res.data.items)) {
        throw new Error("Dữ liệu danh sách dịch vụ không hợp lệ.");
      }

      return res.data.items.filter(
        (service) => service.status?.toLowerCase() === "active",
      );
    } catch (error) {
      throw new Error(
        extractApiErrorMessage(error, "Không thể tải danh sách dịch vụ"),
      );
    }
  },

  // Tạo dịch vụ
  create: async (values: ServiceCreateValues): Promise<Service> => {
    const serviceCode = values.serviceCode.trim();
    const serviceName = values.serviceName.trim();
    const description = values.description.trim();

    if (!serviceCode) {
      throw new Error("Mã dịch vụ không được để trống");
    }
    if (!serviceName) {
      throw new Error("Tên dịch vụ không được để trống");
    }
    if (!description) {
      throw new Error("Mô tả không được để trống");
    }

    try {
      const res = await axios.post<ApiServiceRaw>("/api/Services/create", {
        serviceCode,
        serviceName,
        description,
        status: toApiServiceStatus(values.status),
        assignmentMethod: values.assignmentMethod,
        counterIds: (values.counterIds ?? []).map(String),
        schedule: values.schedule ?? {},
        imageUrl: values.imageUrl ?? null,
      });

      return mapApiService(res.data);
    } catch (error) {
      throw new Error(
        extractApiErrorMessage(error, "Không thể thêm dịch vụ. Vui lòng thử lại."),
      );
    }
  },

  // Cập nhật dịch vụ
  update: async (
    serviceId: string,
    values: ServiceCreateValues,
  ): Promise<Service> => {
    const serviceCode = values.serviceCode.trim();
    const serviceName = values.serviceName.trim();
    const description = values.description.trim();

    if (!serviceCode || !serviceName || !description) {
      throw new Error("Vui lòng nhập đầy đủ thông tin bắt buộc");
    }

    try {
      const res = await axios.put<ApiServiceRaw>(
        `/api/Services/${encodeURIComponent(serviceId)}/edit`,
        {
          serviceCode,
          serviceName,
          description,
          status: toApiServiceStatus(values.status),
          assignmentMethod: values.assignmentMethod,
          schedule: values.schedule ?? {},
          imageUrl: values.imageUrl ?? null,
        },
      );

      return mapApiService(res.data);
    } catch (error) {
      throw new Error(
        extractApiErrorMessage(
          error,
          "Không thể cập nhật dịch vụ. Vui lòng thử lại.",
        ),
      );
    }
  },

  // Lấy danh sách dịch vụ (phân trang phía server)
  getList: async (
    params: ServiceListParams = {},
  ): Promise<ServicePageResult> => {
    const {
      page = 1,
      pageSize = 10,
      keyword = "",
      status,
      fromDate,
      toDate,
    } = params;

    try {
      const res = await axios.get<ApiServiceListResponse>(
        "/api/Services/getAllServices",
        {
          params: {
            page,
            pageSize,
            keyword: keyword.trim() || undefined,
            status: status ? toApiServiceStatus(status) : undefined,
            fromDate: formatUtcDateStart(fromDate),
            toDate: formatUtcDateEnd(toDate),
          },
        },
      );

      const rawItems = Array.isArray(res.data?.items) ? res.data.items : [];
      const items = rawItems.map(mapApiService);
      const totalPages = Number(res.data?.total ?? 0);

      return {
        items,
        page: Number(res.data?.page ?? page),
        pageSize: Number(res.data?.pageSize ?? pageSize),
        total: computeTotalItems(totalPages, page, pageSize, items.length),
      };
    } catch (error) {
      throw new Error(
        extractApiErrorMessage(error, "Không thể tải danh sách dịch vụ"),
      );
    }
  },

  // Lấy chi tiết dịch vụ
  getById: async (serviceId: string): Promise<Service | null> => {
    if (!serviceId) return null;

    try {
      const res = await axios.get<ApiServiceRaw>(
        `/api/Services/${encodeURIComponent(serviceId)}`,
      );
      if (!res.data) return null;
      return mapApiService(res.data);
    } catch (error) {
      if (axios.isAxiosError(error) && error.response?.status === 404) {
        return null;
      }
      throw new Error(
        extractApiErrorMessage(error, "Không thể tải thông tin dịch vụ"),
      );
    }
  },

  // Xóa nhiều dịch vụ
  deleteMany: async (serviceIds: string[]): Promise<number> => {
    const numericIds = Array.from(
      new Set(
        serviceIds
          .map((id) => Number(id))
          .filter((id) => Number.isInteger(id) && id > 0),
      ),
    );

    if (numericIds.length === 0) {
      throw new Error("Vui lòng chọn ít nhất một dịch vụ hợp lệ");
    }

    try {
      await axios.delete("/api/Services/delete", {
        data: { serviceIds: numericIds },
      });
      return numericIds.length;
    } catch (error) {
      throw new Error(
        extractApiErrorMessage(error, "Không thể xóa dịch vụ. Vui lòng thử lại."),
      );
    }
  },

  getHistory: async (
    serviceId: string,
    params: ServiceHistoryListParams = {},
  ): Promise<PageResult<ServiceHistory>> => {
    const {
      page = 1,
      pageSize = 10,
      keyword = "",
      status,
      fromDate,
      toDate,
    } = params;

    try {
      const res = await axios.get<ApiServiceHistoryResponse>(
        `/api/Services/${encodeURIComponent(serviceId)}/history`,
        {
          params: {
            page,
            pageSize,
            keyword: keyword.trim() || undefined,
            status: status ? toApiHistoryStatus(status) : undefined,
            fromDate: formatUtcDateStart(fromDate),
            toDate: formatUtcDateEnd(toDate),
          },
        },
      );

      const rawItems = Array.isArray(res.data?.items) ? res.data.items : [];
      const items: ServiceHistory[] = rawItems.map((item) => ({
        id: String(item.id ?? ""),
        serviceId: String(item.serviceId ?? serviceId),
        ticketNumber: item.ticketNumber ?? "",
        status: normalizeHistoryStatus(item.status),
        performedBy: item.performedBy ?? "-",
        usedAt: item.usedAt ?? "",
        counterName: item.counterName ?? "-",
      }));

      return {
        items,
        page: Number(res.data?.page ?? page),
        pageSize: Number(res.data?.pageSize ?? pageSize),
        total: Number(res.data?.total ?? items.length),
      };
    } catch (error) {
      throw new Error(
        extractApiErrorMessage(error, "Không thể tải lịch sử sử dụng dịch vụ"),
      );
    }
  },
  getCounterOptions: async (): Promise<{ value: string; label: string }[]> => {
    const res = await axios.get<{ items?: ApiCounterItem[] }>("/api/Counters", {
      params: { page: 1, pageSize: 100 },
    });

    return (res.data.items ?? [])
      .filter((counter) => counter.id !== undefined)
      .map((counter) => {
        const name = (counter.name ?? "").trim();
        return {
          value: String(counter.id),
          label: /^\d+$/.test(name) ? `Quầy ${name}` : name || `Quầy ${counter.id}`,
        };
      });
  },

  getAllCounterMap: async (): Promise<Record<string, string>> => {
    try {
      const res = await axios.get<{ items?: ApiCounterItem[] }>(
        "/api/Counters",
        { params: { page: 1, pageSize: 100 } },
      );
      const map: Record<string, string> = {};
      const items = Array.isArray(res.data?.items) ? res.data.items : [];
      for (const counter of items) {
        if (counter.id !== undefined && counter.name) {
          const idStr = String(counter.id);
          const displayName = /^\d+$/.test(counter.name.trim())
            ? `Quầy ${counter.name.trim()}`
            : counter.name.trim();
          map[idStr] = displayName;
          map[counter.name.trim()] = displayName;
        }
      }
      return map;
    } catch {
      return {};
    }
  },

  getCounterNames: (
    counterIds: string[],
    counterMap: Record<string, string> = {},
  ): string[] => {
    return counterIds.map((counterId) => {
      if (counterMap[counterId]) {
        return counterMap[counterId];
      }
      if (/^\d+$/.test(counterId.trim())) {
        return `Quầy ${counterId.trim()}`;
      }
      return counterId;
    });
  },
};