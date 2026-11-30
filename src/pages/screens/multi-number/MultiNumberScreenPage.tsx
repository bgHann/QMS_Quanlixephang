import ScreenStage, { type ScreenVariant } from "../ScreenStage";
import MultiNumberScreen from "./MultiNumberScreen";

interface MultiNumberScreenPageProps {
  /** Pass "landscape" or "portrait" to show one screen; omit to show both. */
  variant?: ScreenVariant;
}

export default function MultiNumberScreenPage({
  variant,
}: MultiNumberScreenPageProps) {
  return (
    <ScreenStage
      variant={variant}
      renderScreen={(v) => <MultiNumberScreen variant={v} />}
    />
  );
}
