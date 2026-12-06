import { promises } from "dns";
import { isStringLiteral } from "typescript";
import {
  LineChartPoint,
  ServiceBarPoint,
  ServicesSummaryReponse,
  ServiceStatisticsData,
  ServiceStatisticsResponse,
  TicketStatusResponse,
  TicketTrendReponse,
} from "../../types/dashbroad";
import { TicketStatus } from "../../types/ticket";

export type ApiTimeFilter = "Gio" | "Ngay" | "Tuan" | "Thang";
// bảng thống kê số lương stt cấp
const authHeaders = (): HeadersInit => {
  const token = localStorage.getItem("accessToken");
  return token ? { Authorization: `Bearer ${token}` } : {};
};
async function getIssuedTicket(
  filter: string,
  fromDate: string,
  toDate: string,
): Promise<LineChartPoint[]> {
  const params = new URLSearchParams({
    filter,
    fromDate,
    toDate,
  });
  const res = await fetch(
    `http://localhost:5201/api/Dashboard/tickets/issued?${params.toString()}`,
  );

  if (!res.ok) {
    throw new Error("Không nhận được dữ liệu");
  }

  const data = await res.json();

  return data;
}
//stt cấp theo dịch vụ
async function getByService(filter: string): Promise<ServiceBarPoint[]> {
  const params = new URLSearchParams({ filter });
  const res = await fetch(
    `http://localhost:5201/api/Dashboard/tickets/by-service?${params.toString()}`,
  );

  if (!res.ok) {
    throw new Error("Không nhận stt cấp theo dich vụ");
  }

  const data = await res.json();

  return data;
}
//topcart số lượng
async function getTicketStatus(): Promise<TicketStatusResponse> {
  const res = await fetch("http://localhost:5201/api/Dashboard/tickets/status");

  if (!res.ok) {
    throw new Error("Không nhận được dữ liệu");
  }

  const data = await res.json();

  return data;
}
// phần trăm khác
async function getPercent(): Promise<TicketTrendReponse> {
  const res = await fetch("http://localhost:5201/api/Dashboard/tickets/trend");
  if (!res.ok) {
    throw new Error("Không nhận được dữ liệu phần trăm");
  }
  const data = await res.json();
  return data;
}
// minivcard
async function getServiceSummary(): Promise<ServicesSummaryReponse> {
  const res = await fetch(
    "http://localhost:5201/api/Dashboard/counters-services/summary",
  );
  if (!res.ok) {
    throw new Error("Không nhận được dữ liẹu");
  }
  const data = await res.json();
  return data;
}

async function getServiceStatistics(): Promise<ServiceStatisticsData> {
  const res = await fetch(
    "http://localhost:5201/api/Dashboard/services/statistics",
  );

  if (!res.ok) {
    throw new Error("Không nhận được dữ liệu thống kê dịch vụ");
  }

  const result: ServiceStatisticsResponse = await res.json();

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
