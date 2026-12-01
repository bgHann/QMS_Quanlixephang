import ScreenStage from "../ScreenStage";
import SingleNumberScreen, {
  type SingleNumberVariant,
} from "./SingleNumberScreen";

const STANDARD_VARIANTS: readonly SingleNumberVariant[] = [
  "500x800",
  "800x500",
  "single",
];

const HD_VARIANTS: readonly SingleNumberVariant[] = [
  "1080x1920",
  "1920x1080",
];

interface SingleNumberScreenPageProps {
  /** Pass a specific dimension to show one screen; omit to show standard or HD set. */
  variant?: SingleNumberVariant;
  group?: "standard" | "hd";
}

export default function SingleNumberScreenPage({
  variant,
  group = "standard",
}: SingleNumberScreenPageProps) {
  const variants = group === "hd" ? HD_VARIANTS : STANDARD_VARIANTS;
  const isHdSingle = variant === "1920x1080" || variant === "1080x1920";

  return (
    <ScreenStage
      variant={variant}
      variants={variants}
      flush={isHdSingle}
      renderScreen={(v) => <SingleNumberScreen variant={v} />}
    />
  );
}
