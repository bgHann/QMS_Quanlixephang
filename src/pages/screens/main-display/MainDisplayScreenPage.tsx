import type { HdScreenVariant } from "../MainDisplayBoard";
import ScreenStage from "../ScreenStage";
import MainDisplayScreen from "./MainDisplayScreen";

const HD_VARIANTS: readonly HdScreenVariant[] = ["1080x1920", "1920x1080"];

interface MainDisplayScreenPageProps {
  variant?: HdScreenVariant;
}

export default function MainDisplayScreenPage({
  variant,
}: MainDisplayScreenPageProps) {
  return (
    <ScreenStage
      variant={variant}
      variants={HD_VARIANTS}
      flush={Boolean(variant)}
      renderScreen={(v) => <MainDisplayScreen variant={v} />}
    />
  );
}
