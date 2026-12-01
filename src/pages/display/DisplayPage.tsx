
import logo from "../../assets/images/LogoTT.png";
import styles from "./DisplayPage.module.css";

interface DisplayTicket {
  id: number;
  counterName: string;
  ticketNumber: string;
}

const callingTickets: DisplayTicket[] = [
  {
    id: 1,
    counterName: "Quầy dịch vụ số 1",
    ticketNumber: "201001",
  },
  {
    id: 2,
    counterName: "Quầy dịch vụ số 1",
    ticketNumber: "201001",
  },
  {
    id: 3,
    counterName: "Quầy dịch vụ số 1",
    ticketNumber: "201001",
  },
];

const waitingTickets: DisplayTicket[] = [
  {
    id: 4,
    counterName: "Quầy dịch vụ số 1",
    ticketNumber: "201001",
  },
  {
    id: 5,
    counterName: "Quầy dịch vụ số 1",
    ticketNumber: "201001",
  },
  {
    id: 6,
    counterName: "Quầy dịch vụ số 1",
    ticketNumber: "201001",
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
      <div className={styles.ticketHeader}>
        {ticket.counterName}
      </div>

      <div className={styles.ticketBody}>
        {waiting && (
          <span className={styles.waitingLabel}>
            Hàng chờ
          </span>
        )}

        <span className={styles.ticketNumber}>
          {ticket.ticketNumber}
        </span>
      </div>
    </div>
  );
}

export default function DisplayPage() {
  return (
    <div className={styles.displayPage}>
      <main className={styles.mainPanel}>
        {/* Header */}
        <div className={styles.header}>
          <img
            src={logo}
            alt="Logo trung tâm"
            className={styles.logo}
          />

          <div className={styles.centerName}>
            Tây Thanh
          </div>

          <h1 className={styles.mainTitle}>
            MÀN HÌNH HIỂN THỊ TRUNG TÂM
          </h1>
        </div>

        {/* Danh sách số thứ tự */}
        <div className={styles.ticketGrid}>
          {callingTickets.map((ticket) => (
            <TicketCard
              key={ticket.id}
              ticket={ticket}
            />
          ))}

          {waitingTickets.map((ticket) => (
            <TicketCard
              key={ticket.id}
              ticket={ticket}
              waiting
            />
          ))}
        </div>
      </main>

      {/* Thông báo phía dưới */}
      <footer className={styles.footer}>
        <div className={styles.marquee}>
          <span>Câu biểu ngữ ở đây</span>
        </div>
      </footer>
    </div>
  );
}
