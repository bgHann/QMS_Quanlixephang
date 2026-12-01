import ScreenStage from "../ScreenStage";
import MultiNumberScreen, {
  type MultiNumberVariant,
} from "./MultiNumberScreen";

const STANDARD_VARIANTS: readonly MultiNumberVariant[] = [
  "500x800",
  "800x500",
];

const HD_VARIANTS: readonly MultiNumberVariant[] = [
  "1080x1920",
  "1920x1080",
];

interface MultiNumberScreenPageProps {
  /** Pass a specific dimension to render one screen; omit to show standard (500x800, 800x500) or HD (1080x1920, 1920x1080) pair. */
  variant?: MultiNumberVariant;
  group?: "standard" | "hd";
}

export default function MultiNumberScreenPage({
  variant,
  group = "standard",
}: MultiNumberScreenPageProps) {
  const variants = group === "hd" ? HD_VARIANTS : STANDARD_VARIANTS;
  const isHdSingle = variant === "1920x1080" || variant === "1080x1920";

  return (
    <ScreenStage
      variant={variant}
      variants={variants}
      flush={isHdSingle}
      renderScreen={(v) => <MultiNumberScreen variant={v} />}
    />
  );
}
