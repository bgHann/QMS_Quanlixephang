import type { CSSProperties, ReactNode } from "react";
import wardLogo from "../../assets/images/phuthanh-logo.jpg";
import styles from "./MainDisplayBoard.module.css";

export type HdScreenVariant = "1920x1080" | "1080x1920";

export interface MainDisplayBoardProps {
  variant?: HdScreenVariant;
  unitName?: string;
  title?: string;
  timeText?: string;
  dateText?: string;
  bannerText?: string;
  footerText?: string;
  logoUrl?: string;
  accentColor?: string;
  ariaLabel?: string;
  children: ReactNode;
}

const DEFAULT_UNIT_NAME = "Tây Thạnh";
const DEFAULT_TITLE = "THEO DÕI GỌI SỐ";
const DEFAULT_TIME = "12:00";
const DEFAULT_DATE = "Ngày 20, tháng 8, 2025";
const DEFAULT_BANNER = "Câu biểu ngữ ở đây";
const DEFAULT_FOOTER = "Powered by Alta Software";

export default function MainDisplayBoard({
  variant = "1920x1080",
  unitName = DEFAULT_UNIT_NAME,
  title = DEFAULT_TITLE,
  timeText = DEFAULT_TIME,
  dateText = DEFAULT_DATE,
  bannerText = DEFAULT_BANNER,
  footerText = DEFAULT_FOOTER,
  logoUrl = wardLogo,
  accentColor = "#ff7605",
  ariaLabel,
  children,
}: MainDisplayBoardProps) {
  const isVertical = variant === "1080x1920";
  const sizeClass = isVertical ? styles.size1080x1920 : styles.size1920x1080;

  return (
    <section
      className={`${styles.screen} ${sizeClass}`}
      style={{ "--accent-color": accentColor } as CSSProperties}
      data-variant={variant}
      aria-label={ariaLabel ?? `${title} (${variant})`}
    >
      <div className={styles.boardCard}>
        <header className={styles.header}>
          <div className={styles.brand}>
            <img src={logoUrl} alt="Logo đơn vị" className={styles.logo} />
            <div className={styles.unitName}>{unitName}</div>
          </div>

          {!isVertical && <h1 className={styles.title}>{title}</h1>}

          <div className={styles.clockArea}>
            {isVertical && <h1 className={styles.title}>{title}</h1>}
            <div className={styles.clock}>
              <div className={styles.time}>{timeText}</div>
              <div className={styles.date}>{dateText}</div>
            </div>
          </div>
        </header>

        <div className={styles.boardBody}>{children}</div>
      </div>

      <footer className={styles.footer}>
        <div className={styles.bannerText}>{bannerText}</div>
        <div className={styles.poweredBadge}>{footerText}</div>
      </footer>
    </section>
  );
}
