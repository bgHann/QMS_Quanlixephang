
import type {
  Service,
  ServiceListParams,
  ServiceAssignmentMethod,
  ServiceSchedule,
  ServiceStatus,
} from "../../types/service";

import { servicesMock, countersMock } from "../../mock/services.mock";

const API_BASE_URL =
  process.env.REACT_APP_API_URL || "http://localhost:5201";

// ==================== API TYPES ====================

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

const CREATED_SERVICES_KEY = "qms_created_services";
const UPDATED_SERVICES_KEY = "qms_updated_services";
const DELETED_SERVICES_KEY = "qms_deleted_services";

// ==================== API REQUEST ====================

async function apiGet<T>(endpoint: string): Promise<T> {
  const response = await fetch(`${API_BASE_URL}${endpoint}`, {
    method: "GET",
    headers: {
      Accept: "application/json",
    },
  });

  if (!response.ok) {
    const errorText = await response.text();

    throw new Error(
      `API ${response.status}: ${errorText || response.statusText}`,
    );
  }

  return response.json() as Promise<T>;
}

// ==================== LOCAL TYPES ====================

export interface ServiceCreateValues {
  serviceCode: string;
  serviceName: string;
  description: string;

  status: ServiceStatus;
  assignmentMethod: ServiceAssignmentMethod;

  schedule?: ServiceSchedule;

  imageUrl?: string;
}

// ==================== LOCAL STORAGE ====================

const getCreatedServices = (): Service[] => {
  try {
    const stored = localStorage.getItem(CREATED_SERVICES_KEY);

    if (!stored) {
      return [];
    }

    const parsed: unknown = JSON.parse(stored);

    if (!Array.isArray(parsed)) {
      return [];
    }

    return parsed.filter(
      (service): service is Service =>
        typeof service === "object" &&
        service !== null &&
        typeof service.serviceId === "string" &&
        typeof service.serviceCode === "string" &&
        typeof service.serviceName === "string" &&
        typeof service.status === "string" &&
        Array.isArray(service.counterIds),
    );
  } catch {
    return [];
  }
};

const getUpdatedServices = (): Service[] => {
  try {
    const stored = localStorage.getItem(UPDATED_SERVICES_KEY);

    if (!stored) return [];

    const parsed: unknown = JSON.parse(stored);

    if (!Array.isArray(parsed)) return [];

    return parsed.filter(
      (service): service is Service =>
        typeof service === "object" &&
        service !== null &&
        typeof service.serviceId === "string" &&
        typeof service.serviceCode === "string" &&
        typeof service.serviceName === "string" &&
        typeof service.status === "string" &&
        Array.isArray(service.counterIds),
    );
  } catch {
    return [];
  }
};

const getDeletedServiceIds = (): string[] => {
  try {
    const stored = localStorage.getItem(DELETED_SERVICES_KEY);

    if (!stored) {
      return [];
    }

    const parsed: unknown = JSON.parse(stored);

    if (!Array.isArray(parsed)) {
      return [];
    }

    return parsed.filter((id): id is string => typeof id === "string");
  } catch {
    return [];
  }
};

const getAllServices = (): Service[] => {
  const originalServices = [...getCreatedServices(), ...servicesMock];

  const updatedServices = getUpdatedServices();

  const deletedIds = new Set(getDeletedServiceIds());

  const updatedMap = new Map(
    updatedServices.map((service) => [service.serviceId, service]),
  );

  return originalServices
    .filter((service) => !deletedIds.has(service.serviceId))
    .map((service) => updatedMap.get(service.serviceId) ?? service);
};

// ==================== SERVICE SERVICE ====================

export const serviceService = {
  // API: Lấy danh sách dịch vụ từ backend
  getActiveApiServices: async (): Promise<ApiService[]> => {
    const result = await apiGet<ApiServicePageResult>(
      "/api/Services/getAllServices?page=1&pageSize=100",
    );

    if (!result || !Array.isArray(result.items)) {
      throw new Error("Dữ liệu danh sách dịch vụ không hợp lệ.");
    }

    return result.items.filter(
      (service) =>
        service.status?.toLowerCase() === "active",
    );
  },

  // Tạo dịch vụ local
  create: async (values: ServiceCreateValues): Promise<Service> => {
    const createdServices = getCreatedServices();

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

    const allServices = getAllServices();

    const isDuplicate = allServices.some(
      (service) =>
        service.serviceCode.trim().toLowerCase() === serviceCode.toLowerCase(),
    );

    if (isDuplicate) {
      throw new Error(`Mã dịch vụ "${serviceCode}" đã tồn tại`);
    }

    const newService: Service = {
      serviceId: crypto.randomUUID(),
      serviceCode,
      serviceName,
      description,
      status: values.status,
      assignmentMethod: values.assignmentMethod,
      schedule: values.schedule,
      imageUrl: values.imageUrl,
      counterIds: [],
      createdAt: new Date().toISOString().slice(0, 10),
    };

    const nextServices = [...createdServices, newService];

    localStorage.setItem(CREATED_SERVICES_KEY, JSON.stringify(nextServices));

    return newService;
  },

  // Cập nhật dịch vụ local
  update: async (
    serviceId: string,
    values: ServiceCreateValues,
  ): Promise<Service> => {
    const allServices = getAllServices();

    const existingService = allServices.find(
      (service) => service.serviceId === serviceId,
    );

    if (!existingService) {
      throw new Error("Không tìm thấy dịch vụ cần cập nhật");
    }

    const serviceCode = existingService.serviceCode;
    const serviceName = values.serviceName.trim();
    const description = values.description.trim();

    if (!serviceCode || !serviceName || !description) {
      throw new Error("Vui lòng nhập đầy đủ thông tin bắt buộc");
    }

    const duplicateCode = allServices.some(
      (service) =>
        service.serviceId !== serviceId &&
        service.serviceCode.trim().toLowerCase() === serviceCode.toLowerCase(),
    );

    if (duplicateCode) {
      throw new Error(`Mã dịch vụ "${serviceCode}" đã tồn tại`);
    }

    const updatedService: Service = {
      ...existingService,
      serviceCode,
      serviceName,
      description,
      assignmentMethod: values.assignmentMethod,
      status: values.status,
      schedule: values.schedule,
      imageUrl: values.imageUrl ?? existingService.imageUrl,
    };

    const createdServices = getCreatedServices();

    const isCreatedService = createdServices.some(
      (service) => service.serviceId === serviceId,
    );

    if (isCreatedService) {
      const nextCreatedServices = createdServices.map((service) =>
        service.serviceId === serviceId ? updatedService : service,
      );

      localStorage.setItem(
        CREATED_SERVICES_KEY,
        JSON.stringify(nextCreatedServices),
      );

      return updatedService;
    }

    const updatedServices = getUpdatedServices().filter(
      (service) => service.serviceId !== serviceId,
    );

    localStorage.setItem(
      UPDATED_SERVICES_KEY,
      JSON.stringify([...updatedServices, updatedService]),
    );

    return updatedService;
  },

  // Lấy danh sách dịch vụ local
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

    const searchValue = keyword.trim().toLowerCase();

    const allServices = getAllServices();

    const filteredServices = allServices.filter((service) => {
      const matchesKeyword =
        service.serviceCode.toLowerCase().includes(searchValue) ||
        service.serviceName.toLowerCase().includes(searchValue);

      const matchesStatus = status === undefined || service.status === status;

      const matchesFromDate = !fromDate || service.createdAt >= fromDate;

      const matchesToDate = !toDate || service.createdAt <= toDate;

      return (
        matchesKeyword && matchesStatus && matchesFromDate && matchesToDate
      );
    });

    const startIndex = (page - 1) * pageSize;

    const paginatedServices = filteredServices.slice(
      startIndex,
      startIndex + pageSize,
    );

    return {
      items: paginatedServices,
      page,
      pageSize,
      total: filteredServices.length,
    };
  },

  // Lấy chi tiết dịch vụ local
  getById: async (serviceId: string): Promise<Service | null> => {
    const allServices = getAllServices();

    return (
      allServices.find((service) => service.serviceId === serviceId) ?? null
    );
  },

  // Xóa nhiều dịch vụ local
  deleteMany: async (serviceIds: string[]): Promise<number> => {
    const uniqueIds = Array.from(new Set(serviceIds));

    if (uniqueIds.length === 0) {
      throw new Error("Vui lòng chọn ít nhất một dịch vụ");
    }

    const existingIds = new Set(
      getAllServices().map((service) => service.serviceId),
    );

    const validIds = uniqueIds.filter((id) => existingIds.has(id));

    if (validIds.length === 0) {
      throw new Error("Không tìm thấy dịch vụ cần xóa");
    }

    const idsToDelete = new Set(validIds);

    const remainingCreatedServices = getCreatedServices().filter(
      (service) => !idsToDelete.has(service.serviceId),
    );

    localStorage.setItem(
      CREATED_SERVICES_KEY,
      JSON.stringify(remainingCreatedServices),
    );

    const remainingUpdatedServices = getUpdatedServices().filter(
      (service) => !idsToDelete.has(service.serviceId),
    );

    localStorage.setItem(
      UPDATED_SERVICES_KEY,
      JSON.stringify(remainingUpdatedServices),
    );

    const deletedIds = new Set([...getDeletedServiceIds(), ...validIds]);

    localStorage.setItem(
      DELETED_SERVICES_KEY,
      JSON.stringify(Array.from(deletedIds)),
    );

    return validIds.length;
  },

  // Chuyển danh sách mã quầy thành tên quầy
  getCounterNames: (counterIds: string[]): string[] => {
    return counterIds.map((counterId) => countersMock[counterId] ?? counterId);
  },
};
