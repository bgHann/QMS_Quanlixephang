import axios from "axios";
import { decodeToken } from "../utils/decodeToken";

export const API_BASE_URL =
  process.env.REACT_APP_API_BASE_URL ?? "https://alta-api.local:5094";

export const apiClient = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    "Content-Type": "application/json",
  },
});

apiClient.interceptors.request.use((config) => {
  try {
    const token = localStorage.getItem("accessToken");
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
  } catch {
    // Ignore storage access issues
  }
  return config;
});

/**
 * Extracts UnitId from the stored JWT token, defaulting to 1 when unavailable
 * because backend creation endpoints require a valid Unit foreign key (> 0).
 */
export function getUnitIdFromToken(): number {
  try {
    const token = localStorage.getItem("accessToken");
    if (!token) return 1;
    const payload = decodeToken(token);
    const parsed = Number(payload?.UnitId);
    return Number.isFinite(parsed) && parsed > 0 ? parsed : 1;
  } catch {
    return 1;
  }
}

/**
 * Extracts a readable error message from an Axios/API error or generic Error.
 */
export function extractApiErrorMessage(
  error: unknown,
  fallback = "Đã có lỗi xảy ra. Vui lòng thử lại.",
): string {
  if (axios.isAxiosError(error)) {
    const data = error.response?.data as
      | string
      | { message?: string; title?: string; error?: string; errors?: Record<string, string[]> }
      | undefined;

    if (typeof data === "string" && data.trim()) {
      // ASP.NET DeveloperExceptionPage prints stack traces starting with exception type
      const firstLine = data.split("\n")[0]?.trim();
      const colonIdx = firstLine.indexOf(":");
      if (firstLine.startsWith("System.") && colonIdx !== -1) {
        return firstLine.slice(colonIdx + 1).trim();
      }
      return firstLine;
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

  if (error instanceof Error && error.message) {
    return error.message;
  }

  return fallback;
}

/**
 * Converts backend `total` (totalPages on Device/Service list endpoints)
 * into total item count expected by Ant Design Pagination.
 */
export function computeTotalItems(
  totalPages: number,
  page: number,
  pageSize: number,
  itemCount: number,
): number {
  if (!Number.isFinite(totalPages) || totalPages <= 0) {
    return 0;
  }
  if (page >= totalPages) {
    return (totalPages - 1) * pageSize + itemCount;
  }
  return totalPages * pageSize;
}
