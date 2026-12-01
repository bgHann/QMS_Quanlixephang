import { Fragment } from "react";
import styles from "./WaitingQueueSection.module.css";

export const DEFAULT_WAITING_NUMBERS = Array(6).fill("201001") as string[];

export const chunkRows = (items: string[], columns: number): string[][] => {
  const rows: string[][] = [];
  for (let i = 0; i < items.length; i += columns) {
    rows.push(items.slice(i, i + columns));
  }
  return rows;
};

interface WaitingQueueSectionProps {
  variant: "1920x1080" | "1080x1920";
  waitingLabel?: string;
  waitingNumbers?: string[];
}

export default function WaitingQueueSection({
  variant,
  waitingLabel = "Hàng chờ",
  waitingNumbers = DEFAULT_WAITING_NUMBERS,
}: WaitingQueueSectionProps) {
  const waitingRows = chunkRows(waitingNumbers.slice(0, 6), 3);
  const sizeClass =
    variant === "1080x1920" ? styles.size1080x1920 : styles.size1920x1080;

  return (
    <div className={`${styles.waitingSection} ${sizeClass}`}>
      <div className={styles.waitingBadge}>{waitingLabel}</div>

      <div className={styles.waitingGrid}>
        {waitingRows.map((row, rowIndex) => (
          <div key={rowIndex} className={styles.waitingRow}>
            {row.map((num, colIndex) => {
              const isNext = rowIndex === 0 && colIndex === 0;
              return (
                <Fragment key={`${rowIndex}-${colIndex}-${num}`}>
                  {colIndex > 0 && (
                    <span
                      className={styles.waitingDivider}
                      aria-hidden="true"
                    />
                  )}
                  <span
                    className={`${styles.waitingItem} ${isNext ? styles.waitingNext : ""}`}
                  >
                    {num}
                  </span>
                </Fragment>
              );
            })}
          </div>
        ))}
      </div>
    </div>
  );
}
