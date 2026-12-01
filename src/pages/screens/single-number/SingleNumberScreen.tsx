import CounterStatusScreen, {
  DEFAULT_HD_COUNTER_NAME,
  type CounterStatusVariant,
} from "../CounterStatusScreen";
import WaitingQueueSection, {
  DEFAULT_WAITING_NUMBERS,
} from "../WaitingQueueSection";
import styles from "./SingleNumberScreen.module.css";

export type SingleNumberVariant = CounterStatusVariant;

export interface SingleNumberScreenProps {
  /**
   * Exact fixed screen dimension:
   * - "800x500": 800x500 full single-number screen
   * - "500x800": 500x800 full single-number screen
   * - "single": 800x500 compact single-number screen (no header/banner/footer)
   * - "1920x1080": 1920x1080 Full HD horizontal screen with waiting queue
   * - "1080x1920": 1080x1920 Full HD vertical screen with waiting queue
   */
  variant?: SingleNumberVariant;
  unitParent?: string;
  unitName?: string;
  counterLabel?: string;
  counterName?: string;
  labelText?: string;
  ticketNumber?: string;
  waitingLabel?: string;
  waitingNumbers?: string[];
  bannerText?: string;
  footerText?: string;
  logoUrl?: string;
}

const DEFAULT_LABEL = "SỐ THỨ TỰ";
const DEFAULT_TICKET_NUMBER = "00010001";
const DEFAULT_HD_TICKET_NUMBER = "201001";

const BODY_CLASSES: Record<SingleNumberVariant, string> = {
  "800x500": styles.body800x500,
  "500x800": styles.body500x800,
  single: styles.bodyCompact,
  "1920x1080": styles.body1920x1080,
  "1080x1920": styles.body1080x1920,
};

export default function SingleNumberScreen({
  variant = "800x500",
  counterLabel,
  counterName,
  labelText = DEFAULT_LABEL,
  ticketNumber,
  waitingLabel,
  waitingNumbers = DEFAULT_WAITING_NUMBERS,
  ...rest
}: SingleNumberScreenProps) {
  const isHd = variant === "1920x1080" || variant === "1080x1920";
  const resolvedTicketNumber =
    ticketNumber ?? (isHd ? DEFAULT_HD_TICKET_NUMBER : DEFAULT_TICKET_NUMBER);

  return (
    <CounterStatusScreen
      variant={variant}
      bannerTone="orange"
      counterLabel={counterLabel ?? (isHd ? "QUẦY" : undefined)}
      counterName={counterName ?? (isHd ? DEFAULT_HD_COUNTER_NAME : "QUẦY 1")}
      ariaLabelText="1 SỐ"
      {...rest}
    >
      <div className={`${styles.body} ${BODY_CLASSES[variant]}`}>
        <div className={styles.label}>{labelText}</div>
        <div className={styles.number}>{resolvedTicketNumber}</div>

        {isHd && (
          <WaitingQueueSection
            variant={variant}
            waitingLabel={waitingLabel}
            waitingNumbers={waitingNumbers}
          />
        )}
      </div>
    </CounterStatusScreen>
  );
}
