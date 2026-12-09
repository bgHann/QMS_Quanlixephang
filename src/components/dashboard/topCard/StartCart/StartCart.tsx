
import styles from "./StartCart.module.css";
import { type LucideIcon, ArrowUp, ArrowDown } from "lucide-react";

export type ColorVariant = "blue" | "orange" | "green" | "purple" | "red";

interface StartCartProps {
  title: string;
  iconRight: LucideIcon;
  value: number;
  percent?: number;
  colorVariant?: ColorVariant;
}

const StartCart = ({
  title,
  iconRight: IconRight,
  value,
  percent,
  colorVariant = "blue",
}: StartCartProps) => {
  const isDown = percent !== undefined && percent < 0;
  const BadgeIcon = isDown ? ArrowDown : ArrowUp;

  return (
    <div className={`${styles.container} ${styles[colorVariant]}`}>
      <div className={styles.header}>
        <p>{title}</p>
        <IconRight className={styles.icon} />
      </div>

      <p className={styles.value}>{value.toLocaleString("vi-VN")}</p>

      {percent !== undefined && (
        <div className={`${styles.badge} ${isDown ? styles.badgeDown : ""}`}>
          <BadgeIcon className={styles.badgeIcon} />
          <span>
            {percent > 0 ? "+" : ""}
            {percent}% so với kì trước
          </span>
        </div>
      )}
    </div>
  );
};

export default StartCart;
