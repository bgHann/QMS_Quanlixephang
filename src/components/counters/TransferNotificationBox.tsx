import { useEffect, useState } from "react";
import { Button, Empty, message } from "antd";
import { UserOutlined } from "@ant-design/icons";
import styles from "./TransferNotificationBox.module.css";

export interface TransferNotificationItem {
  id: string;
  fromCounterName: string;
  serviceName: string;
  remainingSeconds?: number;
}

interface Props {
  items: TransferNotificationItem[];
  variant?: "header" | "footer";
  onAccept?: (ids: string[]) => Promise<void> | void;
  onReject?: (ids: string[]) => Promise<void> | void;
}

const DEFAULT_SECONDS = 120;

export default function TransferNotificationBox({
  items: initialItems,
  variant = "header",
  onAccept,
  onReject,
}: Props) {
  const [list, setList] = useState<TransferNotificationItem[]>(() =>
    initialItems.map((item) => ({
      ...item,
      remainingSeconds: item.remainingSeconds ?? DEFAULT_SECONDS,
    })),
  );
  const [submitting, setSubmitting] = useState(false);

  // đồng bộ khi danh sách từ bên ngoài thay đổi
  useEffect(() => {
    setList(
      initialItems.map((item) => ({
        ...item,
        remainingSeconds: item.remainingSeconds ?? DEFAULT_SECONDS,
      })),
    );
  }, [initialItems]);

  // đếm ngược 120 giây -> hết giờ tự động đồng ý
  useEffect(() => {
    if (list.length === 0) return;

    const timer = setInterval(() => {
      setList((prev) => {
        const expiredIds: string[] = [];
        const next: TransferNotificationItem[] = [];

        for (const item of prev) {
          const sec = (item.remainingSeconds ?? DEFAULT_SECONDS) - 1;
          if (sec <= 0) {
            expiredIds.push(item.id);
          } else {
            next.push({ ...item, remainingSeconds: sec });
          }
        }

        if (expiredIds.length > 0) {
          void onAccept?.(expiredIds);
        }

        return next;
      });
    }, 1000);

    return () => clearInterval(timer);
  }, [list.length, onAccept]);

  const handleAction = async (ids: string[], type: "accept" | "reject") => {
    if (ids.length === 0 || submitting) return;
    setSubmitting(true);
    try {
      if (type === "accept") {
        await onAccept?.(ids);
        message.success("Đã đồng ý nhận chuyển quầy");
      } else {
        await onReject?.(ids);
        message.success("Đã từ chối chuyển quầy");
      }
      setList((prev) => prev.filter((item) => !ids.includes(item.id)));
    } catch {
      message.error("Xử lý thất bại, vui lòng thử lại");
    } finally {
      setSubmitting(false);
    }
  };

  const allIds = list.map((item) => item.id);

  if (list.length === 0) {
    return (
      <div className={styles.box}>
        <Empty
          image={Empty.PRESENTED_IMAGE_SIMPLE}
          description="Không có thông báo chuyển quầy"
        />
      </div>
    );
  }

  return (
    <div className={styles.box}>
      {variant === "header" && (
        <div className={styles.header}>
          <span className={styles.headerTitle}>
            TB chuyển quầy ({list.length})
          </span>
          <div className={styles.headerActions}>
            <button
              type="button"
              className={styles.softRejectBtn}
              disabled={submitting}
              onClick={() => handleAction(allIds, "reject")}
            >
              Từ chối tất cả
            </button>
            <button
              type="button"
              className={styles.softAcceptBtn}
              disabled={submitting}
              onClick={() => handleAction(allIds, "accept")}
            >
              Đồng ý tất cả
            </button>
          </div>
        </div>
      )}

      <div className={styles.list}>
        {list.map((item) => (
          <div key={item.id} className={styles.card}>
            <div className={styles.avatar}>
              <UserOutlined />
            </div>

            <div className={styles.content}>
              <div className={styles.cardTitle}>Nhận chuyển quầy</div>
              <div className={styles.cardDesc}>
                Chuyển từ <strong>{item.fromCounterName}</strong>, dịch vụ{" "}
                <strong>{item.serviceName}</strong>
              </div>

              <div className={styles.cardBottom}>
                <span className={styles.countdown}>
                  {item.remainingSeconds ?? DEFAULT_SECONDS} giây sẽ tự động
                  đồng ý
                </span>
                <div className={styles.cardActions}>
                  <button
                    type="button"
                    className={styles.rejectText}
                    disabled={submitting}
                    onClick={() => handleAction([item.id], "reject")}
                  >
                    Từ chối
                  </button>
                  <button
                    type="button"
                    className={styles.acceptText}
                    disabled={submitting}
                    onClick={() => handleAction([item.id], "accept")}
                  >
                    Đồng ý
                  </button>
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>

      {variant === "footer" && (
        <div className={styles.footer}>
          <Button
            className={styles.pillRejectBtn}
            disabled={submitting}
            onClick={() => handleAction(allIds, "reject")}
          >
            Từ chối tất cả ({list.length})
          </Button>
          <Button
            type="primary"
            className={styles.pillAcceptBtn}
            disabled={submitting}
            onClick={() => handleAction(allIds, "accept")}
          >
            Đồng ý tất cả ({list.length})
          </Button>
        </div>
      )}
    </div>
  );
}
