import CounterStatusScreen, {
  DEFAULT_HD_COUNTER_NAME,
  type CounterStatusVariant,
} from "../CounterStatusScreen";

export type CounterPausedVariant = CounterStatusVariant;

export interface CounterPausedScreenProps {
  variant?: CounterPausedVariant;
  unitParent?: string;
  unitName?: string;
  counterLabel?: string;
  counterName?: string;
  statusText?: string;
  bannerText?: string;
  footerText?: string;
  logoUrl?: string;
}

export default function CounterPausedScreen({
  variant = "800x500",
  counterLabel,
  counterName,
  statusText = "TẠM ĐÓNG",
  ...rest
}: CounterPausedScreenProps) {
  const isHd = variant === "1920x1080" || variant === "1080x1920";

  return (
    <CounterStatusScreen
      variant={variant}
      bannerTone="orange"
      singleLineStatus
      counterLabel={counterLabel ?? (isHd ? "QUẦY" : undefined)}
      counterName={counterName ?? (isHd ? DEFAULT_HD_COUNTER_NAME : "QUẦY 1")}
      statusText={statusText}
      {...rest}
    />
  );
}
