import { Fragment } from "react";
import CounterStatusScreen from "../CounterStatusScreen";
import type { ScreenVariant } from "../ScreenStage";
import styles from "./MultiNumberScreen.module.css";

export type MultiNumberVariant = ScreenVariant;

export interface MultiNumberScreenProps {
  /** Exact fixed screen variant: "landscape" (800x500) or "portrait" (500x800). */
  variant?: MultiNumberVariant;
  unitParent?: string;
  unitName?: string;
  counterName?: string;
  labelText?: string;
  numbers?: string[];
  bannerText?: string;
  footerText?: string;
  logoUrl?: string;
}

const DEFAULT_LABEL = "SỐ THỨ TỰ";
const DEFAULT_NUMBERS = ["00010001", "00010001", "00010001"];

export default function MultiNumberScreen({
  variant = "landscape",
  labelText = DEFAULT_LABEL,
  numbers = DEFAULT_NUMBERS,
  ...rest
}: MultiNumberScreenProps) {
  const isPortrait = variant === "portrait";
  const visibleNumbers = numbers.slice(0, 3);

  return (
    <CounterStatusScreen
      variant={variant}
      bannerTone="orange"
      ariaLabelText="NHIỀU SỐ"
      {...rest}
    >
      <div
        className={`${styles.body} ${isPortrait ? styles.portraitBody : styles.landscapeBody}`}
      >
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
