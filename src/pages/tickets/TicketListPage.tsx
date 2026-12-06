
import React, { useEffect, useState } from "react";
import { ClipboardList } from "lucide-react";
import {
  Button,
  DatePicker,
  Input,
  Select,
  Tooltip,
  message,
} from "antd";

import {
  SearchOutlined,
  CalendarOutlined,
  PlusOutlined,
  FileTextOutlined,
} from "@ant-design/icons";

import type { Dayjs } from "dayjs";

import type { Ticket, TicketFilter } from "../../types/ticket";
import { ticketService } from "../../api/services/ticketService";
import type { TicketDashboardStatus } from "../../api/services/ticketService";

import IssueTicketModal from "../../components/tickets/IssueTicketModal";
import TicketDetailModal from "../../components/tickets/TicketDetailModal";
import ResetRangeModal from "../../components/tickets/ResetRangeModal";
import TicketListModal from "../../components/tickets/TicketListModal";

import styles from "./TicketListPage.module.css";

import StartCart from "../../components/dashboard/topCard/StartCart/StartCart";

const { RangePicker } = DatePicker;

const defaultStatistics: TicketDashboardStatus = {
  totalIssued: 0,
  totalWaiting: 0,
  totalUsed: 0,
  totalSkipped: 0,
};

const TicketListPage: React.FC = () => {
  const [filters, setFilters] = useState<TicketFilter>({});

  const [issueOpen, setIssueOpen] = useState(false);
  const [resetOpen, setResetOpen] = useState(false);

  const [selectedTicket, setSelectedTicket] =
    useState<Ticket | null>(null);

  const [detailOpen, setDetailOpen] = useState(false);
  const [refreshKey, setRefreshKey] = useState(0);

  const [statistics, setStatistics] =
    useState<TicketDashboardStatus>(defaultStatistics);

  // ==================== API DASHBOARD ====================

  useEffect(() => {
    let isMounted = true;

    const loadDashboard = async () => {
      try {
        const result = await ticketService.getDashboardStatus();

        if (isMounted) {
          setStatistics(result);
        }

        console.log("Dashboard ticket status:", result);
      } catch (error) {
        console.error("Lỗi API thống kê:", error);

        if (isMounted) {
          message.error("Không thể tải thống kê cấp số");
        }
      }
    };

    loadDashboard();

    return () => {
      isMounted = false;
    };
  }, [refreshKey]);

  // ==================== REFRESH ====================

  const refresh = () => {
    setRefreshKey((prev) => prev + 1);
  };

  // ==================== FILTERS ====================

  // Tìm kiếm theo số thứ tự, tên dịch vụ hoặc nhân viên
  const handleSearch = (keyword: string) => {
    setFilters((prev) => ({
      ...prev,
      keyword: keyword.trimStart(),
    }));
  };

  // Lọc theo trạng thái API
  const handleStatusChange = (status?: string) => {
    setFilters((prev) => ({
      ...prev,
      status: status
        ? (status as TicketFilter["status"])
        : undefined,
    }));
  };

  // Lọc theo khoảng thời gian
  const handleDateChange = (
    dates: [Dayjs | null, Dayjs | null] | null,
  ) => {
    setFilters((prev) => ({
      ...prev,
      startDate: dates?.[0]
        ? dates[0].format("YYYY-MM-DD")
        : undefined,
      endDate: dates?.[1]
        ? dates[1].format("YYYY-MM-DD")
        : undefined,
    }));
  };

  // ==================== RENDER ====================

  return (
    <div className={styles.page}>
      {/* Tabs */}
      <div className={styles.tabs}>
        <button className={styles.activeTab}>
          Danh sách cấp số
        </button>

        <button
          className={styles.tab}
          onClick={() => {
            window.location.href = "/tickets/rules";
          }}
        >
          Cài đặt quy tắc
        </button>
      </div>

      {/* Dashboard Statistics */}
      <div className={styles.statistics}>
        <StartCart
          title="Số thứ tự đã cấp"
          iconRight={ClipboardList}
          value={statistics.totalIssued}
          percent={10}
          colorVariant="blue"
        />

        <StartCart
          title="Số thứ tự đang chờ"
          iconRight={ClipboardList}
          value={statistics.totalWaiting}
          percent={-10}
          colorVariant="orange"
        />

        <StartCart
          title="Số thứ tự đã sử dụng"
          iconRight={ClipboardList}
          value={statistics.totalUsed}
          percent={10}
          colorVariant="green"
        />

        <StartCart
          title="Số thứ tự bỏ qua"
          iconRight={ClipboardList}
          value={statistics.totalSkipped}
          percent={10}
          colorVariant="purple"
        />
      </div>

      {/* Filters */}
      <div className={styles.filters}>
        {/* Tìm kiếm */}
        <div className={styles.filterItem}>
          <div className={styles.filterTitle}>
            Tìm kiếm
          </div>

          <Input
            placeholder="Tìm kiếm"
            prefix={<SearchOutlined />}
            allowClear
            value={filters.keyword || ""}
            onChange={(event) =>
              handleSearch(event.target.value)
            }
          />
        </div>

        {/* Trạng thái */}
        <div className={styles.filterItem}>
          <div className={styles.filterTitle}>
            Trạng thái
          </div>

          <Select
            placeholder="Trạng thái"
            allowClear
            value={filters.status || undefined}
            onChange={handleStatusChange}
            options={[
              {
                label: "Đang chờ",
                value: "Waiting",
              },
              {
                label: "Đang sử dụng",
                value: "Processing",
              },
              {
                label: "Vắng mặt",
                value: "Absent",
              },
              {
                label: "Đã sử dụng",
                value: "Completed",
              },
              {
                label: "Đã sử dụng",
                value: "Used",
              },
            ]}
          />
        </div>

        {/* Thời gian */}
        <div className={styles.filterDate}>
          <div className={styles.filterTitle}>
            Chọn thời gian
          </div>

          <RangePicker
            format="DD/MM/YYYY"
            placeholder={["Từ ngày", "Đến ngày"]}
            suffixIcon={<CalendarOutlined />}
            allowClear
            onChange={(dates) =>
              handleDateChange(
                dates as [Dayjs | null, Dayjs | null] | null,
              )
            }
          />
        </div>
      </div>

      {/* Table danh sách cấp số */}
      <TicketListModal
        filters={filters}
        refreshKey={refreshKey}
      />

      {/* Floating actions */}
      <div className={styles.actionButtons}>
        <Tooltip title="Thiết lập dải số">
          <Button
            icon={<FileTextOutlined />}
            onClick={() => setResetOpen(true)}
          />
        </Tooltip>

        <Tooltip title="Cấp số mới">
          <Button
            icon={<PlusOutlined />}
            onClick={() => setIssueOpen(true)}
          />
        </Tooltip>
      </div>

      {/* Modals */}
      <IssueTicketModal
        open={issueOpen}
        onClose={() => setIssueOpen(false)}
        onSuccess={refresh}
      />

      <TicketDetailModal
        open={detailOpen}
        ticket={selectedTicket}
        onClose={() => setDetailOpen(false)}
      />

      <ResetRangeModal
        open={resetOpen}
        onClose={() => setResetOpen(false)}
        onSuccess={refresh}
      />
    </div>
  );
};

export default TicketListPage;
