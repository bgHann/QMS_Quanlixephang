import { useEffect, useState } from "react";
import type { CSSProperties } from "react";
import { useSearchParams } from "react-router-dom";
import { displayService } from "../../api/services/displayService";
import type {
  DisplayConfigInfo,
  MainDisplayTicketItem,
} from "../../api/services/displayService";
import logo from "../../assets/images/LogoTT.png";
import styles from "./DisplayPage.module.css";

const CALLING_PER_PAGE = 3;
const WAITING_PER_PAGE = 3;
const SINGLE_SECTION_PER_PAGE = 6;
const AUTO_SWITCH_SECONDS = 15;

function TicketCard({
  ticket,
  waiting = false,
}: {
  ticket: MainDisplayTicketItem;
  waiting?: boolean;
}) {
  return (
    <div
      className={`${styles.ticketCard} ${
        waiting ? styles.waitingCard : styles.callingCard
      }`}
    >
      <div className={styles.ticketHeader}>{ticket.counterName}</div>

      <div className={styles.ticketBody}>
        {waiting && <span className={styles.waitingLabel}>Hàng chờ</span>}

        <span className={styles.ticketNumber}>{ticket.ticketNumber}</span>
      </div>
    </div>
  );
}

export default function DisplayPage() {
  const [searchParams] = useSearchParams();
  const showWaitlist = searchParams.get("showWaitlist") !== "false";
  const counterIdParam = searchParams.get("counterId");

  const [page, setPage] = useState(1);
  const [allCallingTickets, setAllCallingTickets] = useState<
    MainDisplayTicketItem[]
  >([]);
  const [allWaitingTickets, setAllWaitingTickets] = useState<
    MainDisplayTicketItem[]
  >([]);
  const [config, setConfig] = useState<DisplayConfigInfo | null>(null);
  const [loading, setLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  useEffect(() => {
    let active = true;

    const loadConfig = async () => {
      const cfg = await displayService.getDisplayConfig();
      if (active && cfg) {
        setConfig(cfg);
      }
    };

    void loadConfig();
    const configTimer = window.setInterval(() => {
      void loadConfig();
    }, 30000);

    return () => {
      active = false;
      window.clearInterval(configTimer);
    };
  }, []);

  useEffect(() => {
    let active = true;

    const fetchBoard = async () => {
      try {
        const board = await displayService.getMainDisplayBoard({
          counterId: counterIdParam,
          showWaitlist,
        });
        if (!active) return;

        setAllCallingTickets(board.callingTickets);
        setAllWaitingTickets(board.waitingTickets);
        setErrorMessage(null);
      } catch (error) {
        console.error("Không thể tải dữ liệu màn hình hiển thị:", error);
        if (active) {
          setErrorMessage("Không thể tải dữ liệu màn hình hiển thị");
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    };

    void fetchBoard();
    const pollTimer = window.setInterval(() => {
      void fetchBoard();
    }, 5000);

    const channels: BroadcastChannel[] = [];
    try {
      for (const name of ["qms-display", "qms-tickets"]) {
        const ch = new BroadcastChannel(name);
        ch.onmessage = () => {
          void fetchBoard();
        };
        channels.push(ch);
      }
    } catch {
      // Trình duyệt không hỗ trợ BroadcastChannel thì dùng polling 5s
    }

    return () => {
      active = false;
      window.clearInterval(pollTimer);
      for (const ch of channels) {
        ch.close();
      }
    };
  }, [counterIdParam, showWaitlist]);

  const callingPageSize = showWaitlist
    ? CALLING_PER_PAGE
    : SINGLE_SECTION_PER_PAGE;
  const waitingPageSize =
    allCallingTickets.length > 0 ? WAITING_PER_PAGE : SINGLE_SECTION_PER_PAGE;

  const totalPages =
    allCallingTickets.length > 0
      ? Math.max(1, Math.ceil(allCallingTickets.length / callingPageSize))
      : Math.max(1, Math.ceil(allWaitingTickets.length / waitingPageSize));

  const safePage = Math.min(page, totalPages);

  useEffect(() => {
    if (page > totalPages) {
      setPage(1);
    }
  }, [page, totalPages]);

  useEffect(() => {
    if (totalPages <= 1) return;

    const switchTimer = window.setTimeout(() => {
      setPage((prev) => (prev < totalPages ? prev + 1 : 1));
    }, AUTO_SWITCH_SECONDS * 1000);

    return () => {
      window.clearTimeout(switchTimer);
    };
  }, [totalPages, safePage]);

  const callingStart = (safePage - 1) * callingPageSize;
  const callingTickets = allCallingTickets.slice(
    callingStart,
    callingStart + callingPageSize,
  );

  const waitingStart = (safePage - 1) * waitingPageSize;
  const waitingTickets = showWaitlist
    ? allWaitingTickets.slice(waitingStart, waitingStart + waitingPageSize)
    : [];

  const pageStyle: CSSProperties = {
    ...(config?.backgroundImageUrl
      ? {
          backgroundImage: `url("${config.backgroundImageUrl}")`,
          backgroundSize: "cover",
          backgroundPosition: "center",
        }
      : {}),
    ...(config?.toneColorHex
      ? ({ "--theme-color": config.toneColorHex } as CSSProperties)
      : {}),
  };

  const hasTickets = callingTickets.length > 0 || waitingTickets.length > 0;

  return (
    <div className={styles.displayPage} style={pageStyle}>
      <main className={styles.mainPanel}>
        {/* Header */}
        <div className={styles.header}>
          <img
            src={config?.logoUrl || logo}
            alt="Logo trung tâm"
            className={styles.logo}
          />

          <div className={styles.centerName}>
            {config?.unitName || "Tây Thanh"}
          </div>

          <h1 className={styles.mainTitle}>MÀN HÌNH HIỂN THỊ TRUNG TÂM</h1>
        </div>

        {/* Danh sách số thứ tự */}
        {loading && !hasTickets ? (
          <div style={{ textAlign: "center", padding: "32px 0", color: "#6b7280" }}>
            Đang tải dữ liệu hiển thị...
          </div>
        ) : errorMessage && !hasTickets ? (
          <div style={{ textAlign: "center", padding: "32px 0", color: "#dc2626" }}>
            {errorMessage}
          </div>
        ) : !hasTickets ? (
          <div style={{ textAlign: "center", padding: "32px 0", color: "#6b7280" }}>
            Hiện chưa có số thứ tự đang phục vụ
          </div>
        ) : (
          <div className={styles.ticketGrid}>
            {callingTickets.map((ticket) => (
              <TicketCard key={ticket.id} ticket={ticket} />
            ))}

            {waitingTickets.map((ticket) => (
              <TicketCard key={ticket.id} ticket={ticket} waiting />
            ))}
          </div>
        )}
      </main>

      {/* Thông báo phía dưới */}
      <footer className={styles.footer}>
        <div className={styles.marquee}>
          <span>{config?.bannerText || "Câu biểu ngữ ở đây"}</span>
        </div>
      </footer>
    </div>
  );
}
