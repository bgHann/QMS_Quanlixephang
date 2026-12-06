//sidebarright top minicard
export interface Status {
  label: string;
  count: number;
  color?: string;
}
export interface SumaryResponse {
  total: number;
  statuses: Status[];
}
//top card
export interface TopCardResponse {
  total: number;
  percentage?: number;
}
// kiểu trả về từ api=======================================================
export interface TicketStatusResponse {
  totalIssued: number;
  totalWaiting: number;
  totalUsed: number;
  totalSkipped: number;
}
export interface ServicesSummaryReponse {
  totalDevices: number;
  totalServices: number;
  totalTickets: number;
  statusDeviceActive: number;
  statusDeviceInactive: number;
  statusServiceActive: number;
  statusServiceInactive: number;
  statusTicketIssued: number;
  statusTicketUsed: number;
  statusTicketSkipped: number;
}
export interface TicketTrendReponse {
  percentIssued: number;
  percentWaiting: number;
  percentUsed: number;
  percentSkipped: number;
}
export interface BySericeResponse {
  serviceName: string;
  count: number;
}
// ==========================================================================
// tỷ lệ dịch vụ
export interface ServiceRatio {
  title: string;
  value: number;
  color?: string;
}
// lượng đánh giá tb
export interface RatingItem {
  id: string;
  name: string;
  value: number;
  color?: string;
}

//Bảng thống kê số luộng STT cấp
export interface LineChartPoint {
  time: string; //tục hoàn figma sket xs pss
  value: number; //số lương cấp số (trục tung)
  [key: string]: any; //cho phép thêm các thuộc tính khác nếu cần
}
//thời gian

// kiểu cho từng cột dịch vụ (stt cấp theo dịch vụ)
export interface ServiceBarPoint {
  serviceName: string; // tên khoa: tim mạch, mũi họng...
  count: number; // số lượng stt cấp: 304, 1160...
  color?: string; // màu riêng nếu backend có trả về (tùy chọn)
  [key: string]: any; // để recharts không bị bắt bẻ type
}
export type TimeFilterMode = "Gio" | "Ngay" | "Tuan" | "Thang";

// một dịch vụ trong mảng ratingBars của Backendcon
export interface RatingBarApi {
  serviceId: number;
  serviceName: string;
  averageRating: number;
}

// một dịch vụ trong mảng serviceRatios của Backend
export interface ServiceRatioApi {
  serviceId: number;
  serviceName: string;
  totalUsed: number;
}

// dữ liệu thống kê trả về bên trong data
export interface ServiceStatisticsData {
  ratingBars: RatingBarApi[];
  serviceRatios: ServiceRatioApi[];
}

// toàn bộ response từ API
export interface ServiceStatisticsResponse {
  success: boolean;
  data: ServiceStatisticsData;
}
