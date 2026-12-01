import ScreenStage from "../ScreenStage";
import CounterPausedScreen, {
  type CounterPausedVariant,
} from "./CounterPausedScreen";

const STANDARD_VARIANTS: readonly CounterPausedVariant[] = [
  "500x800",
  "800x500",
  "single",
];

const HD_VARIANTS: readonly CounterPausedVariant[] = [
  "1080x1920",
  "1920x1080",
];

interface CounterPausedScreenPageProps {
  variant?: CounterPausedVariant;
  group?: "standard" | "hd";
}

export default function CounterPausedScreenPage({
  variant,
  group = "standard",
}: CounterPausedScreenPageProps) {
  const variants = group === "hd" ? HD_VARIANTS : STANDARD_VARIANTS;
  const isHdSingle = variant === "1920x1080" || variant === "1080x1920";

  return (
    <ScreenStage
      variant={variant}
      variants={variants}
      flush={isHdSingle}
      renderScreen={(v) => <CounterPausedScreen variant={v} />}
    />
  );
}
