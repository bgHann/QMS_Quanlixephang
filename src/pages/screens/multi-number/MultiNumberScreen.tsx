import { Fragment } from "react";
import CounterStatusScreen, {
  DEFAULT_HD_COUNTER_NAME,
} from "../CounterStatusScreen";
import WaitingQueueSection, {
  chunkRows,
  DEFAULT_WAITING_NUMBERS,
} from "../WaitingQueueSection";
import styles from "./MultiNumberScreen.module.css";

export type MultiNumberVariant = "800x500" | "500x800" | "1920x1080" | "1080x1920";

export interface MultiNumberScreenProps {
  /** Exact fixed screen dimension: "800x500", "500x800", "1920x1080", or "1080x1920". */
  variant?: MultiNumberVariant;
  unitParent?: string;
  unitName?: string;
  counterLabel?: string;
  counterName?: string;
  labelText?: string;
  numbers?: string[];
  waitingLabel?: string;
  waitingNumbers?: string[];
  bannerText?: string;
  footerText?: string;
  logoUrl?: string;
}

const DEFAULT_LABEL = "SỐ THỨ TỰ";
const DEFAULT_NUMBERS = ["00010001", "00010001", "00010001"];
const DEFAULT_HD_1920_NUMBERS = Array(9).fill("201001") as string[];
const DEFAULT_HD_1080_NUMBERS = Array(10).fill("201001") as string[];

const BODY_CLASSES: Record<MultiNumberVariant, string> = {
  "800x500": styles.body800x500,
  "500x800": styles.body500x800,
  "1920x1080": styles.body1920x1080,
  "1080x1920": styles.body1080x1920,
};

export default function MultiNumberScreen({
  variant = "800x500",
  counterLabel,
  counterName,
  labelText = DEFAULT_LABEL,
  numbers,
  waitingLabel,
  waitingNumbers = DEFAULT_WAITING_NUMBERS,
  ...rest
}: MultiNumberScreenProps) {
  const isHd = variant === "1920x1080" || variant === "1080x1920";

  const activeNumbers =
    numbers ??
    (variant === "1920x1080"
      ? DEFAULT_HD_1920_NUMBERS
      : variant === "1080x1920"
        ? DEFAULT_HD_1080_NUMBERS
        : DEFAULT_NUMBERS);

  if (isHd) {
    const activeColumns = variant === "1920x1080" ? 3 : 2;
    const maxActiveCount = variant === "1920x1080" ? 9 : 10;
    const activeRows = chunkRows(
      activeNumbers.slice(0, maxActiveCount),
      activeColumns,
    );

    return (
      <CounterStatusScreen
        variant={variant}
        bannerTone="orange"
        counterLabel={counterLabel ?? "QUẦY"}
        counterName={counterName ?? DEFAULT_HD_COUNTER_NAME}
        ariaLabelText="NHIỀU SỐ"
        {...rest}
      >
        <div className={`${styles.body} ${BODY_CLASSES[variant]}`}>
          <div className={styles.label}>{labelText}</div>

          <div className={styles.hdActiveGrid}>
            {activeRows.map((row, rowIndex) => (
              <div key={rowIndex} className={styles.hdRow}>
                {row.map((num, colIndex) => (
                  <Fragment key={`${rowIndex}-${colIndex}-${num}`}>
                    {colIndex > 0 && (
                      <span className={styles.divider} aria-hidden="true" />
                    )}
                    <span className={styles.numberItem}>{num}</span>
                  </Fragment>
                ))}
              </div>
            ))}
          </div>

          <WaitingQueueSection
            variant={variant}
            waitingLabel={waitingLabel}
            waitingNumbers={waitingNumbers}
          />
        </div>
      </CounterStatusScreen>
    );
  }

  const visibleNumbers = activeNumbers.slice(0, 3);

  return (
    <CounterStatusScreen
      variant={variant}
      bannerTone="orange"
      counterLabel={counterLabel}
      counterName={counterName}
      ariaLabelText="NHIỀU SỐ"
      {...rest}
    >
      <div className={`${styles.body} ${BODY_CLASSES[variant]}`}>
        <div className={styles.label}>{labelText}</div>

        <div className={styles.numbersList}>
          {visibleNumbers.map((num, index) => (
            <Fragment key={`${index}-${num}`}>
              {index > 0 && <span className={styles.divider} aria-hidden="true" />}
              <span className={styles.numberItem}>{num}</span>
            </Fragment>
          ))}
        </div>
      </div>
    </CounterStatusScreen>
  );
}
