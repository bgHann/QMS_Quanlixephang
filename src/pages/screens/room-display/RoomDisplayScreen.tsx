import { Fragment } from "react";
import MainDisplayBoard, {
  type HdScreenVariant,
} from "../MainDisplayBoard";
import styles from "./RoomDisplayScreen.module.css";

export interface RoomActiveRow {
  id?: string;
  roomName: string;
  numbers: string[];
}

export interface RoomWaitingRow {
  id?: string;
  roomName: string;
  currentNumber: string;
  queueNumbers: string[];
}

export interface RoomDisplayScreenProps {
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
  activeRooms?: RoomActiveRow[];
  waitingRooms?: RoomWaitingRow[];
}

const DEFAULT_ACTIVE_ROOMS: RoomActiveRow[] = [1, 2, 3, 4, 5].map((n) => ({
  id: `room-active-${n}`,
  roomName: "Phòng số 10",
  numbers: n === 2 ? ["000000", "000000"] : ["000000"],
}));

const DEFAULT_ACTIVE_VERTICAL_ROOMS: RoomActiveRow[] = [1, 2, 3, 4, 5].map(
  (n) => ({
    id: `room-active-v-${n}`,
    roomName: "Phòng số 10",
    numbers: n === 1 ? ["000000", "000000"] : ["000000"],
  }),
);

const DEFAULT_WAITING_ROOMS: RoomWaitingRow[] = [1, 2, 3, 4, 5, 6].map((n) => ({
  id: `room-waiting-${n}`,
  roomName: "Phòng số 10",
  currentNumber: "000000",
  queueNumbers: ["000000", "000000"],
}));

export default function RoomDisplayScreen({
  variant = "1920x1080",
  accentColor = "#f04438",
  waitingLabel = "Hàng chờ",
  activeRooms,
  waitingRooms = DEFAULT_WAITING_ROOMS,
  ...boardProps
}: RoomDisplayScreenProps) {
  const isVertical = variant === "1080x1920";
  const resolvedActive =
    activeRooms ??
    (isVertical ? DEFAULT_ACTIVE_VERTICAL_ROOMS : DEFAULT_ACTIVE_ROOMS);

  const visibleActive = resolvedActive.slice(0, 5);
  const visibleWaiting = waitingRooms.slice(0, isVertical ? 6 : 5);

  return (
    <MainDisplayBoard
      variant={variant}
      accentColor={accentColor}
      ariaLabel={`THEO DÕI GỌI SỐ - PHÒNG (${variant})`}
      {...boardProps}
    >
      <div
        className={`${styles.grid} ${isVertical ? styles.verticalGrid : styles.horizontalGrid}`}
      >
        <div className={styles.column}>
          {visibleActive.map((row, idx) => (
            <div key={row.id ?? idx} className={styles.row}>
              <div className={styles.roomName}>{row.roomName}</div>
              <div className={styles.activeNumbers}>
                {row.numbers.map((num, nIdx) => (
                  <Fragment key={`${nIdx}-${num}`}>
                    {nIdx > 0 && (
                      <span className={styles.divider} aria-hidden="true" />
                    )}
                    <span className={styles.accentNumber}>{num}</span>
                  </Fragment>
                ))}
              </div>
            </div>
          ))}
        </div>

        <div className={styles.column}>
          {visibleWaiting.map((row, idx) => (
            <div key={row.id ?? idx} className={`${styles.row} ${styles.waitingRow}`}>
              <div className={styles.roomName}>{row.roomName}</div>
              <div className={styles.waitingCenter}>
                <span className={styles.accentNumber}>{row.currentNumber}</span>
              </div>
              <div className={styles.queueRight}>
                <div className={styles.queueNumbers}>
                  {row.queueNumbers.slice(0, 2).map((qNum, qIdx) => (
                    <span
                      key={`${qIdx}-${qNum}`}
                      className={
                        qIdx === 0 ? styles.queueNext : styles.queueMuted
                      }
                    >
                      {qNum}
                    </span>
                  ))}
                </div>
                <div className={styles.waitingBadge}>{waitingLabel}</div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </MainDisplayBoard>
  );
}
