import CounterStatusScreen, {
  type CounterStatusVariant,
} from "../CounterStatusScreen";

export type CounterPausedVariant = CounterStatusVariant;

export interface CounterPausedScreenProps {
  variant?: CounterPausedVariant;
  unitParent?: string;
  unitName?: string;
  counterName?: string;
  statusText?: string;
  bannerText?: string;
  footerText?: string;
  logoUrl?: string;
}

export default function CounterPausedScreen({
  statusText = "TẠM ĐÓNG",
  ...rest
}: CounterPausedScreenProps) {
  return (
    <CounterStatusScreen
      bannerTone="orange"
      singleLineStatus
      statusText={statusText}
      {...rest}
    />
  );
}
