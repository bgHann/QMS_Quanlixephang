import axios from "axios";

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

export interface ApiReview {
  id: number;
  code: string;
  counter: string;
  reviewTime: string;
  content: string;
  status: string;
  rating: string;
}

export interface ApiReviewPage {
  items: ApiReview[];
  page: number;
  pageSize: number;
  total: number;
}

export interface ReviewQuery {
  page: number;
  pageSize: number;
  code?: string;
  counter?: string;
  startDate?: string;
  endDate?: string;
}

export interface SubmitReviewRequest {
  ticketNumber: string;
  serviceDate: string;
  counterIds?: number[];
  ratings: {
    processingTime: number;
    staffAttitude: number;
    facilities: number;
    satisfaction: number;
  };
}

export interface ApiReviewTemplateQuestion {
  id?: number;
  title: string;
  type: string;
  required?: boolean;
  allowOther?: boolean;
  options?: Array<{ id?: number; value: string }>;
}

export interface ApiReviewTemplate {
  id: number;
  code: string;
  name: string;
  content: string;
  questionCount: number;
  status: string;
  isActive: boolean;
  createdAt: string;
}

export interface ApiReviewTemplateDetail {
  id: number;
  code: string;
  name: string;
  content: string;
  questions: ApiReviewTemplateQuestion[];
}

export interface SaveReviewTemplateRequest {
  code: string;
  name: string;
  content: string;
  questions: Array<{
    title: string;
    type: string;
    required: boolean;
    allowOther: boolean;
    options: Array<{ value: string }>;
  }>;
}

// =====================================
// REVIEW SERVICE
// =====================================

export const reviewService = {
  // GET /api/Services/getAllServices
  async getApiServices(): Promise<ApiServiceItem[]> {
    const { data } = await axios.get<ApiServiceResponse>(
      "/api/Services/getAllServices",
      { params: { page: 1, pageSize: 100 } },
    );

    if (!data || !Array.isArray(data.items)) {
      throw new Error("Dữ liệu danh sách dịch vụ không hợp lệ.");
    }

    return data.items.filter(
      (service) => service.status?.toLowerCase() === "active",
    );
  },

  // GET /api/Counters
  async getApiCounters(): Promise<ApiCounterItem[]> {
    const { data } = await axios.get<ApiCounterResponse>(
      "/api/Counters",
    );

    if (!data || !Array.isArray(data.items)) {
      throw new Error("Dữ liệu danh sách quầy không hợp lệ.");
    }

    return data.items;
  },

  // GET /api/configs/display
  async getDisplayConfig(): Promise<DisplayConfig> {
    const { data } = await axios.get<DisplayConfig>(
      "/api/configs/display",
    );

    return data;
  },

  // GET /api/configs/display/colors
  async getDisplayColors(): Promise<DisplayColor[]> {
    const { data } = await axios.get<DisplayColor[]>(
      "/api/configs/display/colors",
    );

    if (!Array.isArray(data)) {
      throw new Error("Dữ liệu màu cấu hình không hợp lệ.");
    }

    return data;
  },

  // PUT /api/configs/display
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

    // axios tự đặt Content-Type multipart cho FormData
    await axios.put("/api/configs/display", formData);
  },

  async getReviewPage(params: ReviewQuery): Promise<ApiReviewPage> {
    const { data } = await axios.get<ApiReviewPage>(
      "/api/Review/GetReviews",
      { params },
    );

    if (!data || !Array.isArray(data.items)) {
      throw new Error("Dữ liệu lịch sử đánh giá không hợp lệ.");
    }

    return data;
  },

  async submitReview(payload: SubmitReviewRequest): Promise<void> {
    await axios.post("/api/Review/submit", payload);
  },

  async getTemplates(): Promise<ApiReviewTemplate[]> {
    const { data } = await axios.get<ApiReviewTemplate[]>("/api/Review");

    if (!Array.isArray(data)) {
      throw new Error("Dữ liệu danh sách mẫu đánh giá không hợp lệ.");
    }

    return data;
  },

  async getTemplateById(id: number): Promise<ApiReviewTemplateDetail> {
    const { data } = await axios.get<ApiReviewTemplateDetail>(
      `/api/Review/${id}`,
    );

    if (!data || !Array.isArray(data.questions)) {
      throw new Error("Dữ liệu chi tiết mẫu đánh giá không hợp lệ.");
    }

    return data;
  },

  async addTemplate(payload: SaveReviewTemplateRequest): Promise<void> {
    await axios.post("/api/Review", payload);
  },

  async updateTemplate(
    id: number,
    payload: SaveReviewTemplateRequest,
  ): Promise<void> {
    await axios.put(`/api/Review/${id}`, payload);
  },

  async deleteTemplate(id: number): Promise<void> {
    await axios.delete(`/api/Review/${id}`);
  },

  async deleteManyTemplates(ids: number[]): Promise<void> {
    await axios.post("/api/Review/delete-many", { ids });
  },
};