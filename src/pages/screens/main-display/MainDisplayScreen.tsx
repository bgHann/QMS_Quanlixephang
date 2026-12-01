import MainDisplayBoard, {
  type HdScreenVariant,
} from "../MainDisplayBoard";
import styles from "./MainDisplayScreen.module.css";

export interface CounterBoardRow {
  id?: string;
  counterName: string;
  serviceName: string;
  ticketNumber: string;
}

export interface MainDisplayScreenProps {
  variant?: HdScreenVariant;
  unitName?: string;
  title?: string;
  timeText?: string;
  dateText?: string;
  bannerText?: string;
  footerText?: string;
  logoUrl?: string;
  accentColor?: string;
  waitingLabel?: string;
  activeItems?: CounterBoardRow[];
  waitingItems?: CounterBoardRow[];
}

const DEFAULT_SERVICE =
  "TỔ ĐỊA BÀN PHI ĐỊA GIỚI HÀNH CHÍNH LĨNH VỰC NÔNG NGHIỆP VÀ MÔI TRƯỜNG";

const DEFAULT_ACTIVE_ITEMS: CounterBoardRow[] = [1, 2, 3, 4, 5].map((n) => ({
  id: `active-${n}`,
  counterName: `Quầy ${n}`,
  serviceName:
    n === 4 ? "TỔ ĐỊA BÀN PHI ĐỊA GIỚI HÀNH CHÍNH" : DEFAULT_SERVICE,
  ticketNumber: "201001",
}));

const DEFAULT_WAITING_ITEMS: CounterBoardRow[] = [1, 2, 3, 4, 5, 6].map((n) => ({
  id: `waiting-${n}`,
  counterName: `Quầy ${n}`,
  serviceName:
    n === 3 ? "TỔ ĐỊA BÀN PHI ĐỊA GIỚI HÀNH CHÍNH" : DEFAULT_SERVICE,
  ticketNumber: "201001",
}));

export default function MainDisplayScreen({
  variant = "1920x1080",
  accentColor = "#ff7605",
  waitingLabel = "Hàng chờ",
  activeItems = DEFAULT_ACTIVE_ITEMS,
  waitingItems = DEFAULT_WAITING_ITEMS,
  ...boardProps
}: MainDisplayScreenProps) {
  const isVertical = variant === "1080x1920";
  const visibleActive = activeItems.slice(0, 5);
  const visibleWaiting = waitingItems.slice(0, isVertical ? 6 : 5);

  return (
    <MainDisplayBoard
      variant={variant}
      accentColor={accentColor}
      ariaLabel={`THEO DÕI GỌI SỐ (${variant})`}
      {...boardProps}
    >
      <div
        className={`${styles.grid} ${isVertical ? styles.verticalGrid : styles.horizontalGrid}`}
      >
        <div className={styles.column}>
          {visibleActive.map((row, idx) => (
            <div key={row.id ?? idx} className={`${styles.row} ${styles.activeRow}`}>
              <div className={styles.rowInfo}>
                <div className={styles.counterName}>{row.counterName}</div>
                <div className={styles.serviceName}>{row.serviceName}</div>
              </div>
              <div className={styles.activeNumber}>{row.ticketNumber}</div>
            </div>
          ))}
        </div>

        <div className={styles.column}>
          {visibleWaiting.map((row, idx) => (
            <div key={row.id ?? idx} className={`${styles.row} ${styles.waitingRow}`}>
              <div className={styles.rowInfo}>
                <div className={styles.counterName}>{row.counterName}</div>
                <div className={styles.serviceName}>{row.serviceName}</div>
              </div>
              <div className={styles.waitingRight}>
                <div className={styles.waitingNumber}>{row.ticketNumber}</div>
                <div className={styles.waitingBadge}>{waitingLabel}</div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </MainDisplayBoard>
  );
}
