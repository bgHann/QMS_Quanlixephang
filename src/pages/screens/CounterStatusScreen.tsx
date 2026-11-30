import type { ReactNode } from "react";
import wardLogo from "../../assets/images/phuthanh-logo.jpg";
import styles from "./CounterStatusScreen.module.css";

export type CounterStatusVariant = "landscape" | "portrait" | "single";
export type CounterBannerTone = "muted" | "orange";

export interface CounterStatusScreenProps {
  /**
   * Exact fixed screen variant:
   * - "landscape": 800x500 full counter screen
   * - "portrait": 500x800 full counter screen
   * - "single": 800x500 single-display ("1 SỐ") screen
   */
  variant?: CounterStatusVariant;
  bannerTone?: CounterBannerTone;
  singleLineStatus?: boolean;
  unitParent?: string;
  unitName?: string;
  counterName?: string;
  statusText?: string;
  ariaLabelText?: string;
  bannerText?: string;
  footerText?: string;
  logoUrl?: string;
  children?: ReactNode;
}

const DEFAULT_UNIT_PARENT = "ỦY BAN NHÂN DÂN THÀNH PHỐ HỒ CHÍ MINH";
const DEFAULT_UNIT_NAME = "PHƯỜNG TÂY THẠNH";
const DEFAULT_COUNTER_NAME = "QUẦY 1";
const DEFAULT_BANNER_TEXT = "Câu biểu ngữ ở đây";
const DEFAULT_FOOTER = "Powered by Alta Software";

export default function CounterStatusScreen({
  variant = "landscape",
  bannerTone = "muted",
  singleLineStatus = false,
  unitParent = DEFAULT_UNIT_PARENT,
  unitName = DEFAULT_UNIT_NAME,
  counterName = DEFAULT_COUNTER_NAME,
  statusText = "",
  ariaLabelText,
  bannerText = DEFAULT_BANNER_TEXT,
  footerText = DEFAULT_FOOTER,
  logoUrl = wardLogo,
  children,
}: CounterStatusScreenProps) {
  const isSingle = variant === "single";
  const variantClass =
    variant === "portrait"
      ? styles.portrait
      : isSingle
        ? styles.single
        : styles.landscape;

  const toneClass =
    bannerTone === "orange" ? styles.bannerOrange : styles.bannerMuted;

  const sizeLabel = variant === "portrait" ? "500x800" : "800x500";
  const labelSubject = ariaLabelText ?? statusText;
  const ariaLabel = isSingle
    ? `1 SỐ - ${labelSubject} (${sizeLabel})`
    : `${counterName} - ${labelSubject} (${sizeLabel})`;

  return (
    <section
      className={`${styles.screen} ${variantClass} ${singleLineStatus ? styles.singleLine : ""}`}
      data-variant={variant}
      data-tone={bannerTone}
      aria-label={ariaLabel}
    >
      {!isSingle && (
        <header className={styles.headerBar}>
          <div className={styles.brandGroup}>
            <img src={logoUrl} alt="Logo đơn vị" className={styles.unitLogo} />
            <div className={styles.unitInfo}>
              <div className={styles.unitParent}>{unitParent}</div>
              <div className={styles.unitName}>{unitName}</div>
            </div>
          </div>
        </header>
      )}

      <div className={styles.mainCard}>
        {!isSingle && (
          <div className={`${styles.counterBanner} ${toneClass}`}>
            {counterName}
          </div>
        )}

        <div className={styles.statusBody}>
          <img
            src={logoUrl}
            alt=""
            className={styles.watermark}
            aria-hidden="true"
          />
          {children ?? <h1 className={styles.statusText}>{statusText}</h1>}
        </div>
      </div>

      {!isSingle && (
        <footer className={styles.footer}>
          <div className={styles.bannerText}>{bannerText}</div>
          <div className={styles.poweredBadge}>{footerText}</div>
        </footer>
      )}
    </section>
  );
}
