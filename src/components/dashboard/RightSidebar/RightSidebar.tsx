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

// dữ liệu mock biểu đồ tròn
const servicePieData: ServiceRatio[] = [
  { title: "Khám tim mạch", value: 275, color: "#FF9640" },
  { title: "Khác", value: 90, color: "#F87171" },
  { title: "Khám răng", value: 173, color: "#22C55E" },
  { title: "Khám mũi họng", value: 187, color: "#3B82F6" },
  { title: "Khám tai", value: 200, color: "#22D3EE" },
];

// dữ liệu mock biểu đồ thanh
const ratingData: RatingItem[] = [
  { id: "cardio", name: "Tim mạch", value: 340, color: "#22D3EE" },
  { id: "ent", name: "Mũi họng", value: 500, color: "#FF9640" },
  { id: "ear", name: "Tai", value: 410, color: "#3B82F6" },
  { id: "dental", name: "Răng", value: 240, color: "#22C55E" },
];

// props nhận từ dashboardPage
interface RightSidebarProps {
  summary: ServicesSummaryReponse | null;
  loading: boolean;
  error: string;
  ratingData: RatingItem[];
  servicePieData: ServiceRatio[];
  statisticsLoading: boolean;
  statisticsError: string;
}

const RightSidebar: React.FC<RightSidebarProps> = ({
  summary,
  loading,
  error,
  ratingData,
  servicePieData,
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
      {statisticsLoading ? (
        <p>Đang tải biểu đồ...</p>
      ) : statisticsError ? (
        <p role="alert">{statisticsError}</p>
      ) : (
        <>
          <ServicePieChart data={servicePieData} />
          <RatingBars data={ratingData} />
        </>
      )}
      {/* Biểu đồ tròn */}
      {/* <ServicePieChart data={servicePieData} /> */}

      {/* Biểu đồ thanh */}
      {/* <RatingBars data={ratingData} /> */}
    </aside>
  );
};

export default RightSidebar;
