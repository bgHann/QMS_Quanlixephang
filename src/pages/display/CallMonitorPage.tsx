
import { useEffect, useState } from "react";
import logo from "../../assets/images/LogoTT.png";
import styles from "./CallMonitorPage.module.css";

interface DisplayTicket {
  id: number;
  counterName: string;
  serviceName: string;
  ticketNumber: string;
}

const callingTickets: DisplayTicket[] = [
  {
    id: 1,
    counterName: "Quầy 1",
    serviceName:
      "TỔ ĐỊA BÀN PHI ĐỊA GIỚI HÀNH CHÍNH LĨNH VỰC NÔNG NGHIỆP VÀ MÔI TRƯỜNG",
    ticketNumber: "201001",
  },
  {
    id: 2,
    counterName: "Quầy 2",
    serviceName:
      "TỔ ĐỊA BÀN PHI ĐỊA GIỚI HÀNH CHÍNH LĨNH VỰC NÔNG NGHIỆP VÀ MÔI TRƯỜNG",
    ticketNumber: "201001",
  },
  {
    id: 3,
    counterName: "Quầy 3",
    serviceName:
      "TỔ ĐỊA BÀN PHI ĐỊA GIỚI HÀNH CHÍNH LĨNH VỰC NÔNG NGHIỆP VÀ MÔI TRƯỜNG",
    ticketNumber: "201001",
  },
  {
    id: 4,
    counterName: "Quầy 1",
    serviceName: "TỔ ĐỊA BÀN PHI ĐỊA GIỚI HÀNH CHÍNH",
    ticketNumber: "201001",
  },
  {
    id: 5,
    counterName: "Quầy 1",
    serviceName:
      "TỔ ĐỊA BÀN PHI ĐỊA GIỚI HÀNH CHÍNH LĨNH VỰC NÔNG NGHIỆP VÀ MÔI TRƯỜNG",
    ticketNumber: "201001",
  },
];

const waitingTickets: DisplayTicket[] = [
  {
    id: 6,
    counterName: "Quầy 1",
    serviceName:
      "TỔ ĐỊA BÀN PHI ĐỊA GIỚI HÀNH CHÍNH LĨNH VỰC NÔNG NGHIỆP VÀ MÔI TRƯỜNG",
    ticketNumber: "201002",
  },
  {
    id: 7,
    counterName: "Quầy 2",
    serviceName:
      "TỔ ĐỊA BÀN PHI ĐỊA GIỚI HÀNH CHÍNH LĨNH VỰC NÔNG NGHIỆP VÀ MÔI TRƯỜNG",
    ticketNumber: "201003",
  },
  {
    id: 8,
    counterName: "Quầy 3",
    serviceName: "TỔ ĐỊA BÀN PHI ĐỊA GIỚI HÀNH CHÍNH",
    ticketNumber: "201004",
  },
  {
    id: 9,
    counterName: "Quầy 1",
    serviceName:
      "TỔ ĐỊA BÀN PHI ĐỊA GIỚI HÀNH CHÍNH LĨNH VỰC NÔNG NGHIỆP VÀ MÔI TRƯỜNG",
    ticketNumber: "201005",
  },
  {
    id: 10,
    counterName: "Quầy 1",
    serviceName:
      "TỔ ĐỊA BÀN PHI ĐỊA GIỚI HÀNH CHÍNH LĨNH VỰC NÔNG NGHIỆP VÀ MÔI TRƯỜNG",
    ticketNumber: "201006",
  },
];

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
        <div className={styles.counterName}>
          {ticket.counterName}
        </div>

        <div className={styles.serviceName}>
          {ticket.serviceName}
        </div>
      </div>

      <div className={styles.ticketNumberArea}>
        <div className={styles.ticketNumber}>
          {ticket.ticketNumber}
        </div>

        {waiting && (
          <div className={styles.waitingLabel}>
            Hàng chờ
          </div>
        )}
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
  const [dateTime, setDateTime] = useState(getCurrentDateTime);

  useEffect(() => {
    const timer = window.setInterval(() => {
      setDateTime(getCurrentDateTime());
    }, 1000);

    return () => window.clearInterval(timer);
  }, []);

  return (
    <div className={styles.displayPage}>
      <main className={styles.mainPanel}>
        <header className={styles.header}>
          <div className={styles.brand}>
            <img
              src={logo}
              alt="Logo Tây Thạnh"
              className={styles.logo}
            />

            <div className={styles.centerName}>
              Tây Thạnh
            </div>
          </div>

          <h1 className={styles.mainTitle}>
            THEO DÕI GỌI SỐ
          </h1>

          <div className={styles.clock}>
            <div className={styles.clockTime}>
              {dateTime.time}
            </div>

            <div className={styles.clockDate}>
              {dateTime.date}
            </div>
          </div>
        </header>

        <section className={styles.displayContent}>
          <div className={styles.ticketColumn}>
            {callingTickets.map((ticket) => (
              <TicketCard key={ticket.id} ticket={ticket} />
            ))}
          </div>

          <div className={styles.ticketColumn}>
            {waitingTickets.map((ticket) => (
              <TicketCard
                key={ticket.id}
                ticket={ticket}
                waiting
              />
            ))}
          </div>
        </section>
      </main>

      <footer className={styles.footer}>
        <div className={styles.footerText}>
          Câu biểu ngữ ở đây
        </div>
      </footer>
    </div>
  );
}
