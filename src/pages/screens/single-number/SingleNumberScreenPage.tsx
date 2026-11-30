import ScreenStage from "../ScreenStage";
import SingleNumberScreen, {
  type SingleNumberVariant,
} from "./SingleNumberScreen";

const SINGLE_NUMBER_VARIANTS: readonly SingleNumberVariant[] = [
  "portrait",
  "landscape",
  "single",
];

interface SingleNumberScreenPageProps {
  /** Pass "landscape", "portrait", or "single" to show one screen; omit to show all three. */
  variant?: SingleNumberVariant;
}

export default function SingleNumberScreenPage({
  variant,
}: SingleNumberScreenPageProps) {
  return (
    <ScreenStage
      variant={variant}
      variants={SINGLE_NUMBER_VARIANTS}
      renderScreen={(v) => <SingleNumberScreen variant={v} />}
    />
  );
}
