import qmsLogo from "../../../assets/images/Group.png";
import maintenanceBg from "../../../assets/images/maintenance-bg.jpg";
import styles from "./MaintenanceScreen.module.css";

export type MaintenanceScreenVariant =
  | "800x500"
  | "500x800"
  | "1920x1080"
  | "1080x1920";

export interface MaintenanceScreenProps {
  /** Exact fixed screen dimension: "800x500", "500x800", "1920x1080", or "1080x1920". */
  variant?: MaintenanceScreenVariant;
  title?: string;
  description?: string[];
  footerText?: string;
  logoUrl?: string;
  backgroundUrl?: string;
}

const DEFAULT_TITLE = "Màn hình đang được bảo trì";
const DEFAULT_DESCRIPTION = [
  "Hệ thống tạm thời ngừng hoạt động để nâng cấp.",
  "Vui lòng quay lại sau, xin cảm ơn sự thông cảm.",
];
const DEFAULT_FOOTER = "Powered by Alta Software";

const VARIANT_CLASSES: Record<MaintenanceScreenVariant, string> = {
  "800x500": styles.size800x500,
  "500x800": styles.size500x800,
  "1920x1080": styles.size1920x1080,
  "1080x1920": styles.size1080x1920,
};

function WrenchIcon() {
  return (
    <svg
      className={styles.wrenchIcon}
      viewBox="0 0 24 24"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
    >
      <path
        fill="#FF7605"
        d="M12 6.75a5.25 5.25 0 0 1 6.775-5.025.75.75 0 0 1 .313 1.248l-3.32 3.319c.063.475.276.934.641 1.299.365.365.824.578 1.3.64l3.318-3.319a.75.75 0 0 1 1.248.313 5.25 5.25 0 0 1-5.472 6.756c-1.018-.086-1.87.1-2.309.634L7.344 21.3A3.298 3.298 0 1 1 2.7 16.657l8.684-7.151c.533-.44.72-1.291.634-2.309A5.342 5.342 0 0 1 12 6.75Z"
      />
    </svg>
  );
}

export default function MaintenanceScreen({
  variant = "800x500",
  title = DEFAULT_TITLE,
  description = DEFAULT_DESCRIPTION,
  footerText = DEFAULT_FOOTER,
  logoUrl = qmsLogo,
  backgroundUrl = maintenanceBg,
}: MaintenanceScreenProps) {
  return (
    <section
      className={`${styles.screen} ${VARIANT_CLASSES[variant]}`}
      data-variant={variant}
      aria-label={`${title} (${variant})`}
    >
      <div
        className={styles.backdropBlur}
        style={{ backgroundImage: `url("${backgroundUrl}")` }}
        aria-hidden="true"
      />

      <img
        src={backgroundUrl}
        alt=""
        className={styles.bgImage}
        aria-hidden="true"
      />

      <div className={styles.card}>
        <div className={styles.cardBody}>
          <img src={logoUrl} alt="QMS Logo" className={styles.logo} />

          <WrenchIcon />

          <h1 className={styles.title}>{title}</h1>

          <p className={styles.description}>
            {description.map((line, index) => (
              <span key={index} className={styles.descriptionLine}>
                {line}
              </span>
            ))}
          </p>
        </div>

        <footer className={styles.footer}>{footerText}</footer>
      </div>
    </section>
  );
}
