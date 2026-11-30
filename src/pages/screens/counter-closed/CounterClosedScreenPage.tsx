import ScreenStage from "../ScreenStage";
import CounterClosedScreen, {
  type CounterClosedVariant,
} from "./CounterClosedScreen";

const COUNTER_CLOSED_VARIANTS: readonly CounterClosedVariant[] = [
  "portrait",
  "landscape",
  "single",
];

interface CounterClosedScreenPageProps {
  variant?: CounterClosedVariant;
}

export default function CounterClosedScreenPage({
  variant,
}: CounterClosedScreenPageProps) {
  return (
    <ScreenStage
      variant={variant}
      variants={COUNTER_CLOSED_VARIANTS}
      renderScreen={(v) => <CounterClosedScreen variant={v} />}
    />
  );
}
