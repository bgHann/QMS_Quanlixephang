export interface DisplaySyncTicket {
  id: string;
  number: string;
}

export interface CounterLiveCallState {
  counterId: string;
  tickets: DisplaySyncTicket[];
  type: "call" | "recall" | "finish";
  updatedAt: number;
}

export interface DisplayLiveState {
  lastActiveCounterId: string | null;
  byCounter: Record<string, CounterLiveCallState>;
}

export interface DisplaySyncMessage {
  type: "call" | "recall" | "finish" | "tickets";
  counterId?: string;
  tickets?: DisplaySyncTicket[];
  updatedAt: number;
}

const STORAGE_KEY = "qms_display_live_state";
const DISPLAY_CHANNEL = "qms-display";
const TICKETS_CHANNEL = "qms-tickets";

// Số gọi lại từ lịch sử vắng (BE không đưa vào callingTickets) hiển thị tạm 60s
const RECALL_TTL_MS = 60 * 1000;
// Số vừa gọi nếu BE chưa trả trong multi-call vẫn ưu tiên tối đa 10 phút hoặc đến khi hoàn thành/bỏ qua
const CALL_UNCONFIRMED_TTL_MS = 10 * 60 * 1000;

const EMPTY_STATE: DisplayLiveState = {
  lastActiveCounterId: null,
  byCounter: {},
};

const normalizeTickets = (
  tickets: Array<{ id?: string | null; number?: string | null }>,
): DisplaySyncTicket[] => {
  const seen = new Set<string>();
  const result: DisplaySyncTicket[] = [];

  for (const t of tickets) {
    const number = (t.number ?? "").trim();
    const id = (t.id ?? "").trim() || number;
    const key = number || id;
    if (!key || seen.has(key)) continue;
    seen.add(key);
    result.push({ id, number: number || id });
  }

  return result;
};

export const readDisplayLiveState = (): DisplayLiveState => {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return EMPTY_STATE;
    const parsed = JSON.parse(raw) as Partial<DisplayLiveState>;
    const byCounter: Record<string, CounterLiveCallState> = {};

    if (parsed.byCounter && typeof parsed.byCounter === "object") {
      for (const [key, entry] of Object.entries(parsed.byCounter)) {
        if (!entry || !Array.isArray(entry.tickets)) continue;
        byCounter[String(key)] = {
          counterId: String(entry.counterId ?? key),
          tickets: normalizeTickets(entry.tickets),
          type:
            entry.type === "recall" || entry.type === "finish"
              ? entry.type
              : "call",
          updatedAt: typeof entry.updatedAt === "number" ? entry.updatedAt : 0,
        };
      }
    }

    return {
      lastActiveCounterId:
        parsed.lastActiveCounterId != null
          ? String(parsed.lastActiveCounterId)
          : null,
      byCounter,
    };
  } catch {
    return EMPTY_STATE;
  }
};

const writeDisplayLiveState = (state: DisplayLiveState): void => {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Bỏ qua nếu trình duyệt chặn localStorage
  }
};

const broadcastMessage = (message: DisplaySyncMessage): void => {
  try {
    const channel = new BroadcastChannel(DISPLAY_CHANNEL);
    channel.postMessage(message);
    channel.close();
  } catch {
    // Trình duyệt không hỗ trợ BroadcastChannel thì fallback qua storage event + polling
  }
};

export const getLastActiveCounterId = (): string | null => {
  return readDisplayLiveState().lastActiveCounterId;
};

export const getCounterLiveCall = (
  counterId: number | string,
): CounterLiveCallState | null => {
  const entry = readDisplayLiveState().byCounter[String(counterId)];
  if (!entry || entry.tickets.length === 0) return null;

  const age = Date.now() - entry.updatedAt;
  if (entry.type === "recall" && age > RECALL_TTL_MS) {
    return null;
  }
  return entry;
};

export const isLiveCallFreshForFallback = (
  entry: CounterLiveCallState,
): boolean => {
  const age = Date.now() - entry.updatedAt;
  if (entry.type === "finish") return true;
  if (entry.type === "recall") {
    return age <= RECALL_TTL_MS;
  }
  return age <= CALL_UNCONFIRMED_TTL_MS;
};

export const notifyDisplayCall = (
  counterId: number | string,
  tickets: Array<{ id?: string | null; number?: string | null }>,
): void => {
  const key = String(counterId);
  const normalized = normalizeTickets(tickets);
  if (normalized.length === 0) return;

  const now = Date.now();
  const state = readDisplayLiveState();
  state.lastActiveCounterId = key;
  state.byCounter[key] = {
    counterId: key,
    tickets: normalized,
    type: "call",
    updatedAt: now,
  };
  writeDisplayLiveState(state);

  broadcastMessage({
    type: "call",
    counterId: key,
    tickets: normalized,
    updatedAt: now,
  });
};

export const notifyDisplayRecall = (
  counterId: number | string,
  tickets: Array<{ id?: string | null; number?: string | null }>,
): void => {
  const key = String(counterId);
  const normalized = normalizeTickets(tickets);
  if (normalized.length === 0) return;

  const now = Date.now();
  const state = readDisplayLiveState();
  state.lastActiveCounterId = key;
  state.byCounter[key] = {
    counterId: key,
    tickets: normalized,
    type: "recall",
    updatedAt: now,
  };
  writeDisplayLiveState(state);

  broadcastMessage({
    type: "recall",
    counterId: key,
    tickets: normalized,
    updatedAt: now,
  });
};

export const notifyDisplayFinish = (
  counterId: number | string,
  finishedTickets: Array<{ id?: string | null; number?: string | null }>,
): void => {
  const key = String(counterId);
  const finished = normalizeTickets(finishedTickets);
  if (finished.length === 0) return;

  const finishedIds = new Set(finished.map((t) => t.id));
  const finishedNumbers = new Set(finished.map((t) => t.number));

  const now = Date.now();
  const state = readDisplayLiveState();
  const existing = state.byCounter[key];

  const remaining = (existing?.tickets ?? []).filter(
    (t) => !finishedIds.has(t.id) && !finishedNumbers.has(t.number),
  );
  state.lastActiveCounterId = key;
  state.byCounter[key] =
    remaining.length > 0
      ? {
          ...existing,
          counterId: key,
          tickets: remaining,
          type: "call",
          updatedAt: now,
        }
      : {
          counterId: key,
          tickets: [finished[finished.length - 1]],
          type: "finish",
          updatedAt: now,
        };
  writeDisplayLiveState(state);

  broadcastMessage({
    type: "finish",
    counterId: key,
    tickets: finished,
    updatedAt: now,
  });
};

export const subscribeDisplayUpdates = (
  onUpdate: (msg: DisplaySyncMessage) => void,
): (() => void) => {
  const channels: BroadcastChannel[] = [];

  try {
    const displayCh = new BroadcastChannel(DISPLAY_CHANNEL);
    displayCh.onmessage = (event: MessageEvent) => {
      const data = event.data as Partial<DisplaySyncMessage> | undefined;
      onUpdate({
        type: data?.type ?? "call",
        counterId: data?.counterId != null ? String(data.counterId) : undefined,
        tickets:
          data && Array.isArray(data.tickets) ? data.tickets : undefined,
        updatedAt:
          typeof data?.updatedAt === "number" ? data.updatedAt : Date.now(),
      });
    };
    channels.push(displayCh);

    const ticketsCh = new BroadcastChannel(TICKETS_CHANNEL);
    ticketsCh.onmessage = () => {
      onUpdate({ type: "tickets", updatedAt: Date.now() });
    };
    channels.push(ticketsCh);
  } catch {
    // Fallback bằng storage event + polling
  }

  const handleStorage = (event: StorageEvent) => {
    if (event.key !== STORAGE_KEY) return;
    const state = readDisplayLiveState();
    const activeId = state.lastActiveCounterId ?? undefined;
    const activeEntry = activeId ? state.byCounter[activeId] : undefined;
    onUpdate({
      type: activeEntry?.type ?? "finish",
      counterId: activeId,
      tickets: activeEntry?.tickets,
      updatedAt: activeEntry?.updatedAt ?? Date.now(),
    });
  };

  window.addEventListener("storage", handleStorage);

  return () => {
    window.removeEventListener("storage", handleStorage);
    for (const ch of channels) {
      ch.close();
    }
  };
};
