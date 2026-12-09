import { useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { displayService } from "../../api/services/displayService";
import type { DisplayConfigInfo } from "../../api/services/displayService";
import { subscribeDisplayUpdates } from "../../utils/displaySync";
import logo from "../../assets/images/LogoTT.png";
import styles from "./CallMonitorPage.module.css";

interface DisplayTicket {
  id: string;
  counterName: string;
  serviceName: string;
  ticketNumber: string;
}

const MAX_CARDS_PER_COLUMN = 5;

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
      <div className={styles.ticketInfo}>
        <div className={styles.counterName}>{ticket.counterName}</div>

        <div className={styles.serviceName}>{ticket.serviceName}</div>
      </div>

      <div className={styles.ticketNumberArea}>
        <div className={styles.ticketNumber}>{ticket.ticketNumber}</div>

        {waiting && <div className={styles.waitingLabel}>Hàng chờ</div>}
      </div>
    </div>
  );
}

function getCurrentDateTime() {
  const now = new Date();

  return {
    time: now.toLocaleTimeString("vi-VN", {
      hour: "2-digit",
      minute: "2-digit",
      hour12: false,
    }),
    date: `Ngày ${now.getDate()}, tháng ${
      now.getMonth() + 1
    }, ${now.getFullYear()}`,
  };
}

export default function CallMonitorPage() {
  const [searchParams] = useSearchParams();
  const counterIdParam = searchParams.get("counterId");

  const [dateTime, setDateTime] = useState(getCurrentDateTime);
  const [callingTickets, setCallingTickets] = useState<DisplayTicket[]>([]);
  const [waitingTickets, setWaitingTickets] = useState<DisplayTicket[]>([]);
  const [config, setConfig] = useState<DisplayConfigInfo | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const timer = window.setInterval(() => {
      setDateTime(getCurrentDateTime());
    }, 1000);

    return () => window.clearInterval(timer);
  }, []);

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

    const fetchCallMonitor = async () => {
      try {
        const [counters, board] = await Promise.all([
          displayService.getCounters().catch(() => []),
          displayService.getMainDisplayBoard({
            counterId: counterIdParam,
            showWaitlist: true,
          }),
        ]);

        if (!active) return;

        const serviceMap = new Map<string, string>();
        for (const c of counters) {
          serviceMap.set(
            String(c.id),
            c.services?.length ? c.services.join(", ") : "Dịch vụ quầy",
          );
        }

        const callingList: DisplayTicket[] = board.callingTickets
          .slice(0, MAX_CARDS_PER_COLUMN)
          .map((ticket) => ({
            id: ticket.id,
            counterName: ticket.counterName,
            serviceName:
              serviceMap.get(String(ticket.counterId)) || "Dịch vụ quầy",
            ticketNumber: ticket.ticketNumber,
          }));

        const waitingList: DisplayTicket[] = board.waitingTickets
          .slice(0, MAX_CARDS_PER_COLUMN)
          .map((ticket) => ({
            id: ticket.id,
            counterName: ticket.counterName,
            serviceName:
              serviceMap.get(String(ticket.counterId)) || "Dịch vụ quầy",
            ticketNumber: ticket.ticketNumber,
          }));

        setCallingTickets(callingList);
        setWaitingTickets(waitingList);
      } catch (error) {
        console.error("Không thể tải dữ liệu theo dõi gọi số:", error);
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    };

    void fetchCallMonitor();
    const pollTimer = window.setInterval(() => {
      void fetchCallMonitor();
    }, 5000);

    const unsubscribe = subscribeDisplayUpdates(() => {
      void fetchCallMonitor();
    });

    return () => {
      active = false;
      window.clearInterval(pollTimer);
      unsubscribe();
    };
  }, [counterIdParam]);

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
        <header className={styles.header}>
          <div className={styles.brand}>
            <img
              src={config?.logoUrl || logo}
              alt="Logo đơn vị"
              className={styles.logo}
            />

            <div className={styles.centerName}>
              {config?.unitName || "Tây Thạnh"}
            </div>
          </div>

          <h1 className={styles.mainTitle}>THEO DÕI GỌI SỐ</h1>

          <div className={styles.clock}>
            <div className={styles.clockTime}>{dateTime.time}</div>

            <div className={styles.clockDate}>{dateTime.date}</div>
          </div>
        </header>

        <section className={styles.displayContent}>
          <div className={styles.ticketColumn}>
            {callingTickets.length > 0 ? (
              callingTickets.map((ticket) => (
                <TicketCard key={ticket.id} ticket={ticket} />
              ))
            ) : (
              <div
                style={{
                  textAlign: "center",
                  padding: "24px 12px",
                  color: "#697386",
                  background: "#fff",
                  borderRadius: 9,
                }}
              >
                {loading ? "Đang tải..." : "Chưa có số đang gọi"}
              </div>
            )}
          </div>

          <div className={styles.ticketColumn}>
            {waitingTickets.length > 0 ? (
              waitingTickets.map((ticket) => (
                <TicketCard key={ticket.id} ticket={ticket} waiting />
              ))
            ) : (
              <div
                style={{
                  textAlign: "center",
                  padding: "24px 12px",
                  color: "#697386",
                  background: "#fff",
                  borderRadius: 9,
                }}
              >
                {loading ? "Đang tải..." : "Không có số đang chờ"}
              </div>
            )}
          </div>
        </section>
      </main>

      <footer className={styles.footer}>
        <div className={styles.footerText}>
          {config?.bannerText || "Câu biểu ngữ ở đây"}
        </div>
      </footer>
    </div>
  );
}
