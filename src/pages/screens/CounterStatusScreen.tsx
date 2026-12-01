import type { ReactNode } from "react";
import wardLogo from "../../assets/images/phuthanh-logo.jpg";
import styles from "./CounterStatusScreen.module.css";

export type CounterStatusVariant =
  | "800x500"
  | "500x800"
  | "single"
  | "1920x1080"
  | "1080x1920";

export type CounterBannerTone = "muted" | "orange";

export interface CounterStatusScreenProps {
  /**
   * Exact fixed screen variant:
   * - "800x500": 800x500 full counter screen
   * - "500x800": 500x800 full counter screen
   * - "single": 800x500 single-display ("1 SỐ") screen
   * - "1920x1080": 1920x1080 Full HD horizontal screen
   * - "1080x1920": 1080x1920 Full HD vertical screen
   */
  variant?: CounterStatusVariant;
  bannerTone?: CounterBannerTone;
  singleLineStatus?: boolean;
  unitParent?: string;
  unitName?: string;
  counterLabel?: string;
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
export const DEFAULT_HD_COUNTER_NAME =
  "Quầy Dịch Vụ Khách Hàng – Hỗ Trợ Thông Tin, Thanh Toán, Bảo Trì Thiết Bị và Giải Đáp Thắc Mắc Ngay";
const DEFAULT_BANNER_TEXT = "Câu biểu ngữ ở đây";
const DEFAULT_FOOTER = "Powered by Alta Software";

const VARIANT_CLASSES: Record<CounterStatusVariant, string> = {
  "800x500": styles.size800x500,
  "500x800": styles.size500x800,
  single: styles.single,
  "1920x1080": styles.size1920x1080,
  "1080x1920": styles.size1080x1920,
};

export default function CounterStatusScreen({
  variant = "800x500",
  bannerTone = "muted",
  singleLineStatus = false,
  unitParent = DEFAULT_UNIT_PARENT,
  unitName = DEFAULT_UNIT_NAME,
  counterLabel,
  counterName = DEFAULT_COUNTER_NAME,
  statusText = "",
  ariaLabelText,
  bannerText = DEFAULT_BANNER_TEXT,
  footerText = DEFAULT_FOOTER,
  logoUrl = wardLogo,
  children,
}: CounterStatusScreenProps) {
  const isSingle = variant === "single";
  const toneClass =
    bannerTone === "orange" ? styles.bannerOrange : styles.bannerMuted;

  const sizeLabel = variant === "single" ? "800x500" : variant;
  const labelSubject = ariaLabelText ?? statusText;
  const ariaLabel = isSingle
    ? `1 SỐ - ${labelSubject} (${sizeLabel})`
    : `${counterName} - ${labelSubject} (${sizeLabel})`;

  return (
    <section
      className={`${styles.screen} ${VARIANT_CLASSES[variant]} ${singleLineStatus ? styles.singleLine : ""}`}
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
            {counterLabel && (
              <div className={styles.counterLabel}>{counterLabel}</div>
            )}
            <div className={styles.counterTitle}>{counterName}</div>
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
