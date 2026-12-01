import ScreenStage from "../ScreenStage";
import CounterClosedScreen, {
  type CounterClosedVariant,
} from "./CounterClosedScreen";

const STANDARD_VARIANTS: readonly CounterClosedVariant[] = [
  "500x800",
  "800x500",
  "single",
];

const HD_VARIANTS: readonly CounterClosedVariant[] = [
  "1080x1920",
  "1920x1080",
];

interface CounterClosedScreenPageProps {
  variant?: CounterClosedVariant;
  group?: "standard" | "hd";
}

export default function CounterClosedScreenPage({
  variant,
  group = "standard",
}: CounterClosedScreenPageProps) {
  const variants = group === "hd" ? HD_VARIANTS : STANDARD_VARIANTS;
  const isHdSingle = variant === "1920x1080" || variant === "1080x1920";

  return (
    <ScreenStage
      variant={variant}
      variants={variants}
      flush={isHdSingle}
      renderScreen={(v) => <CounterClosedScreen variant={v} />}
    />
  );
}
