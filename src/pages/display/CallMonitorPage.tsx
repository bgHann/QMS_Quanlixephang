import { useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";
import {
  displayService,
  formatDisplayCounterName,
  formatTicketCode,
} from "../../api/services/displayService";
import type {
  CounterMultiCallDisplayResponse,
  DisplayConfigInfo,
} from "../../api/services/displayService";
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
        const counters = await displayService.getCounters().catch(() => []);
        const serviceMap = new Map<string, string>();
        for (const c of counters) {
          serviceMap.set(
            String(c.id),
            c.services?.length ? c.services.join(", ") : "Dịch vụ quầy",
          );
        }

        let multiCalls: CounterMultiCallDisplayResponse[] = [];

        if (counterIdParam) {
          const single = await displayService.getCounterMultiCall(counterIdParam);
          multiCalls = [single];
        } else if (counters.length > 0) {
          const results = await Promise.allSettled(
            counters.map((c) => displayService.getCounterMultiCall(c.id)),
          );
          multiCalls = results
            .filter(
              (
                r,
              ): r is PromiseFulfilledResult<CounterMultiCallDisplayResponse> =>
                r.status === "fulfilled",
            )
            .map((r) => r.value);
        }

        if (!active) return;

        const callingList: DisplayTicket[] = [];
        for (const mc of multiCalls) {
          const counterLabel = formatDisplayCounterName(mc.counterName);
          const serviceName =
            serviceMap.get(String(mc.counterId)) || "Dịch vụ quầy";

          for (const ticket of mc.callingTickets) {
            const ticketCode = formatTicketCode(
              ticket.sttId,
              ticket.ticketNumber,
            );
            callingList.push({
              id: `call-${mc.counterId}-${ticketCode}-${callingList.length}`,
              counterName: counterLabel,
              serviceName,
              ticketNumber: ticketCode,
            });
          }
        }

        // Phân bổ đều số đang chờ giữa các quầy (round-robin) để hiển thị đa quầy
        const waitingList: DisplayTicket[] = [];
        const maxWaitingLength = Math.max(
          0,
          ...multiCalls.map((mc) => mc.waitingTickets.length),
        );

        for (
          let idx = 0;
          idx < maxWaitingLength && waitingList.length < MAX_CARDS_PER_COLUMN;
          idx++
        ) {
          for (const mc of multiCalls) {
            if (waitingList.length >= MAX_CARDS_PER_COLUMN) break;
            const ticket = mc.waitingTickets[idx];
            if (!ticket) continue;

            const counterLabel = formatDisplayCounterName(mc.counterName);
            const serviceName =
              serviceMap.get(String(mc.counterId)) || "Dịch vụ quầy";
            const ticketCode = formatTicketCode(
              ticket.sttId,
              ticket.ticketNumber,
            );

            waitingList.push({
              id: `wait-${mc.counterId}-${ticketCode}-${idx}`,
              counterName: counterLabel,
              serviceName,
              ticketNumber: ticketCode,
            });
          }
        }

        setCallingTickets(callingList.slice(0, MAX_CARDS_PER_COLUMN));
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

    return () => {
      active = false;
      window.clearInterval(pollTimer);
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
