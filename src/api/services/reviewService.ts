
import type {
  Review,
  ReviewFilter,
  ReviewTemplate,
  ReviewTemplateFilter,
} from "../../types/review";

import {
  mockReviews,
  mockReviewTemplates,
} from "../../mock/reviews.mock";

// =====================================
// API CONFIG
// =====================================

const API_BASE_URL =
  process.env.REACT_APP_API_URL || "http://localhost:5201";

// =====================================
// API TYPES
// =====================================

export interface ApiServiceItem {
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

export interface ApiServiceResponse {
  items: ApiServiceItem[];
  page?: number;
  pageSize?: number;
  total?: number;
}

export interface ApiCounterItem {
  id: string;
  name: string;
  deviceCode: string | null;
  services: string[];
  inUse: string;
}

export interface ApiCounterResponse {
  items: ApiCounterItem[];
  page?: number;
  pageSize?: number;
  total?: number;
}

export interface DisplayConfig {
  unitName: string;
  logoUrl: string | null;
  backgroundImageUrl: string | null;
  bannerText: string;
  toneColorHex: string;
  evaluationTemplateId: number | null;
}

export interface DisplayColor {
  name: string;
  hex: string;
}

// =====================================
// API REQUEST
// =====================================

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

async function apiPutFormData(
  endpoint: string,
  formData: FormData,
): Promise<void> {
  const response = await fetch(`${API_BASE_URL}${endpoint}`, {
    method: "PUT",
    body: formData,
  });

  if (!response.ok) {
    const errorText = await response.text();

    throw new Error(
      `API ${response.status}: ${errorText || response.statusText}`,
    );
  }
}

// =====================================
// LOCAL STORAGE
// =====================================

const REVIEW_KEY = "qms_reviews";
const TEMPLATE_KEY = "qms_review_templates";

function readStorage<T>(key: string, fallback: T): T {
  try {
    const value = localStorage.getItem(key);

    // Chỉ khởi tạo dữ liệu mẫu khi key chưa tồn tại.
    // Nếu key chứa [] thì giữ nguyên danh sách rỗng.
    if (value === null) {
      localStorage.setItem(key, JSON.stringify(fallback));
      return fallback;
    }

    const parsed = JSON.parse(value);

    if (!Array.isArray(parsed)) {
      throw new Error(`Dữ liệu Local Storage không hợp lệ: ${key}`);
    }

    return parsed as T;
  } catch (error) {
    console.error(`Lỗi đọc Local Storage (${key}):`, error);
    throw error;
  }
}

function writeStorage<T>(key: string, data: T): void {
  try {
    localStorage.setItem(key, JSON.stringify(data));

    // Đọc lại để kiểm tra dữ liệu đã được ghi.
    const savedValue = localStorage.getItem(key);

    if (savedValue === null) {
      throw new Error("Không thể xác nhận dữ liệu đã lưu");
    }

    JSON.parse(savedValue);
  } catch (error) {
    console.error(`Lỗi ghi Local Storage (${key}):`, error);
    throw error;
  }
}

function normalizeDate(date: string): string {
  const parts = date.split("/");

  if (parts.length !== 3) {
    return "";
  }

  return `${parts[2]}-${parts[1]}-${parts[0]}`;
}

// =====================================
// REVIEW SERVICE
// =====================================

export const reviewService = {
  // =====================================
  // API: DANH SÁCH DỊCH VỤ
  // GET /api/Services/getAllServices
  // =====================================

  async getApiServices(): Promise<ApiServiceItem[]> {
    const result = await apiGet<ApiServiceResponse>(
      "/api/Services/getAllServices?page=1&pageSize=100",
    );

    if (!result || !Array.isArray(result.items)) {
      throw new Error("Dữ liệu danh sách dịch vụ không hợp lệ.");
    }

    return result.items.filter(
      (service) => service.status?.toLowerCase() === "active",
    );
  },

  // =====================================
  // API: DANH SÁCH QUẦY
  // GET /api/Counters
  // =====================================

  async getApiCounters(): Promise<ApiCounterItem[]> {
    const result = await apiGet<ApiCounterResponse>(
      "/api/Counters",
    );

    if (!result || !Array.isArray(result.items)) {
      throw new Error("Dữ liệu danh sách quầy không hợp lệ.");
    }

    return result.items;
  },

  // =====================================
  // API: CẤU HÌNH HIỂN THỊ
  // GET /alta-api/api/configs/display
  // =====================================

  async getDisplayConfig(): Promise<DisplayConfig> {
    return apiGet<DisplayConfig>(
      "/alta-api/api/configs/display",
    );
  },

  // =====================================
  // API: DANH SÁCH MÀU
  // GET /alta-api/api/configs/display/colors
  // =====================================

  async getDisplayColors(): Promise<DisplayColor[]> {
    const result = await apiGet<DisplayColor[]>(
      "/alta-api/api/configs/display/colors",
    );

    if (!Array.isArray(result)) {
      throw new Error("Dữ liệu màu cấu hình không hợp lệ.");
    }

    return result;
  },

  // =====================================
  // API: CẬP NHẬT CẤU HÌNH HIỂN THỊ
  // PUT /alta-api/api/configs/display
  // =====================================

  async updateDisplayConfig(data: {
    unitName: string;
    bannerText: string;
    toneColorHex: string;
    evaluationTemplateId: number;
    backgroundFile?: File | null;
    logoFile?: File | null;
  }): Promise<void> {
    const formData = new FormData();

    formData.append("UnitName", data.unitName);
    formData.append("BannerText", data.bannerText);
    formData.append("ToneColorHex", data.toneColorHex);

    formData.append(
      "EvaluationTemplateId",
      String(data.evaluationTemplateId),
    );

    if (data.backgroundFile) {
      formData.append("BackgroundFile", data.backgroundFile);
    }

    if (data.logoFile) {
      formData.append("LogoFile", data.logoFile);
    }

    await apiPutFormData(
      "/alta-api/api/configs/display",
      formData,
    );
  },

  // =====================================
  // DANH SÁCH ĐÁNH GIÁ
  // HIỆN TẠI: LOCAL STORAGE
  // =====================================

  getReviews(): Review[] {
    return readStorage<Review[]>(
      REVIEW_KEY,
      mockReviews,
    );
  },

  searchReviews(filters: ReviewFilter = {}): Review[] {
    let reviews = this.getReviews();

    if (filters.keyword?.trim()) {
      const keyword = filters.keyword.toLowerCase().trim();

      reviews = reviews.filter((review) =>
        `${review.code} ${review.counter} ${review.content}`
          .toLowerCase()
          .includes(keyword),
      );
    }

    if (filters.counter) {
      reviews = reviews.filter(
        (review) => review.counter === filters.counter,
      );
    }

    if (filters.startDate || filters.endDate) {
      reviews = reviews.filter((review) => {
        const reviewDate = normalizeDate(
          review.reviewTime.split(" ")[0],
        );

        if (!reviewDate) {
          return false;
        }

        if (
          filters.startDate &&
          reviewDate < filters.startDate
        ) {
          return false;
        }

        if (
          filters.endDate &&
          reviewDate > filters.endDate
        ) {
          return false;
        }

        return true;
      });
    }

    return reviews;
  },

  getReviewById(id: number): Review | undefined {
    return this.getReviews().find(
      (item) => item.id === id,
    );
  },

  // =====================================
  // THÊM ĐÁNH GIÁ
  // HIỆN TẠI: LOCAL STORAGE
  // =====================================

  addReview(data: Omit<Review, "id">): Review {
    const reviews = this.getReviews();

    const nextId =
      Math.max(0, ...reviews.map((item) => item.id)) + 1;

    const newReview: Review = {
      ...data,
      id: nextId,
    };

    writeStorage(REVIEW_KEY, [...reviews, newReview]);

    return newReview;
  },

  // =====================================
  // CẬP NHẬT ĐÁNH GIÁ
  // HIỆN TẠI: LOCAL STORAGE
  // =====================================

  updateReview(
    id: number,
    data: Partial<Review>,
  ): Review | undefined {
    const reviews = this.getReviews();

    const index = reviews.findIndex(
      (item) => item.id === id,
    );

    if (index === -1) {
      return undefined;
    }

    const updatedReview: Review = {
      ...reviews[index],
      ...data,
      id,
    };

    reviews[index] = updatedReview;

    writeStorage(REVIEW_KEY, reviews);

    return updatedReview;
  },

  // =====================================
  // XÓA ĐÁNH GIÁ
  // HIỆN TẠI: LOCAL STORAGE
  // =====================================

  deleteReview(id: number): void {
    const reviews = this.getReviews();

    writeStorage(
      REVIEW_KEY,
      reviews.filter((item) => Number(item.id) !== Number(id)),
    );
  },

  // =====================================
  // DANH SÁCH MẪU ĐÁNH GIÁ
  // HIỆN TẠI: LOCAL STORAGE
  // =====================================

  getTemplates(): ReviewTemplate[] {
    return readStorage<ReviewTemplate[]>(
      TEMPLATE_KEY,
      mockReviewTemplates,
    );
  },

  searchTemplates(
    filters: ReviewTemplateFilter = {},
  ): ReviewTemplate[] {
    let templates = this.getTemplates();

    if (filters.keyword?.trim()) {
      const keyword = filters.keyword.toLowerCase().trim();

      templates = templates.filter((item) =>
        `${item.code} ${item.name} ${item.content}`
          .toLowerCase()
          .includes(keyword),
      );
    }

    if (filters.counter) {
      templates = templates.filter(
        (item) =>
          item.counter === filters.counter ||
          item.counter === "Tất cả quầy",
      );
    }

    return templates;
  },

  getTemplateById(id: number): ReviewTemplate | undefined {
    return this.getTemplates().find(
      (item) => Number(item.id) === Number(id),
    );
  },

  // =====================================
  // THÊM MẪU ĐÁNH GIÁ
  // HIỆN TẠI: LOCAL STORAGE
  // =====================================

  addTemplate(
    data: Omit<ReviewTemplate, "id">,
  ): ReviewTemplate {
    const templates = this.getTemplates();

    const nextId =
      Math.max(0, ...templates.map((item) => Number(item.id) || 0)) + 1;

    const newTemplate: ReviewTemplate = {
      ...data,
      id: nextId,
    };

    writeStorage(TEMPLATE_KEY, [...templates, newTemplate]);

    return newTemplate;
  },

  // =====================================
  // CẬP NHẬT MẪU ĐÁNH GIÁ
  // HIỆN TẠI: LOCAL STORAGE
  // =====================================

  updateTemplate(
    id: number,
    data: Partial<ReviewTemplate>,
  ): ReviewTemplate | undefined {
    const templates = this.getTemplates();

    const index = templates.findIndex(
      (item) => Number(item.id) === Number(id),
    );

    if (index === -1) {
      return undefined;
    }

    const updatedTemplate: ReviewTemplate = {
      ...templates[index],
      ...data,
      id: templates[index].id,
      code: templates[index].code,
    };

    templates[index] = updatedTemplate;

    writeStorage(TEMPLATE_KEY, templates);

    return updatedTemplate;
  },

  // =====================================
  // XÓA MỘT MẪU ĐÁNH GIÁ
  // HIỆN TẠI: LOCAL STORAGE
  // =====================================

  deleteTemplate(id: number): void {
    this.deleteManyTemplates([id]);
  },

  // =====================================
  // XÓA NHIỀU MẪU ĐÁNH GIÁ ĐƯỢC CHỌN
  // HIỆN TẠI: LOCAL STORAGE
  // Trả về số lượng mẫu thực tế đã xóa
  // =====================================

  deleteManyTemplates(ids: Array<number | string>): number {
    if (!Array.isArray(ids) || ids.length === 0) {
      return 0;
    }

    const selectedIds = new Set(
      ids
        .map((id) => Number(id))
        .filter((id) => Number.isFinite(id)),
    );

    if (selectedIds.size === 0) {
      return 0;
    }

    const templates = this.getTemplates();

    const updatedTemplates = templates.filter(
      (item) => !selectedIds.has(Number(item.id)),
    );

    const deletedCount = templates.length - updatedTemplates.length;

    if (deletedCount === 0) {
      return 0;
    }

    // Ghi danh sách mới xuống Local Storage.
    writeStorage(TEMPLATE_KEY, updatedTemplates);

    // Kiểm tra lại sau khi ghi.
    const savedTemplates = this.getTemplates();

    const remainingSelected = savedTemplates.some(
      (item) => selectedIds.has(Number(item.id)),
    );

    if (remainingSelected) {
      throw new Error("Một số mẫu đánh giá chưa được xóa khỏi Local Storage");
    }

    return deletedCount;
  },
};
