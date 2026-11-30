import ScreenStage from "../ScreenStage";
import CounterPausedScreen, {
  type CounterPausedVariant,
} from "./CounterPausedScreen";

const COUNTER_PAUSED_VARIANTS: readonly CounterPausedVariant[] = [
  "portrait",
  "landscape",
  "single",
];

interface CounterPausedScreenPageProps {
  variant?: CounterPausedVariant;
}

export default function CounterPausedScreenPage({
  variant,
}: CounterPausedScreenPageProps) {
  return (
    <ScreenStage
      variant={variant}
      variants={COUNTER_PAUSED_VARIANTS}
      renderScreen={(v) => <CounterPausedScreen variant={v} />}
    />
  );
}
