import { useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";
import {
  displayService,
  formatDisplayCounterName,
  formatTicketCode,
} from "../../api/services/displayService";
import type { DisplayConfigInfo } from "../../api/services/displayService";
import logo from "../../assets/images/LogoTT.png";
import styles from "./DisplayPage.module.css";

interface DisplayTicket {
  id: string;
  counterName: string;
  ticketNumber: string;
}

function TicketCard({
  ticket,
  waiting = false,
}: {
  ticket: DisplayTicket;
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

  const [page, setPage] = useState(1);
  const [nextPage, setNextPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [autoSwitchSeconds, setAutoSwitchSeconds] = useState(15);
  const [callingTickets, setCallingTickets] = useState<DisplayTicket[]>([]);
  const [waitingTickets, setWaitingTickets] = useState<DisplayTicket[]>([]);
  const [config, setConfig] = useState<DisplayConfigInfo | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;

    const loadConfig = async () => {
      const cfg = await displayService.getDisplayConfig();
      if (active && cfg) {
        setConfig(cfg);
      }
    };

    void loadConfig();
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    let active = true;

    const fetchBoard = async () => {
      try {
        const data = await displayService.getMainDisplayPage(
          page,
          showWaitlist,
        );
        if (!active) return;

        const calling: DisplayTicket[] = [];
        const waiting: DisplayTicket[] = [];

        for (const row of data.rows) {
          const counterLabel = formatDisplayCounterName(row.counterName);

          if (row.calledSttId || row.calledTicketNumber !== null) {
            calling.push({
              id: `call-${row.counterId}`,
              counterName: counterLabel,
              ticketNumber: formatTicketCode(
                row.calledSttId,
                row.calledTicketNumber,
              ),
            });
          }

          if (
            data.showWaitlist &&
            (row.waitingSttId || row.waitingTicketNumber !== null)
          ) {
            waiting.push({
              id: `wait-${row.counterId}`,
              counterName: counterLabel,
              ticketNumber: formatTicketCode(
                row.waitingSttId,
                row.waitingTicketNumber,
              ),
            });
          }
        }

        setCallingTickets(calling);
        setWaitingTickets(waiting);
        setTotalPages(Math.max(1, data.totalPages || 1));
        setNextPage(data.nextPage || 1);
        setAutoSwitchSeconds(
          data.autoSwitchSeconds > 0 ? data.autoSwitchSeconds : 15,
        );
      } catch (error) {
        console.error("Không thể tải dữ liệu màn hình hiển thị:", error);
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

    return () => {
      active = false;
      window.clearInterval(pollTimer);
    };
  }, [page, showWaitlist]);

  useEffect(() => {
    if (totalPages <= 1) return;

    const switchTimer = window.setTimeout(() => {
      setPage(nextPage > 0 ? nextPage : 1);
    }, autoSwitchSeconds * 1000);

    return () => {
      window.clearTimeout(switchTimer);
    };
  }, [totalPages, nextPage, autoSwitchSeconds, page]);

  const pageStyle = config?.backgroundImageUrl
    ? {
        backgroundImage: `url("${config.backgroundImageUrl}")`,
        backgroundSize: "cover",
        backgroundPosition: "center",
      }
    : undefined;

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
        {loading &&
        callingTickets.length === 0 &&
        waitingTickets.length === 0 ? (
          <div style={{ textAlign: "center", padding: "32px 0", color: "#6b7280" }}>
            Đang tải dữ liệu hiển thị...
          </div>
        ) : callingTickets.length === 0 && waitingTickets.length === 0 ? (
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
