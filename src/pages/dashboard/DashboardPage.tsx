import styles from "./DashboardPage.module.css";

import StartOverView from "../../components/dashboard/topCard/StartOverView/StartOverView";
import RightSidebar from "../../components/dashboard/RightSidebar/RightSidebar";
import LineChartSection from "../../components/dashboard/second/LineChartSection";
import BarChartSection from "../../components/dashboard/second/BarChartSection";
import TicketListModal from "../../components/tickets/TicketListModal";

import type { ServiceRatio } from "../../types/dashbroad";
import type { Ticket, TicketFilter } from "../../types/ticket";

import useServiceStatistics from "../../hooks/dashboard/useServiceStatistics";
import useServiceSummary from "../../hooks/dashboard/useServiceSummary";
import useTicketStatus from "../../hooks/dashboard/useTicketStatus";
import useIssuedTickets from "../../hooks/dashboard/useIssuedTickets";

import { useState } from "react";
import useServiceTickets from "../../hooks/dashboard/useServiceTickets";

export default function DashboardPage() {
  // bảng thống kê số lượng
  const {
    loading,
    issuedTickets,
    setFromDate,
    setToDate,
    error,
    timeFilter,
    fromDate,
    setTimeFilter,
    toDate,
  } = useIssuedTickets();
  // stt cấp theo dịch vụ
  const {
    serviceTickets,
    loadingService,
    errorService,
    timeService,
    setTimeService,
  } = useServiceTickets();
  const servicePieData: ServiceRatio[] = serviceTickets
    .filter((item) => Number.isFinite(item.count) && item.count > 0)
    .map((item) => ({
      title: item.serviceName,
      value: item.count,
      color: item.color,
    }));
  // topcard
  const { tickets, ticketError, ticketLoading, percent } = useTicketStatus();
  //=========================sidebar
  //serviceSummary (sideBarRight mini card)

  const { summary, summaryLoading, summaryError } = useServiceSummary();
  //Thông kê dịch vụ tỷ lệ được sử dụng vf lượng đánh giá trung bìnnh

  const { ratingData, statisticsLoading, statisticsError } =
    useServiceStatistics();

  // dữ liệu bảng danh sách phiếu
  const [filters, setFilters] = useState<TicketFilter>({});
  const [selectedTicket, setSelectedTicket] = useState<Ticket | null>(null);
  const [refreshKey, setRefreshKey] = useState(0);

  return (
    <div className={styles.container}>
      {/* cột trái */}
      <div className={styles.leftCol}>
        <StartOverView
          tickets={tickets}
          loading={ticketLoading}
          error={ticketError}
          percent={percent}
        />

        {/* bọc main */}
        <div className={styles.main}>
          {/* hàng ngang chứa 2 biểu đồ */}
          <div className={styles.chartsRow}>
            <div className={styles.lineCol}>
              <LineChartSection
                data={issuedTickets}
                isLoading={loading}
                timeFilter={timeFilter}
                onFilterChange={setTimeFilter}
                fromDate={fromDate}
                toDate={toDate}
                onFromDateChange={setFromDate}
                onToDateChange={setToDate}
              />
            </div>
            {/* stt cáp theo dịch vụ */}
            <div className={styles.barCol}>
              <BarChartSection
                data={serviceTickets}
                isLoading={loadingService}
                timeFilter={timeService}
                onFilterChange={setTimeService}
              />
            </div>
          </div>
        </div>

        {/* bảng danh sách phiếu */}
        <div className={styles.table}>
          <TicketListModal
            filters={filters}
            refreshKey={refreshKey}
            pageSize={5}
          />
        </div>
      </div>

      {/* cột phải */}
      <div className={styles.rightCol}>
        <RightSidebar
          summary={summary}
          loading={summaryLoading}
          error={summaryError}
          ratingData={ratingData}
          servicePieData={servicePieData}
          servicePieLoading={loadingService}
          servicePieError={errorService}
          statisticsLoading={statisticsLoading}
          statisticsError={statisticsError}
        />
      </div>
    </div>
  );
}
