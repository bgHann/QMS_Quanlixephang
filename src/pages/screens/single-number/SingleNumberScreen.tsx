import CounterStatusScreen, {
  type CounterStatusVariant,
} from "../CounterStatusScreen";
import styles from "./SingleNumberScreen.module.css";

export type SingleNumberVariant = CounterStatusVariant;

export interface SingleNumberScreenProps {
  /**
   * Exact fixed screen variant:
   * - "landscape": 800x500 full single-number screen
   * - "portrait": 500x800 full single-number screen
   * - "single": 800x500 compact single-number screen (no header/banner/footer)
   */
  variant?: SingleNumberVariant;
  unitParent?: string;
  unitName?: string;
  counterName?: string;
  labelText?: string;
  ticketNumber?: string;
  bannerText?: string;
  footerText?: string;
  logoUrl?: string;
}

const DEFAULT_LABEL = "SỐ THỨ TỰ";
const DEFAULT_TICKET_NUMBER = "00010001";

export default function SingleNumberScreen({
  variant = "landscape",
  labelText = DEFAULT_LABEL,
  ticketNumber = DEFAULT_TICKET_NUMBER,
  ...rest
}: SingleNumberScreenProps) {
  const variantClass =
    variant === "portrait"
      ? styles.portraitBody
      : variant === "single"
        ? styles.compactBody
        : styles.landscapeBody;

  return (
    <CounterStatusScreen
      variant={variant}
      bannerTone="orange"
      ariaLabelText="1 SỐ"
      {...rest}
    >
      <div className={`${styles.body} ${variantClass}`}>
        <div className={styles.label}>{labelText}</div>
        <div className={styles.number}>{ticketNumber}</div>
      </div>
    </CounterStatusScreen>
  );
}
