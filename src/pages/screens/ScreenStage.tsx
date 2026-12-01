import type { ReactNode } from "react";
import { useSearchParams } from "react-router-dom";
import styles from "./ScreenStage.module.css";

export type ScreenSizeVariant = "800x500" | "500x800";

interface ScreenStageProps<T extends string = ScreenSizeVariant> {
  variant?: T;
  variants?: readonly T[];
  /** Remove outer stage padding when displaying an exact full-resolution screen (e.g. 1920x1080). */
  flush?: boolean;
  renderScreen: (variant: T) => ReactNode;
}

const DEFAULT_VARIANTS = ["500x800", "800x500"] as const;

/** Shared dark canvas stage to preview fixed-size display screens. */
export default function ScreenStage<T extends string = ScreenSizeVariant>({
  variant,
  variants = DEFAULT_VARIANTS as unknown as readonly T[],
  flush = false,
  renderScreen,
}: ScreenStageProps<T>) {
  const [searchParams] = useSearchParams();
  const queryLayout = searchParams.get("layout");
  const parsedQuery =
    queryLayout && variants.includes(queryLayout as T)
      ? (queryLayout as T)
      : undefined;

  const activeVariant = variant ?? parsedQuery;
  const visibleVariants = activeVariant ? [activeVariant] : variants;

  return (
    <main className={`${styles.stage} ${flush ? styles.flush : ""}`}>
      {visibleVariants.map((item) => (
        <div key={item} className={styles.frame}>
          {renderScreen(item)}
        </div>
      ))}
    </main>
  );
}
