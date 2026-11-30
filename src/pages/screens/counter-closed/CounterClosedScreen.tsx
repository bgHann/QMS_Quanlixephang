import CounterStatusScreen, {
  type CounterStatusVariant,
} from "../CounterStatusScreen";

export type CounterClosedVariant = CounterStatusVariant;

export interface CounterClosedScreenProps {
  variant?: CounterClosedVariant;
  unitParent?: string;
  unitName?: string;
  counterName?: string;
  statusText?: string;
  bannerText?: string;
  footerText?: string;
  logoUrl?: string;
}

export default function CounterClosedScreen({
  statusText = "QUẦY ĐÃ ĐÓNG",
  ...rest
}: CounterClosedScreenProps) {
  return (
    <CounterStatusScreen
      bannerTone="muted"
      statusText={statusText}
      {...rest}
    />
  );
}
