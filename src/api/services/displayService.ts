import axios from "axios";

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

export interface DisplayBoardRow {
  counterId: number;
  counterName: string;
  calledSttId: string | null;
  calledTicketNumber: number | null;
  waitingSttId: string | null;
  waitingTicketNumber: number | null;
}

export interface DisplayBoardPageResponse {
  currentTime: string;
  showWaitlist: boolean;
  page: number;
  pageSize: number;
  totalPages: number;
  totalRows: number;
  autoSwitchSeconds: number;
  nextPage: number;
  rows: DisplayBoardRow[];
}

export interface DisplayCounterStatusItem {
  counterId: number;
  counterName: string;
  counterStatus: string;
  isServing: boolean;
  isDimmed: boolean;
}

export interface DisplayCounterStatusResponse {
  currentTime: string;
  counters: DisplayCounterStatusItem[];
}

export interface DisplayTicketItem {
  sttId: string | null;
  ticketNumber: number | null;
}

export interface CounterScreenStateResponse {
  currentTime: string;
  counterId: number;
  counterName: string;
  showWaitlist: boolean;
  screenState: string;
  screenMessage: string | null;
  isGrayScreen: boolean;
  calledTicket: DisplayTicketItem | null;
  waitingTickets: DisplayTicketItem[];
}

export interface CounterMultiCallDisplayResponse {
  currentTime: string;
  counterId: number;
  counterName: string;
  callingTickets: DisplayTicketItem[];
  waitingTickets: DisplayTicketItem[];
}

export interface DisplayConfigInfo {
  unitName: string;
  logoUrl?: string;
  backgroundImageUrl?: string;
  bannerText: string;
  toneColorHex?: string;
}

export interface CounterOptionInfo {
  id: string;
  name: string;
  services: string[];
  inUse: string;
}

const normalizeDisplayImageUrl = (raw?: string | null): string | undefined => {
  if (!raw) return undefined;
  const trimmed = raw.trim();
  if (!trimmed) return undefined;

  if (
    trimmed.startsWith("data:") ||
    trimmed.startsWith("http://") ||
    trimmed.startsWith("https://") ||
    trimmed.startsWith("blob:")
  ) {
    return trimmed;
  }

  if (trimmed.startsWith("/")) {
    return `${API_BASE_URL}${trimmed}`;
  }

  // Bỏ qua tên file placeholder seed (vd: "bg1.png")
  if (/\.(png|jpe?g|webp|gif|svg)$/i.test(trimmed)) {
    return undefined;
  }

  return `data:image/png;base64,${trimmed}`;
};

const stripHtml = (value?: string | null): string => {
  if (!value) return "";
  return value.replace(/<[^>]*>/g, "").replace(/&nbsp;/g, " ").trim();
};

export const formatDisplayCounterName = (name?: string | null): string => {
  const trimmed = (name ?? "").trim();
  if (!trimmed) return "Quầy dịch vụ";
  if (/^\d+$/.test(trimmed)) {
    return `Quầy ${trimmed}`;
  }
  return trimmed;
};

export const formatTicketCode = (
  sttId?: string | null,
  ticketNumber?: number | null,
): string => {
  if (sttId && sttId.trim()) return sttId.trim();
  if (ticketNumber !== null && ticketNumber !== undefined) {
    return String(ticketNumber);
  }
  return "—";
};

export const displayService = {
  async getMainDisplayPage(
    page = 1,
    showWaitlist = true,
  ): Promise<DisplayBoardPageResponse> {
    const res = await apiClient.get<DisplayBoardPageResponse>(
      "/api/v1/dsp/main-display/page",
      {
        params: { page, showWaitlist },
      },
    );
    return {
      ...res.data,
      rows: Array.isArray(res.data?.rows) ? res.data.rows : [],
    };
  },

  async getMainDisplayCounterStatus(): Promise<DisplayCounterStatusResponse> {
    const res = await apiClient.get<DisplayCounterStatusResponse>(
      "/api/v1/dsp/main-display/counter-status",
    );
    return {
      ...res.data,
      counters: Array.isArray(res.data?.counters) ? res.data.counters : [],
    };
  },

  async getCounterScreen(
    counterId: number | string,
    showWaitlist = true,
  ): Promise<CounterScreenStateResponse> {
    const res = await apiClient.get<CounterScreenStateResponse>(
      `/api/v1/dsp/counters/${encodeURIComponent(String(counterId))}/screen`,
      {
        params: { showWaitlist },
      },
    );
    return {
      ...res.data,
      waitingTickets: Array.isArray(res.data?.waitingTickets)
        ? res.data.waitingTickets
        : [],
    };
  },

  async getCounterMultiCall(
    counterId: number | string,
  ): Promise<CounterMultiCallDisplayResponse> {
    const res = await apiClient.get<CounterMultiCallDisplayResponse>(
      `/api/v1/dsp/counters/${encodeURIComponent(String(counterId))}/multi-call`,
    );
    return {
      ...res.data,
      callingTickets: Array.isArray(res.data?.callingTickets)
        ? res.data.callingTickets
        : [],
      waitingTickets: Array.isArray(res.data?.waitingTickets)
        ? res.data.waitingTickets
        : [],
    };
  },

  async getCounters(): Promise<CounterOptionInfo[]> {
    const res = await apiClient.get<{ items?: CounterOptionInfo[] }>(
      "/api/Counters",
      {
        params: { page: 1, pageSize: 100 },
      },
    );
    return Array.isArray(res.data?.items) ? res.data.items : [];
  },

  async getDisplayConfig(): Promise<DisplayConfigInfo | null> {
    try {
      const res = await apiClient.get<{
        unitName?: string | null;
        logoUrl?: string | null;
        backgroundImageUrl?: string | null;
        bannerText?: string | null;
        toneColorHex?: string | null;
      }>("/alta-api/api/configs/display");
      if (!res.data) return null;
      return {
        unitName: stripHtml(res.data.unitName),
        logoUrl: normalizeDisplayImageUrl(res.data.logoUrl),
        backgroundImageUrl: normalizeDisplayImageUrl(
          res.data.backgroundImageUrl,
        ),
        bannerText: res.data.bannerText?.trim() ?? "",
        toneColorHex: res.data.toneColorHex ?? undefined,
      };
    } catch {
      return null;
    }
  },
};
