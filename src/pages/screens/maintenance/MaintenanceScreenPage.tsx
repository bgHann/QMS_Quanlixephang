import ScreenStage from "../ScreenStage";
import MaintenanceScreen, {
  type MaintenanceScreenVariant,
} from "./MaintenanceScreen";

const STANDARD_VARIANTS: readonly MaintenanceScreenVariant[] = [
  "500x800",
  "800x500",
];

const HD_VARIANTS: readonly MaintenanceScreenVariant[] = [
  "1080x1920",
  "1920x1080",
];

interface MaintenanceScreenPageProps {
  /** Pass a specific dimension to render one screen; omit to show standard (500x800, 800x500) or HD (1080x1920, 1920x1080) pair. */
  variant?: MaintenanceScreenVariant;
  group?: "standard" | "hd";
}

export default function MaintenanceScreenPage({
  variant,
  group = "standard",
}: MaintenanceScreenPageProps) {
  const variants = group === "hd" ? HD_VARIANTS : STANDARD_VARIANTS;
  const isHdSingle = variant === "1920x1080" || variant === "1080x1920";

  return (
    <ScreenStage
      variant={variant}
      variants={variants}
      flush={isHdSingle}
      renderScreen={(v) => <MaintenanceScreen variant={v} />}
    />
  );
}
