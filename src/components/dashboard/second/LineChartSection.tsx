import React from "react";
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  CartesianGrid,
} from "recharts";
import { Calendar, ChevronDown } from "lucide-react";
import type { LineChartPoint, TimeFilterMode } from "../../../types/dashbroad";
import styles from "./LineChartSection.module.css";

// khai báo props nhận từ component cha
interface LineChartSectionProps {
  data: LineChartPoint[];
  isLoading: boolean;
  timeFilter: TimeFilterMode;
  onFilterChange: (filter: TimeFilterMode) => void;
  fromDate: string;
  toDate: string;
  onFromDateChange: (date: string) => void;
  onToDateChange: (date: string) => void;
}

export default function LineChartSection({
  data,
  isLoading,
  timeFilter,
  onFilterChange,
  fromDate,
  toDate,
  onFromDateChange,
  onToDateChange,
}: LineChartSectionProps) {
  // xử lí khi người dùng thay đổi bộ lọc
  const handleFilterChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const newMode = e.target.value as TimeFilterMode;
    onFilterChange(newMode);
  };
  // định dạng ngày hiển thị
  const formatDate = (date: string) => {
    if (!date) return "";

    const [year, month, day] = date.split("-");
    return `${day}/${month}/${year}`;
  };

  // vẽ chấm tròn trên đường biểu đồ
  const renderCustomDot = (props: any) => {
    const { cx, cy } = props;

    if (cx == null || cy == null) return null;

    return (
      <g>
        <circle
          cx={cx}
          cy={cy}
          r={3.5}
          fill="#ffffff"
          stroke="#5185f7"
          strokeWidth={1.5}
        />
      </g>
    );
  };

  return (
    <div className={styles.card}>
      {/* thanh tiêu đề và các nút lọc */}
      <div className={styles.header}>
        <h3 className={styles.title}>Bảng thống kê số lượng STT cấp</h3>

        <div className={styles.controls}>
          {/* ô chọn giờ ngày tuần tháng */}
          <div className={styles.selectWrapper}>
            <select
              value={timeFilter}
              onChange={handleFilterChange}
              className={styles.select}
            >
              <option value="Gio">Giờ</option>
              <option value="Ngay">Ngày</option>
              <option value="Tuan">Tuần</option>
              <option value="Thang">Tháng</option>
            </select>

            <ChevronDown className={styles.selectArrow} size={20} />
          </div>
          {/* khung chọn khoảng ngày */}
          <div className={styles.dateRange}>
            {/* ngày bắt đầu */}
            <label className={styles.dateBox}>
              <span className={styles.dateText}>{formatDate(fromDate)}</span>

              <Calendar className={styles.calendarIcon} size={20} />

              <input
                type="date"
                value={fromDate}
                max={toDate}
                onChange={(e) => onFromDateChange(e.target.value)}
                className={styles.dateInput}
                aria-label="ngày bắt đầu"
              />
            </label>

            <span className={styles.separator}>&gt;</span>

            {/* ngày kết thúc */}
            <label className={styles.dateBox}>
              <span className={styles.dateText}>{formatDate(toDate)}</span>

              <Calendar className={styles.calendarIcon} size={20} />

              <input
                type="date"
                value={toDate}
                min={fromDate}
                onChange={(e) => onToDateChange(e.target.value)}
                className={styles.dateInput}
                aria-label="ngày kết thúc"
              />
            </label>
          </div>
        </div>
      </div>

      {/* vùng vẽ biểu đồ */}
      <div className={styles.chartContainer}>
        {isLoading ? (
          <div className={styles.loadingText}>đang tải dữ liệu biểu đồ...</div>
        ) : data.length === 0 ? (
          <div className={styles.loadingText}>
            không có dữ liệu trong khoảng thời gian này
          </div>
        ) : (
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart
              data={data}
              margin={{
                top: 35,
                right: 10,
                left: -25,
                bottom: 0,
              }}
            >
              {/* màu chuyển tiếp từ xanh sang trong suốt */}
              <defs>
                <linearGradient id="blueGradient" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#5185f7" stopOpacity={0.35} />
                  <stop offset="100%" stopColor="#5185f7" stopOpacity={0} />
                </linearGradient>
              </defs>

              {/* đường kẻ ngang */}
              <CartesianGrid
                strokeDasharray="3 3"
                vertical={false}
                stroke="#f3f4f6"
              />

              {/* trục thời gian */}
              <XAxis
                dataKey="time"
                stroke="#9ca3af"
                fontSize={11}
                tickLine={false}
                axisLine={{ stroke: "#e5e7eb" }}
              />

              {/* trục số lượng */}
              <YAxis
                stroke="#9ca3af"
                fontSize={11}
                tickLine={false}
                axisLine={false}
                allowDecimals={false}
              />

              {/* hiển thị số lượng khi rê chuột */}
              <Tooltip
                content={({ active, payload }) => {
                  if (active && payload && payload.length) {
                    return (
                      <div className={styles.customTooltip}>
                        <p className={styles.tooltipValue}>
                          {payload[0].value?.toLocaleString()}
                        </p>
                      </div>
                    );
                  }

                  return null;
                }}
              />

              {/* đường cong và phần nền biểu đồ */}
              <Area
                type="monotone"
                dataKey="value"
                stroke="#8979FF"
                strokeWidth={1}
                fillOpacity={1}
                fill="url(#blueGradient)"
                dot={data.length <= 24 ? renderCustomDot : false}
                activeDot={{
                  r: 5,
                  fill: "#8979FF",
                  stroke: "#ffffff",
                  strokeWidth: 2,
                }}
              />
            </AreaChart>
          </ResponsiveContainer>
        )}
      </div>
    </div>
  );
}
