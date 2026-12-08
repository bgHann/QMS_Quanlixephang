
import React, { useEffect, useState } from "react";
import { Button, Select, Table, Tag, message } from "antd";
import type { ColumnsType } from "antd/es/table";

import type { TicketFilter } from "../../types/ticket";
import { ticketService } from "../../api/services/ticketService";
import type { ApiTicket } from "../../api/services/ticketService";

import styles from "./TicketList.module.css";

interface TicketListModalProps {
  filters: TicketFilter;
  refreshKey: number;
  pageSize?: number;
}

interface StatusInfo {
  label: string;
  color: string;
}

// ==================== NORMALIZE STATUS ====================

const normalizeStatus = (status: string | null | undefined): string => {
  return String(status ?? "")
    .trim()
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/đ/g, "d")
    .replace(/[^a-z0-9]/g, "");
};

// ==================== STATUS ====================

const getStatusInfo = (
  status: string | null | undefined,
): StatusInfo => {
  const normalizedStatus = normalizeStatus(status);

  // Đang chờ
  if (
    normalizedStatus === "waiting" ||
    normalizedStatus === "dangcho" ||
    normalizedStatus === "pending" ||
    normalizedStatus.includes("waiting")
  ) {
    return {
      label: "Đang chờ",
      color: "orange",
    };
  }

  // Đang sử dụng
  if (
    normalizedStatus === "processing" ||
    normalizedStatus === "dangsu dung" ||
    normalizedStatus === "dangsudung" ||
    normalizedStatus === "inuse" ||
    normalizedStatus === "inprogress" ||
    normalizedStatus.includes("processing")
  ) {
    return {
      label: "Đang sử dụng",
      color: "blue",
    };
  }

  // Đã sử dụng
  if (
    normalizedStatus === "completed" ||
    normalizedStatus === "used" ||
    normalizedStatus === "dasudung" ||
    normalizedStatus.includes("completed")
  ) {
    return {
      label: "Đã sử dụng",
      color: "green",
    };
  }

  // Vắng mặt
  if (
    normalizedStatus === "absent" ||
    normalizedStatus === "vangmat"
  ) {
    return {
      label: "Vắng mặt",
      color: "red",
    };
  }

  // Bỏ qua
  if (
    normalizedStatus === "skipped" ||
    normalizedStatus === "boqua"
  ) {
    return {
      label: "Bỏ qua",
      color: "red",
    };
  }

  return {
    label: status?.trim() || "Không xác định",
    color: "default",
  };
};

// ==================== FORMAT DATE ====================

const formatDateTime = (dateString: string): string => {
  if (!dateString) return "-";

  const date = new Date(dateString);

  if (Number.isNaN(date.getTime())) {
    return dateString;
  }

  return date.toLocaleString("vi-VN", {
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
  });
};

// ==================== COMPONENT ====================

const TicketListModal: React.FC<TicketListModalProps> = ({
  filters,
  refreshKey,
  pageSize: initialPageSize = 10,
}) => {
  const [tickets, setTickets] = useState<ApiTicket[]>([]);
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(initialPageSize);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(false);

  // ==================== PAGE SIZE ====================

  useEffect(() => {
    setPageSize(initialPageSize);
    setPage(1);
  }, [initialPageSize]);

  // ==================== RESET PAGE WHEN FILTER CHANGES ====================

  useEffect(() => {
    setPage(1);
  }, [
    filters.keyword,
    filters.serviceName,
    filters.status,
    filters.startDate,
    filters.endDate,
    refreshKey,
  ]);

  // ==================== LOAD API ====================

  useEffect(() => {
    let isMounted = true;

    const loadTickets = async () => {
      try {
        setLoading(true);

        const result = await ticketService.getFilteredTickets(
          filters,
          page,
          pageSize,
        );

        if (!isMounted) return;

        setTickets(result.items || []);
        setTotal(result.total || 0);
      } catch (error) {
        console.error("Lỗi lấy danh sách cấp số:", error);

        if (isMounted) {
          setTickets([]);
          setTotal(0);
          message.error("Không thể tải danh sách cấp số");
        }
      } finally {
        if (isMounted) {
          setLoading(false);
        }
      }
    };

    loadTickets();

    return () => {
      isMounted = false;
    };
  }, [
    page,
    pageSize,
    filters.keyword,
    filters.serviceName,
    filters.status,
    filters.startDate,
    filters.endDate,
    refreshKey,
  ]);

  // ==================== TABLE COLUMNS ====================

  const columns: ColumnsType<ApiTicket> = [
    {
      title: "Số thứ tự",
      dataIndex: "ticketNumber",
      key: "ticketNumber",
      width: 120,
    },
    {
      title: "Tên dịch vụ",
      dataIndex: "serviceName",
      key: "serviceName",
      width: 220,
    },
    {
      title: "Thời gian cấp",
      dataIndex: "issuedTime",
      key: "issuedTime",
      width: 200,
      render: (issuedTime: string) => formatDateTime(issuedTime),
    },
    {
      title: "Trạng thái",
      dataIndex: "status",
      key: "status",
      width: 160,
      render: (status: string) => {
        const statusInfo = getStatusInfo(status);

        return (
          <Tag color={statusInfo.color}>
            {statusInfo.label}
          </Tag>
        );
      },
    },
  ];

  // ==================== PAGINATION ====================

  const totalPages = Math.max(
    1,
    Math.ceil(total / pageSize),
  );

  // ==================== RENDER ====================

  return (
    <div className={styles.tableWrapper}>
      <div className={styles.tableContainer}>
        <Table<ApiTicket>
          columns={columns}
          dataSource={tickets}
          rowKey="id"
          loading={loading}
          size="small"
          pagination={false}
          scroll={{ x: 700 }}
          locale={{
            emptyText: "Không có dữ liệu cấp số",
          }}
        />
      </div>

      <div className={styles.tableFooter}>
        <div className={styles.pageSize}>
          <span>Đang hiển thị</span>

          <Select
            value={pageSize}
            options={[
              { label: "5", value: 5 },
              { label: "10", value: 10 },
              { label: "20", value: 20 },
              { label: "50", value: 50 },
            ]}
            onChange={(value) => {
              setPageSize(value);
              setPage(1);
            }}
            style={{ width: 60 }}
          />

          <span>kết quả</span>
        </div>

        <div className={styles.pagination}>
          <Button
            disabled={page <= 1 || loading}
            onClick={() => setPage((prev) => prev - 1)}
          >
            ‹ Trước
          </Button>

          <span>
            {page} / {totalPages}
          </span>

          <Button
            disabled={page >= totalPages || loading}
            onClick={() => setPage((prev) => prev + 1)}
          >
            Sau ›
          </Button>
        </div>
      </div>
    </div>
  );
};

export default TicketListModal;
