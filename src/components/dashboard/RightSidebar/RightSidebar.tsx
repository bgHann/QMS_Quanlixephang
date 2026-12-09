import React from "react";
import styles from "./RightSidebar.module.css";
import MiniCard from "./MiniCard";
import { Monitor, MessageSquare, Layers } from "lucide-react";
import ServicePieChart from "./ServicePieChart";
import RatingBars from "./RatingBars";

import type {
  ServicesSummaryReponse,
  ServiceRatio,
  RatingItem,
} from "../../../types/dashbroad";

// props nhận từ dashboardPage
interface RightSidebarProps {
  summary: ServicesSummaryReponse | null;
  loading: boolean;
  error: string;
  ratingData: RatingItem[];
  servicePieData: ServiceRatio[];
  servicePieLoading: boolean;
  servicePieError: string;
  statisticsLoading: boolean;
  statisticsError: string;
}

const RightSidebar: React.FC<RightSidebarProps> = ({
  summary,
  loading,
  error,
  ratingData,
  servicePieData,
  servicePieLoading,
  servicePieError,
  statisticsLoading,
  statisticsError,
}) => {
  // chuyển dữ liệu API thành dữ liệu MiniCard
  const miniCardData = summary
    ? [
        {
          id: 1,
          title: "Thiết bị",
          total: summary.totalDevices,
          icon: Monitor,
          themeColor: "#FF7506",
          statuses: [
            {
              label: "Đang hoạt động",
              count: summary.statusDeviceActive,
              color: "#FF7506",
            },
            {
              label: "Ngưng hoạt động",
              count: summary.statusDeviceInactive,
              color: "#E73F3F",
            },
          ],
        },
        {
          id: 2,
          title: "Dịch vụ",
          total: summary.totalServices,
          icon: MessageSquare,
          themeColor: "#4277FF",
          statuses: [
            {
              label: "Đang hoạt động",
              count: summary.statusServiceActive,
              color: "#4277FF",
            },
            {
              label: "Ngưng hoạt động",
              count: summary.statusServiceInactive,
              color: "#E73F3F",
            },
          ],
        },
        {
          id: 3,
          title: "Cấp số",
          total: summary.totalTickets,
          icon: Layers,
          themeColor: "#35C75A",
          statuses: [
            {
              label: "Đã cấp",
              count: summary.statusTicketIssued,
              color: "#35C75A",
            },
            {
              label: "Đã sử dụng",
              count: summary.statusTicketUsed,
              color: "#E73F3F",
            },
            {
              label: "Bỏ qua",
              count: summary.statusTicketSkipped,
              color: "#7E7D88",
            },
          ],
        },
      ]
    : [];

  return (
    <aside className={styles.container}>
      {/* danh sách MiniCard */}
      <div className={styles.cardList}>
        {loading && <p>Đang tải dữ liệu...</p>}

        {error && <p role="alert">{error}</p>}

        {!loading &&
          !error &&
          miniCardData.map((item) => (
            <MiniCard
              key={item.id}
              total={item.total}
              title={item.title}
              icon={item.icon}
              themeColor={item.themeColor}
              statuses={item.statuses}
            />
          ))}
      </div>
      {servicePieLoading ? (
        <p>Đang tải biểu đồ...</p>
      ) : servicePieError ? (
        <p role="alert">{servicePieError}</p>
      ) : (
        <ServicePieChart data={servicePieData} />
      )}
      {statisticsLoading ? (
        <p>Đang tải biểu đồ đánh giá...</p>
      ) : statisticsError ? (
        <p role="alert">{statisticsError}</p>
      ) : (
        <RatingBars data={ratingData} />
      )}
    </aside>
  );
};

export default RightSidebar;
