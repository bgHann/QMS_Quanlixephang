import axios from "axios";
import {
  LineChartPoint,
  ServiceBarPoint,
  ServicesSummaryReponse,
  ServiceStatisticsData,
  ServiceStatisticsResponse,
  TicketStatusResponse,
  TicketTrendReponse,
} from "../../types/dashbroad";

export type ApiTimeFilter = "Gio" | "Ngay" | "Tuan" | "Thang";

// bảng thống kê số lượng stt cấp
async function getIssuedTicket(
  filter: string,
  fromDate: string,
  toDate: string,
): Promise<LineChartPoint[]> {
  const res = await axios.get<LineChartPoint[]>(
    "/api/Dashboard/tickets/issued",
    {
      params: { filter, fromDate, toDate },
    },
  );

  return res.data;
}

// stt cấp theo dịch vụ
async function getByService(filter: string): Promise<ServiceBarPoint[]> {
  const res = await axios.get<ServiceBarPoint[]>(
    "/api/Dashboard/tickets/by-service",
    {
      params: { filter },
    },
  );

  return res.data;
}

// top card số lượng
async function getTicketStatus(): Promise<TicketStatusResponse> {
  const res = await axios.get<TicketStatusResponse>(
    "/api/Dashboard/tickets/status",
  );

  return res.data;
}

// phần trăm thay đổi
async function getPercent(): Promise<TicketTrendReponse> {
  const res = await axios.get<TicketTrendReponse>(
    "/api/Dashboard/tickets/trend",
  );

  return res.data;
}

// mini card
async function getServiceSummary(): Promise<ServicesSummaryReponse> {
  const res = await axios.get<ServicesSummaryReponse>(
    "/api/Dashboard/counters-services/summary",
  );

  return res.data;
}

async function getServiceStatistics(): Promise<ServiceStatisticsData> {
  const res = await axios.get<ServiceStatisticsResponse>(
    "/api/Dashboard/services/statistics",
  );

  const result = res.data;

  if (!result.success || !result.data) {
    throw new Error("Dữ liệu thống kê không hợp lệ");
  }

  return result.data;
}

export {
  getIssuedTicket,
  getTicketStatus,
  getServiceSummary,
  getPercent,
  getByService,
  getServiceStatistics,
};
