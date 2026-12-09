import { useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";
import {
  displayService,
  formatDisplayCounterName,
  formatTicketCode,
} from "../../api/services/displayService";
import type {
  CounterScreenStateResponse,
  DisplayConfigInfo,
} from "../../api/services/displayService";
import logo from "../../assets/images/LogoTT.png";
import styles from "./CounterDisplayPage.module.css";

// Trạng thái màn hình:
// "active" = Đang hoạt động
// "paused" = Tạm đóng
// "closed" = Quầy đã đóng

type DisplayStatus = "active" | "paused" | "closed";

const resolveDisplayStatus = (
  screen: CounterScreenStateResponse | null,
  statusParam: string | null,
): DisplayStatus => {
  if (statusParam === "paused" || statusParam === "closed") {
    return statusParam;
  }
  if (!screen) {
    return "active";
  }
  const state = (screen.screenState ?? "").trim().toLowerCase();
  if (state === "paused" || state === "tamdung" || state === "tạm đóng") {
    return "paused";
  }
  if (
    state === "closed" ||
    state === "dong" ||
    state === "quầy đã đóng" ||
    screen.isGrayScreen
  ) {
    return "closed";
  }
  return "active";
};

function CounterDisplayPage() {
  const [searchParams] = useSearchParams();

  const counterId = searchParams.get("counterId") || "1";
  const statusParam = searchParams.get("status");

  const [screen, setScreen] = useState<CounterScreenStateResponse | null>(null);
  const [serviceLabel, setServiceLabel] = useState<string>("");
  const [config, setConfig] = useState<DisplayConfigInfo | null>(null);
  const [loading, setLoading] = useState(true);
  const [recalledTicketNumber, setRecalledTicketNumber] = useState<
    string | null
  >(null);

  useEffect(() => {
    if (!recalledTicketNumber) return;
    const timeout = window.setTimeout(() => setRecalledTicketNumber(null), 10000);
    return () => window.clearTimeout(timeout);
  }, [recalledTicketNumber]);

  useEffect(() => {
    if (typeof BroadcastChannel === "undefined") return;

    const channel = new BroadcastChannel("qms-display");
    const handleMessage = (event: MessageEvent<unknown>) => {
      if (!event.data || typeof event.data !== "object") return;
      const data = event.data as Record<string, unknown>;
      if (
        data.type !== "recall" ||
        String(data.counterId) !== counterId ||
        typeof data.ticketNumber !== "string"
      ) {
        return;
      }
      setRecalledTicketNumber(data.ticketNumber);
    };

    channel.addEventListener("message", handleMessage);
    return () => {
      channel.removeEventListener("message", handleMessage);
      channel.close();
    };
  }, [counterId]);

  useEffect(() => {
    let active = true;

    const loadConfigAndCounter = async () => {
      const [cfg, counters] = await Promise.all([
        displayService.getDisplayConfig(),
        displayService.getCounters().catch(() => []),
      ]);
      if (!active) return;
      if (cfg) setConfig(cfg);
      const matched = counters.find(
        (c) => String(c.id) === String(counterId),
      );
      if (matched?.services?.length) {
        setServiceLabel(matched.services.join(", "));
      }
    };

    void loadConfigAndCounter();
    return () => {
      active = false;
    };
  }, [counterId]);

  useEffect(() => {
    let active = true;

    const fetchScreen = async () => {
      try {
        const data = await displayService.getCounterScreen(counterId, true);
        if (active) {
          setScreen(data);
        }
      } catch (error) {
        console.error("Không thể tải dữ liệu màn hình quầy:", error);
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    };

    void fetchScreen();
    const pollTimer = window.setInterval(() => {
      void fetchScreen();
    }, 5000);

    return () => {
      active = false;
      window.clearInterval(pollTimer);
    };
  }, [counterId]);

  const displayStatus = resolveDisplayStatus(screen, statusParam);

  const counterTitle = screen
    ? serviceLabel
      ? `${formatDisplayCounterName(screen.counterName)} - ${serviceLabel}`
      : formatDisplayCounterName(screen.counterName)
    : serviceLabel || `Quầy ${counterId}`;

  const currentTicketNumber =
    recalledTicketNumber ??
    (screen?.calledTicket
      ? formatTicketCode(
          screen.calledTicket.sttId,
          screen.calledTicket.ticketNumber,
        )
      : "—");

  const waitingNumbers =
    screen?.showWaitlist && Array.isArray(screen.waitingTickets)
      ? screen.waitingTickets
          .slice(0, 6)
          .map((t) => formatTicketCode(t.sttId, t.ticketNumber))
      : [];

  const renderContent = () => {
    // Trạng thái tạm đóng
    if (displayStatus === "paused") {
      return (
        <div className={styles.statusContent}>
          <h1 className={styles.statusTitle}>
            {screen?.screenMessage || "TẠM ĐÓNG"}
          </h1>
        </div>
      );
    }

    // Trạng thái quầy đã đóng
    if (displayStatus === "closed") {
      return (
        <div className={styles.statusContent}>
          <h1 className={styles.statusTitle}>
            {screen?.screenMessage || "QUẦY ĐÃ ĐÓNG"}
          </h1>
        </div>
      );
    }

    // Trạng thái đang hoạt động
    return (
      <div className={styles.activeContent}>
        <div className={styles.ticketLabel}>SỐ THỨ TỰ</div>

        <div className={styles.ticketNumber}>
          {loading && !screen ? "..." : currentTicketNumber}
        </div>

        <div className={styles.ticketStatus}>Hàng chờ</div>

        <div className={styles.waitingNumbers}>
          {waitingNumbers.length > 0 ? (
            waitingNumbers.map((number, index) => (
              <div className={styles.waitingNumber} key={`${number}-${index}`}>
                {number}
              </div>
            ))
          ) : (
            <div
              style={{
                gridColumn: "1 / -1",
                textAlign: "center",
                color: "#9ba4b2",
                fontSize: 14,
              }}
            >
              {loading ? "Đang tải..." : "Không có số đang chờ"}
            </div>
          )}
        </div>
      </div>
    );
  };

  const pageStyle = config?.backgroundImageUrl
    ? {
        backgroundImage: `url("${config.backgroundImageUrl}")`,
        backgroundSize: "cover",
        backgroundPosition: "center",
      }
    : undefined;

  return (
    <div className={styles.displayPage} style={pageStyle}>
      <div className={styles.mainPanel}>
        {/* HEADER */}
        <header className={styles.header}>
          <img
            src={config?.logoUrl || logo}
            alt="Logo"
            className={styles.logo}
          />

          <div className={styles.organization}>
            {config?.unitName ? (
              <div>{config.unitName}</div>
            ) : (
              <>
                <div>ỦY BAN NHÂN DÂN THÀNH PHỐ HỒ CHÍ MINH</div>
                <div>PHƯỜNG TÂY THẠNH</div>
              </>
            )}
          </div>
        </header>

        {/* MAIN CONTENT */}
        <main className={styles.displayContent}>
          <section
            className={`${styles.counterInfo} ${
              displayStatus === "closed" ? styles.closedCounter : ""
            }`}
          >
            <div className={styles.counterLabel}>QUẦY</div>

            <div className={styles.counterName}>{counterTitle}</div>
          </section>

          <section className={styles.contentArea}>
            <div className={styles.watermark}>
              <img src={config?.logoUrl || logo} alt="" />
            </div>

            {renderContent()}
          </section>
        </main>

        {/* FOOTER */}
        <footer className={styles.footer}>
          {config?.bannerText || "Câu biểu ngữ ở đây"}
        </footer>
      </div>
    </div>
  );
}

export default CounterDisplayPage;
