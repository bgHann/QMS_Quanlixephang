import axios from "axios";
import {
  getCounterLiveCall,
  isLiveCallFreshForFallback,
  readDisplayLiveState,
} from "../../utils/displaySync";
import type { DisplaySyncTicket } from "../../utils/displaySync";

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
  deviceCode?: string | null;
  services: string[];
  inUse: unknown;
}

export interface CounterSessionInfo {
  counterId: number;
  counterName: string;
  isActive: boolean;
  currentUserId: number | null;
}

export interface MainDisplayTicketItem {
  id: string;
  counterId: number;
  counterName: string;
  ticketNumber: string;
}

export interface MainDisplayBoardData {
  currentTime: string;
  showWaitlist: boolean;
  counters: CounterMultiCallDisplayResponse[];
  callingTickets: MainDisplayTicketItem[];
  waitingTickets: MainDisplayTicketItem[];
}

const UUID_REGEX =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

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

  const base = (axios.defaults.baseURL ?? "").replace(/\/+$/, "");

  if (trimmed.startsWith("/")) {
    return base ? `${base}${trimmed}` : trimmed;
  }

  if (trimmed.includes("/")) {
    return base ? `${base}/${trimmed}` : `/${trimmed}`;
  }

  // Bỏ qua tên file placeholder seed (vd: "bg1.png")
  if (/\.(png|jpe?g|webp|gif|svg)$/i.test(trimmed)) {
    return undefined;
  }

  return `data:image/png;base64,${trimmed}`;
};

const stripHtml = (value?: string | null): string => {
  if (!value) return "";
  return value
    .replace(/<(br|\/p|\/div|\/li)\s*\/?>/gi, " ")
    .replace(/<[^>]*>/g, "")
    .replace(/&nbsp;/g, " ")
    .replace(/\s+/g, " ")
    .trim();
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
  const trimmedId = sttId?.trim() ?? "";
  if (trimmedId && !UUID_REGEX.test(trimmedId)) {
    return trimmedId;
  }
  if (ticketNumber !== null && ticketNumber !== undefined) {
    return String(ticketNumber);
  }
  if (trimmedId) return trimmedId;
  return "—";
};

const hasTicketValue = (ticket?: DisplayTicketItem | null): boolean =>
  Boolean(
    ticket &&
      ((ticket.sttId && ticket.sttId.trim()) ||
        (ticket.ticketNumber !== null && ticket.ticketNumber !== undefined)),
  );

const matchesLiveTicket = (
  ticket: DisplayTicketItem,
  liveTicket: DisplaySyncTicket,
): boolean => {
  const code = formatTicketCode(ticket.sttId, ticket.ticketNumber).toUpperCase();
  const liveNum = liveTicket.number.trim().toUpperCase();
  const liveId = liveTicket.id.trim().toUpperCase();
  const rawSttId = (ticket.sttId ?? "").trim().toUpperCase();

  return (
    (Boolean(liveNum) && code === liveNum) ||
    (Boolean(liveId) && rawSttId === liveId) ||
    (Boolean(liveNum) &&
      ticket.ticketNumber !== null &&
      ticket.ticketNumber !== undefined &&
      String(ticket.ticketNumber) === liveNum)
  );
};

// BE trả callingTickets theo thứ tự cũ -> mới, cần đảo để số gọi gần nhất lên đầu
// đồng thời ưu tiên số vừa gọi/gọi lại từ CallPanel nếu có.
const prioritizeCallingTickets = (
  counterId: number | string,
  callingTickets: DisplayTicketItem[],
): DisplayTicketItem[] => {
  const latestFirst = callingTickets.filter(hasTicketValue).reverse();
  const live = getCounterLiveCall(counterId);
  const prioritized: DisplayTicketItem[] = [];
  const seenCodes = new Set<string>();
  const liveIsFresh = live ? isLiveCallFreshForFallback(live) : false;

  const pushUnique = (item: DisplayTicketItem) => {
    const code = formatTicketCode(item.sttId, item.ticketNumber);
    if (!code || code === "—" || seenCodes.has(code)) return;
    seenCodes.add(code);
    prioritized.push(item);
  };

  if (live && liveIsFresh) {
    for (const liveTicket of live.tickets) {
      const matched = latestFirst.find((t) => matchesLiveTicket(t, liveTicket));
      if (matched) {
        const useLiveLabel =
          Boolean(liveTicket.number) &&
          (!matched.sttId || UUID_REGEX.test(matched.sttId.trim()));
        pushUnique(
          useLiveLabel
            ? { ...matched, sttId: liveTicket.number }
            : matched,
        );
      } else {
        const numeric = Number(liveTicket.number);
        pushUnique({
          sttId: liveTicket.number,
          ticketNumber: Number.isFinite(numeric) ? numeric : null,
        });
      }
    }
  }

  if (live && liveIsFresh) {
    return prioritized;
  }

  for (const ticket of latestFirst) {
    pushUnique(ticket);
  }

  return prioritized;
};

export const displayService = {
  async getCounterMultiCall(
    counterId: number | string,
    waitingLimit = 9,
  ): Promise<CounterMultiCallDisplayResponse> {
    const res = await axios.get<CounterMultiCallDisplayResponse>(
      `/api/dsp/counters/${encodeURIComponent(String(counterId))}/multi-call`,
      {
        params: { waitingLimit },
      },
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
    const res = await axios.get<
      CounterOptionInfo[] | { items?: CounterOptionInfo[] }
    >("/api/Counters", {
      params: { page: 1, pageSize: 100 },
    });
    const rawItems = Array.isArray(res.data)
      ? res.data
      : Array.isArray(res.data?.items)
        ? res.data.items
        : [];
    return rawItems.map((item) => ({
      ...item,
      id: String(item.id),
      services: Array.isArray(item.services) ? item.services : [],
    }));
  },

  async getCounterSession(
    counterId: number | string,
  ): Promise<CounterSessionInfo | null> {
    try {
      const res = await axios.get<CounterSessionInfo>(
        `/api/counters/${encodeURIComponent(String(counterId))}/session`,
      );
      return res.data ?? null;
    } catch {
      return null;
    }
  },

  async getMainDisplayBoard(options?: {
    counterId?: string | null;
    showWaitlist?: boolean;
    waitingLimit?: number;
  }): Promise<MainDisplayBoardData> {
    const showWaitlist = options?.showWaitlist ?? true;
    const waitingLimit = options?.waitingLimit ?? 9;

    let counterNameMap = new Map<string, string>();
    let multiCalls: CounterMultiCallDisplayResponse[] = [];

    if (options?.counterId) {
      const single = await this.getCounterMultiCall(
        options.counterId,
        waitingLimit,
      );
      multiCalls = [single];
    } else {
      const counters = await this.getCounters();
      counterNameMap = new Map(counters.map((c) => [String(c.id), c.name]));

      if (counters.length > 0) {
        const results = await Promise.allSettled(
          counters.map((c) => this.getCounterMultiCall(c.id, waitingLimit)),
        );

        const fulfilled: CounterMultiCallDisplayResponse[] = [];
        let firstError: unknown = null;

        for (const result of results) {
          if (result.status === "fulfilled") {
            fulfilled.push(result.value);
          } else if (!firstError) {
            firstError = result.reason;
          }
        }

        if (fulfilled.length === 0 && firstError) {
          throw firstError;
        }

        multiCalls = fulfilled;
      }
    }

    const normalizedCounters = multiCalls.map((mc) => ({
      ...mc,
      counterName:
        mc.counterName?.trim() ||
        counterNameMap.get(String(mc.counterId)) ||
        String(mc.counterId),
      callingTickets: prioritizeCallingTickets(
        mc.counterId,
        mc.callingTickets,
      ),
    }));

    const liveState = readDisplayLiveState();
    const countersByRecentCall = [...normalizedCounters].sort((a, b) => {
      const timeA = liveState.byCounter[String(a.counterId)]?.updatedAt ?? 0;
      const timeB = liveState.byCounter[String(b.counterId)]?.updatedAt ?? 0;
      return timeB - timeA;
    });

    const callingTickets: MainDisplayTicketItem[] = [];
    const callingKeysByCounter = new Map<number, Set<string>>();

    // Phân bổ round-robin để mỗi quầy đều đưa số vừa gọi nhất lên đầu trang
    const callingQueues = countersByRecentCall.map((mc) => {
      const counterLabel = formatDisplayCounterName(mc.counterName);
      const seen = new Set<string>();
      callingKeysByCounter.set(mc.counterId, seen);
      const tickets: MainDisplayTicketItem[] = [];

      for (const ticket of mc.callingTickets) {
        if (!hasTicketValue(ticket)) continue;
        const ticketCode = formatTicketCode(ticket.sttId, ticket.ticketNumber);
        if (seen.has(ticketCode)) continue;
        seen.add(ticketCode);

        tickets.push({
          id: `call-${mc.counterId}-${ticketCode}`,
          counterId: mc.counterId,
          counterName: counterLabel,
          ticketNumber: ticketCode,
        });
      }
      return tickets;
    });

    const maxCallingLen = Math.max(0, ...callingQueues.map((q) => q.length));
    for (let idx = 0; idx < maxCallingLen; idx++) {
      for (const queue of callingQueues) {
        const item = queue[idx];
        if (item) {
          callingTickets.push(item);
        }
      }
    }

    // Phân bổ hàng chờ đều giữa các quầy (round-robin) để không bị một quầy chiếm hết bảng
    const waitingTickets: MainDisplayTicketItem[] = [];
    if (showWaitlist) {
      const waitingQueues = normalizedCounters.map((mc) => {
        const callingSet = callingKeysByCounter.get(mc.counterId) ?? new Set();
        const seenWaiting = new Set<string>();
        const tickets: MainDisplayTicketItem[] = [];
        const counterLabel = formatDisplayCounterName(mc.counterName);

        for (const ticket of mc.waitingTickets) {
          if (!hasTicketValue(ticket)) continue;
          const ticketCode = formatTicketCode(
            ticket.sttId,
            ticket.ticketNumber,
          );
          if (callingSet.has(ticketCode) || seenWaiting.has(ticketCode)) {
            continue;
          }
          seenWaiting.add(ticketCode);
          tickets.push({
            id: `wait-${mc.counterId}-${ticketCode}`,
            counterId: mc.counterId,
            counterName: counterLabel,
            ticketNumber: ticketCode,
          });
        }
        return tickets;
      });

      const maxWaitingLen = Math.max(0, ...waitingQueues.map((q) => q.length));
      for (let idx = 0; idx < maxWaitingLen; idx++) {
        for (const queue of waitingQueues) {
          const item = queue[idx];
          if (item) {
            waitingTickets.push(item);
          }
        }
      }
    }

    return {
      currentTime: normalizedCounters[0]?.currentTime || new Date().toISOString(),
      showWaitlist,
      counters: normalizedCounters,
      callingTickets,
      waitingTickets,
    };
  },

  async getMainDisplayPage(
    page = 1,
    showWaitlist = true,
    pageSize = 3,
  ): Promise<DisplayBoardPageResponse> {
    const board = await this.getMainDisplayBoard({ showWaitlist });
    const allRows: DisplayBoardRow[] = board.counters.map((mc) => {
      const firstCalled = mc.callingTickets.find(hasTicketValue) ?? null;
      const firstWaiting = showWaitlist
        ? (mc.waitingTickets.find(hasTicketValue) ?? null)
        : null;
      return {
        counterId: mc.counterId,
        counterName: mc.counterName,
        calledSttId: firstCalled?.sttId ?? null,
        calledTicketNumber: firstCalled?.ticketNumber ?? null,
        waitingSttId: firstWaiting?.sttId ?? null,
        waitingTicketNumber: firstWaiting?.ticketNumber ?? null,
      };
    });

    const totalRows = allRows.length;
    const totalPages = Math.max(1, Math.ceil(totalRows / pageSize));
    const safePage = Math.min(Math.max(1, page), totalPages);
    const startIndex = (safePage - 1) * pageSize;

    return {
      currentTime: board.currentTime,
      showWaitlist,
      page: safePage,
      pageSize,
      totalPages,
      totalRows,
      autoSwitchSeconds: 15,
      nextPage: safePage < totalPages ? safePage + 1 : 1,
      rows: allRows.slice(startIndex, startIndex + pageSize),
    };
  },

  async getMainDisplayCounterStatus(): Promise<DisplayCounterStatusResponse> {
    const counters = await this.getCounters();
    const sessions = await Promise.all(
      counters.map((c) => this.getCounterSession(c.id)),
    );

    return {
      currentTime: new Date().toISOString(),
      counters: counters.map((counter, idx) => {
        const session = sessions[idx];
        const isActive = session ? session.isActive : true;
        const isServing = Boolean(
          session?.isActive && session.currentUserId !== null,
        );
        return {
          counterId: Number(counter.id),
          counterName: counter.name,
          counterStatus: isActive ? "ACTIVE" : "CLOSED",
          isServing,
          isDimmed: !isActive,
        };
      }),
    };
  },

  async getCounterScreen(
    counterId: number | string,
    showWaitlist = true,
  ): Promise<CounterScreenStateResponse> {
    const [multiCall, session] = await Promise.all([
      this.getCounterMultiCall(counterId, 9),
      this.getCounterSession(counterId),
    ]);

    const isClosed = session !== null && session.isActive === false;
    const prioritizedCalling = prioritizeCallingTickets(
      multiCall.counterId ?? counterId,
      multiCall.callingTickets,
    );
    const latestCalled = prioritizedCalling[0] ?? null;
    const callingCodes = new Set(
      prioritizedCalling.map((t) => formatTicketCode(t.sttId, t.ticketNumber)),
    );

    return {
      currentTime: multiCall.currentTime || new Date().toISOString(),
      counterId: multiCall.counterId,
      counterName:
        multiCall.counterName?.trim() ||
        session?.counterName?.trim() ||
        String(counterId),
      showWaitlist,
      screenState: isClosed ? "closed" : "active",
      screenMessage: isClosed ? "QUẦY ĐÃ ĐÓNG" : null,
      isGrayScreen: isClosed,
      calledTicket: latestCalled,
      waitingTickets: showWaitlist
        ? multiCall.waitingTickets.filter(
            (t) =>
              hasTicketValue(t) &&
              !callingCodes.has(formatTicketCode(t.sttId, t.ticketNumber)),
          )
        : [],
    };
  },

  async getDisplayConfig(): Promise<DisplayConfigInfo | null> {
    try {
      const res = await axios.get<{
        unitName?: string | null;
        logoUrl?: string | null;
        backgroundImageUrl?: string | null;
        bannerText?: string | null;
        toneColorHex?: string | null;
      }>("/api/configs/display");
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
