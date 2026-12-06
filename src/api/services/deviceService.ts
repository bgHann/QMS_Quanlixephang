import axios from "axios";
import { decodeToken } from "../../utils/decodeToken";
import {
  CONNECTION_STATUS,
  DEVICE_AVAILABILITY,
  DEVICE_TYPE,
} from "../../constants/enums";
import type {
  ConnectionStatus,
  DeviceAvailability,
  DeviceType,
} from "../../constants/enums";
import type { Device, DeviceListParams } from "../../types/device";
import type { PageResult } from "../../types/common";
import { serviceService } from "./serviceService";

const API_BASE_URL =
  process.env.REACT_APP_API_BASE_URL ?? "https://alta-api.local:5094";

const apiClient = axios.create({
  baseURL: API_BASE_URL,
  headers: { "Content-Type": "application/json" },
});

apiClient.interceptors.request.use((config) => {
  try {
    const token = localStorage.getItem("accessToken");
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
  } catch {
    // Bỏ qua nếu trình duyệt chặn localStorage
  }
  return config;
});

const getUnitIdFromToken = (): number => {
  try {
    const token = localStorage.getItem("accessToken");
    if (!token) return 1;
    const parsed = Number(decodeToken(token)?.UnitId);
    return Number.isFinite(parsed) && parsed > 0 ? parsed : 1;
  } catch {
    return 1;
  }
};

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

export type DeviceUpdate = Pick<
  Device,
  "deviceName" | "deviceType" | "availability" | "serviceIds" | "description"
>;

export type DeviceCreate = Pick<
  Device,
  | "deviceCode"
  | "deviceName"
  | "deviceType"
  | "availability"
  | "serviceIds"
  | "description"
> & {
  templateId?: string;
};

interface ApiDeviceListItem {
  deviceId?: number | string;
  deviceCode?: string | null;
  deviceName?: string | null;
  deviceType?: string | null;
  availability?: string | null;
  connectionStatus?: string | null;
  ipAddress?: string | null;
  volume?: number | null;
  showQueue?: boolean | null;
  kioskTemplateId?: string | null;
  serviceIds?: string[] | null;
  counterIds?: string[] | null;
  description?: string | null;
}

interface ApiDeviceDetail {
  deviceId?: number | string;
  deviceCode?: string | null;
  deviceName?: string | null;
  deviceType?: string | null;
  password?: string | null;
  availability?: string | null;
  connectionStatus?: string | null;
  ipAddress?: string | null;
  volume?: number | null;
  showQueue?: boolean | null;
  kioskTemplateId?: string | null;
  serviceIds?: string[] | null;
  counterIds?: string[] | null;
  description?: string | null;
}

interface ApiDeviceListResponse {
  items?: ApiDeviceListItem[];
  page?: number;
  pageSize?: number;
  total?: number;
}

const normalizeDeviceType = (raw?: string | null): DeviceType => {
  const value = (raw ?? "").trim().toUpperCase();
  if (value === "KIOSK") return DEVICE_TYPE.KIOSK;
  if (value === "DISPLAY" || value === "MAIN_DISPLAY") {
    return DEVICE_TYPE.MAIN_DISPLAY;
  }
  if (value === "COUNTER_DISPLAY") return DEVICE_TYPE.COUNTER_DISPLAY;
  if (value === "RATING_DEVICE") return DEVICE_TYPE.RATING_DEVICE;
  return (raw?.trim() as DeviceType) || DEVICE_TYPE.KIOSK;
};

const normalizeAvailability = (raw?: string | null): DeviceAvailability => {
  const value = (raw ?? "").trim().toUpperCase();
  if (value === "INACTIVE" || value === "UNAVAILABLE") {
    return DEVICE_AVAILABILITY.UNAVAILABLE;
  }
  return DEVICE_AVAILABILITY.AVAILABLE;
};

const normalizeConnectionStatus = (raw?: string | null): ConnectionStatus => {
  const value = (raw ?? "").trim().toUpperCase();
  if (value === "CONNECTED") {
    return CONNECTION_STATUS.CONNECTED;
  }
  return CONNECTION_STATUS.DISCONNECTED;
};

const mapApiDevice = (
  item: ApiDeviceListItem,
  detail?: ApiDeviceDetail | null,
): Device => {
  const mergedServiceIds =
    Array.isArray(item.serviceIds) && item.serviceIds.length > 0
      ? item.serviceIds.map(String)
      : Array.isArray(detail?.serviceIds)
        ? detail?.serviceIds.map(String) ?? []
        : [];

  return {
    deviceId: String(item.deviceId ?? detail?.deviceId ?? ""),
    deviceCode: item.deviceCode ?? detail?.deviceCode ?? "",
    deviceName: item.deviceName ?? detail?.deviceName ?? "",
    deviceType: normalizeDeviceType(item.deviceType ?? detail?.deviceType),
    availability: normalizeAvailability(
      item.availability ?? detail?.availability,
    ),
    connectionStatus: normalizeConnectionStatus(
      detail?.connectionStatus ?? item.connectionStatus,
    ),
    ipAddress: detail?.ipAddress ?? item.ipAddress ?? undefined,
    password: detail?.password ?? undefined,
    volume: Number(detail?.volume ?? item.volume ?? 0),
    showQueue: Boolean(item.showQueue ?? detail?.showQueue ?? false),
    kioskTemplateId:
      item.kioskTemplateId ?? detail?.kioskTemplateId ?? undefined,
    serviceIds: mergedServiceIds,
    counterIds: Array.isArray(item.counterIds)
      ? item.counterIds.map(String)
      : [],
    description: item.description ?? detail?.description ?? undefined,
  };
};

/**
 * Resolves any mix of service codes, IDs, or names into backend `serviceCode`s
 * because CreateDevice/UpdateDevice match against `Service.ServiceId` (e.g. "SRV001")
 * while `Device/getAll` returns `Service.ServiceName` (e.g. "Khám Bệnh").
 */
const resolveServiceCodes = async (values: string[]): Promise<string[]> => {
  if (values.length === 0) return [];
  try {
    const res = await serviceService.getList({ page: 1, pageSize: 1000 });
    return values.map((entry) => {
      const trimmed = entry.trim();
      const matched = res.items.find(
        (svc) =>
          svc.serviceCode.toLowerCase() === trimmed.toLowerCase() ||
          svc.serviceName.toLowerCase() === trimmed.toLowerCase() ||
          svc.serviceId === trimmed,
      );
      return matched ? matched.serviceCode : trimmed;
    });
  } catch {
    return values;
  }
};

export const deviceService = {
  create: async (values: DeviceCreate): Promise<Device> => {
    const deviceCode = values.deviceCode.trim();
    const deviceName = values.deviceName.trim();

    if (!deviceCode) {
      throw new Error("Mã thiết bị không được để trống");
    }
    if (!deviceName) {
      throw new Error("Tên thiết bị không được để trống");
    }
    if (values.serviceIds.length === 0) {
      throw new Error("Vui lòng chọn ít nhất một dịch vụ");
    }

    try {
      const unitId = getUnitIdFromToken();
      const resolvedServiceCodes = await resolveServiceCodes(values.serviceIds);

      await apiClient.post(
        "/api/Device/create",
        {
          deviceCode,
          deviceName,
          deviceType: values.deviceType,
          availability: values.availability,
          serviceIds: resolvedServiceCodes,
          description: values.description?.trim() ?? "",
          templateId: values.templateId ?? "",
        },
        { params: { unitId } },
      );

      // Re-fetch to obtain the generated numeric deviceId and full server record
      const listRes = await apiClient.get<ApiDeviceListResponse>(
        "/api/Device/getAll",
        {
          params: {
            page: 1,
            pageSize: 20,
            keyword: deviceCode,
          },
        },
      );

      const created = listRes.data?.items?.find(
        (d) =>
          (d.deviceCode ?? "").trim().toLowerCase() ===
          deviceCode.toLowerCase(),
      );

      if (created) {
        return mapApiDevice(created);
      }

      return {
        deviceId: "",
        deviceCode,
        deviceName,
        deviceType: values.deviceType,
        availability: values.availability,
        connectionStatus: CONNECTION_STATUS.DISCONNECTED,
        volume: 50,
        showQueue: false,
        kioskTemplateId: values.templateId,
        serviceIds: resolvedServiceCodes,
        counterIds: [],
        description: values.description?.trim(),
      };
    } catch (error) {
      throw new Error(
        extractApiErrorMessage(
          error,
          "Không thể thêm thiết bị. Vui lòng thử lại.",
        ),
      );
    }
  },

  getList: async (
    params: DeviceListParams = {},
  ): Promise<PageResult<Device>> => {
    const {
      page = 1,
      pageSize = 10,
      keyword = "",
      availability,
      connectionStatus,
    } = params;

    const searchValue = keyword.trim();

    try {
      // Backend stores mixed casing ("Active"/"AVAILABLE", "Connected"/"CONNECTED")
      // so when status filters are active, fetch full filtered-by-keyword list and filter normalized statuses
      if (availability !== undefined || connectionStatus !== undefined) {
        const res = await apiClient.get<ApiDeviceListResponse>(
          "/api/Device/getAll",
          {
            params: {
              page: 1,
              pageSize: 1000,
              keyword: searchValue || undefined,
            },
          },
        );

        const allItems = (
          Array.isArray(res.data?.items) ? res.data.items : []
        ).map((item) => mapApiDevice(item));

        const filtered = allItems.filter((device) => {
          const matchesAvailability =
            availability === undefined || device.availability === availability;
          const matchesConnection =
            connectionStatus === undefined ||
            device.connectionStatus === connectionStatus;
          return matchesAvailability && matchesConnection;
        });

        const startIndex = (page - 1) * pageSize;
        const paginated = filtered.slice(startIndex, startIndex + pageSize);

        return {
          items: paginated,
          page,
          pageSize,
          total: filtered.length,
        };
      }

      const res = await apiClient.get<ApiDeviceListResponse>(
        "/api/Device/getAll",
        {
          params: {
            page,
            pageSize,
            keyword: searchValue || undefined,
          },
        },
      );

      const rawItems = Array.isArray(res.data?.items) ? res.data.items : [];
      const items = rawItems.map((item) => mapApiDevice(item));
      const totalPages = Number(res.data?.total ?? 0);

      return {
        items,
        page: Number(res.data?.page ?? page),
        pageSize: Number(res.data?.pageSize ?? pageSize),
        total: computeTotalItems(totalPages, page, pageSize, items.length),
      };
    } catch (error) {
      throw new Error(
        extractApiErrorMessage(error, "Không thể tải danh sách thiết bị"),
      );
    }
  },

  getById: async (deviceId: string): Promise<Device | null> => {
    if (!deviceId) return null;

    try {
      const [detailResult, listResult] = await Promise.allSettled([
        apiClient.get<ApiDeviceDetail>(
          `/api/Device/get/${encodeURIComponent(deviceId)}`,
        ),
        apiClient.get<ApiDeviceListResponse>("/api/Device/getAll", {
          params: { page: 1, pageSize: 1000 },
        }),
      ]);

      const detail =
        detailResult.status === "fulfilled" ? detailResult.value.data : null;

      const listItem =
        listResult.status === "fulfilled"
          ? listResult.value.data?.items?.find(
              (item) => String(item.deviceId) === String(deviceId),
            )
          : undefined;

      if (!detail && !listItem) {
        return null;
      }

      return mapApiDevice(
        listItem ?? {
          deviceId,
          deviceCode: detail?.deviceCode,
          deviceName: detail?.deviceName,
          deviceType: detail?.deviceType,
          availability: detail?.availability,
          connectionStatus: detail?.connectionStatus,
          ipAddress: detail?.ipAddress,
          volume: detail?.volume,
          serviceIds: detail?.serviceIds,
          description: detail?.description,
        },
        detail,
      );
    } catch (error) {
      if (axios.isAxiosError(error) && error.response?.status === 404) {
        return null;
      }
      throw new Error(
        extractApiErrorMessage(error, "Không thể tải thông tin thiết bị"),
      );
    }
  },

  updateById: async (
    deviceId: string,
    values: DeviceUpdate,
  ): Promise<Device | null> => {
    try {
      const resolvedServiceCodes = await resolveServiceCodes(values.serviceIds);

      await apiClient.put(`/api/Device/update/${encodeURIComponent(deviceId)}`, {
        deviceName: values.deviceName.trim(),
        deviceType: values.deviceType,
        availability: values.availability,
        serviceIds: resolvedServiceCodes,
        description: values.description?.trim() ?? "",
      });

      return await deviceService.getById(deviceId);
    } catch (error) {
      throw new Error(
        extractApiErrorMessage(
          error,
          "Có lỗi xảy ra khi cập nhật thiết bị",
        ),
      );
    }
  },

  deleteById: async (deviceId: string): Promise<boolean> => {
    const deletedCount = await deviceService.deleteMany([deviceId]);
    return deletedCount > 0;
  },

  deleteMany: async (deviceIds: string[]): Promise<number> => {
    const numericIds = Array.from(
      new Set(
        deviceIds
          .map((id) => Number(id))
          .filter((id) => Number.isInteger(id) && id > 0),
      ),
    );

    if (numericIds.length === 0) {
      return 0;
    }

    try {
      await apiClient.delete("/api/Device/delete", {
        data: { deviceIds: numericIds },
      });
      return numericIds.length;
    } catch (error) {
      throw new Error(
        extractApiErrorMessage(error, "Không thể xóa thiết bị"),
      );
    }
  },

  updateVolume: async (deviceIds: string[], volume: number): Promise<void> => {
    const numericIds = Array.from(
      new Set(
        deviceIds
          .map((id) => Number(id))
          .filter((id) => Number.isInteger(id) && id > 0),
      ),
    );

    if (numericIds.length === 0) {
      throw new Error("Không xác định được thiết bị cần điều chỉnh âm lượng");
    }

    try {
      await apiClient.put("/api/Device/update-volume", {
        deviceIds: numericIds,
        volume,
      });
    } catch (error) {
      throw new Error(
        extractApiErrorMessage(error, "Không thể cập nhật âm lượng thiết bị"),
      );
    }
  },

  loginDevice: async (
    deviceIdOrCode: string,
    code: string,
  ): Promise<void> => {
    try {
      await apiClient.post("/api/Device/login", {
        deviceId: deviceIdOrCode,
        code,
      });
    } catch (error) {
      throw new Error(
        extractApiErrorMessage(error, "Không thể đăng nhập thiết bị"),
      );
    }
  },

  getServiceNames: (
    serviceIds: string[],
    serviceNameMap: Record<string, string> = {},
  ): string[] => {
    return serviceIds.map((serviceId) => {
      return serviceNameMap[serviceId] ?? serviceId;
    });
  },
};
