import type { HdScreenVariant } from "../MainDisplayBoard";
import ScreenStage from "../ScreenStage";
import RoomDisplayScreen from "./RoomDisplayScreen";

const HD_VARIANTS: readonly HdScreenVariant[] = ["1080x1920", "1920x1080"];

interface RoomDisplayScreenPageProps {
  variant?: HdScreenVariant;
}

export default function RoomDisplayScreenPage({
  variant,
}: RoomDisplayScreenPageProps) {
  return (
    <ScreenStage
      variant={variant}
      variants={HD_VARIANTS}
      flush={Boolean(variant)}
      renderScreen={(v) => <RoomDisplayScreen variant={v} />}
    />
  );
}
