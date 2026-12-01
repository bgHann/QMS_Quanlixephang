
import { useSearchParams } from "react-router-dom";

import logo from "../../assets/images/LogoTT.png";
import styles from "./CounterDisplayPage.module.css";

// Trạng thái màn hình:
// "active" = Đang hoạt động
// "paused" = Tạm đóng
// "closed" = Quầy đã đóng

type DisplayStatus = "active" | "paused" | "closed";

const counterInfo = {
  name: "Quầy Dịch Vụ Khách Hàng - Hỗ Trợ Thông Tin, Thanh Toán, Bảo Trì Thiết Bị Và Giải Đáp Thắc Mắc Ngay",
  ticketNumber: "201001",
  waitingNumbers: [
    "201001",
    "201001",
    "201001",
    "201001",
    "201001",
    "201001",
  ],
};

function CounterDisplayPage() {
  const [searchParams] = useSearchParams();

  // Lấy trạng thái từ URL
  const statusParam = searchParams.get("status");

  const displayStatus: DisplayStatus =
    statusParam === "paused" || statusParam === "closed"
      ? statusParam
      : "active";

  const renderContent = () => {
    // Trạng thái tạm đóng
    if (displayStatus === "paused") {
      return (
        <div className={styles.statusContent}>
          <h1 className={styles.statusTitle}>TẠM ĐÓNG</h1>
        </div>
      );
    }

    // Trạng thái quầy đã đóng
    if (displayStatus === "closed") {
      return (
        <div className={styles.statusContent}>
          <h1 className={styles.statusTitle}>QUẦY ĐÃ ĐÓNG</h1>
        </div>
      );
    }

    // Trạng thái đang hoạt động
    return (
      <div className={styles.activeContent}>
        <div className={styles.ticketLabel}>SỐ THỨ TỰ</div>

        <div className={styles.ticketNumber}>
          {counterInfo.ticketNumber}
        </div>

        <div className={styles.ticketStatus}>Hàng chờ</div>

        <div className={styles.waitingNumbers}>
          {counterInfo.waitingNumbers.map((number, index) => (
            <div className={styles.waitingNumber} key={index}>
              {number}
            </div>
          ))}
        </div>
      </div>
    );
  };

  return (
    <div className={styles.displayPage}>
      <div className={styles.mainPanel}>
        {/* HEADER */}
        <header className={styles.header}>
          <img src={logo} alt="Logo" className={styles.logo} />

          <div className={styles.organization}>
            <div>ỦY BAN NHÂN DÂN THÀNH PHỐ HỒ CHÍ MINH</div>
            <div>PHƯỜNG TÂY THẠNH</div>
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

            <div className={styles.counterName}>
              {counterInfo.name}
            </div>
          </section>

          <section className={styles.contentArea}>
            <div className={styles.watermark}>
              <img src={logo} alt="" />
            </div>

            {renderContent()}
          </section>
        </main>

        {/* FOOTER */}
        <footer className={styles.footer}>
          Câu biểu ngữ ở đây
        </footer>
      </div>
    </div>
  );
}

export default CounterDisplayPage;
