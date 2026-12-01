import CounterStatusScreen, {
  DEFAULT_HD_COUNTER_NAME,
  type CounterStatusVariant,
} from "../CounterStatusScreen";

export type CounterClosedVariant = CounterStatusVariant;

export interface CounterClosedScreenProps {
  variant?: CounterClosedVariant;
  unitParent?: string;
  unitName?: string;
  counterLabel?: string;
  counterName?: string;
  statusText?: string;
  bannerText?: string;
  footerText?: string;
  logoUrl?: string;
}

export default function CounterClosedScreen({
  variant = "800x500",
  counterLabel,
  counterName,
  statusText = "QUẦY ĐÃ ĐÓNG",
  ...rest
}: CounterClosedScreenProps) {
  const isHd = variant === "1920x1080" || variant === "1080x1920";

  return (
    <CounterStatusScreen
      variant={variant}
      bannerTone="muted"
      counterLabel={counterLabel ?? (isHd ? "QUẦY" : undefined)}
      counterName={counterName ?? (isHd ? DEFAULT_HD_COUNTER_NAME : "QUẦY 1")}
      statusText={statusText}
      {...rest}
    />
  );
}
