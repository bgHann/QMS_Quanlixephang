import ScreenStage, { type ScreenVariant } from "../ScreenStage";
import MaintenanceScreen from "./MaintenanceScreen";

interface MaintenanceScreenPageProps {
  /** Pass "landscape" or "portrait" to show one screen; omit to show both. */
  variant?: ScreenVariant;
}

export default function MaintenanceScreenPage({
  variant,
}: MaintenanceScreenPageProps) {
  return (
    <ScreenStage
      variant={variant}
      renderScreen={(v) => <MaintenanceScreen variant={v} />}
    />
  );
}
