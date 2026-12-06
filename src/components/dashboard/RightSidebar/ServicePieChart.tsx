import React from "react";
import type { ServiceRatio } from "../../../types/dashbroad";
import { Pie, PieChart, ResponsiveContainer, Cell } from "recharts";
import styles from "./ServicePieChart.module.css";

interface ServicePieChartProps {
  data: ServiceRatio[];
}

// hàm hiển thị tên dịch vụ bên trong biểu đồ
const renderInnerLabel = ({
  cx,
  cy,
  midAngle,
  innerRadius,
  outerRadius,
  title,
}: any) => {
  const RADIAN = Math.PI / 180;

  const radius = innerRadius + (outerRadius - innerRadius) * 0.6;
  const x = cx + radius * Math.cos(-midAngle * RADIAN);
  const y = cy + radius * Math.sin(-midAngle * RADIAN);

  const words = title.split(" ");

  return (
    <text
      x={x}
      y={y}
      fill="#FFFFFF"
      textAnchor="middle"
      dominantBaseline="central"
      fontSize={9}
      fontWeight={600}
    >
      {words.map((word: string, index: number) => (
        <tspan
          x={x}
          dy={index === 0 ? -(words.length - 1) * 5 : 10}
          key={index}
        >
          {word}
        </tspan>
      ))}
    </text>
  );
};

const ServicePieChart = ({ data }: ServicePieChartProps) => {
  return (
    <div className={styles.container}>
      <h3 className={styles.title}>Tỷ lệ dịch vụ được sử dụng</h3>

      <div className={styles.chartWrapper}>
        <ResponsiveContainer width="100%" height="100%">
          <PieChart>
            {/* lớp 1: Biểu đồ và tên dịch vụ */}
            <Pie
              data={data}
              cx="50%"
              cy="55%"
              outerRadius="65%"
              innerRadius={0}
              dataKey="value"
              labelLine={false}
              label={renderInnerLabel}
              startAngle={90}
              endAngle={-270}
            >
              {data.map((entry, index) => (
                <Cell
                  key={`cell-${index}`}
                  fill={entry.color}
                  stroke="#FFFFFF"
                  strokeWidth={1.5}
                />
              ))}
            </Pie>

            {/* lớp 2: Số lượng và đường chỉ dẫn */}
            <Pie
              data={data}
              cx="50%"
              cy="55%"
              outerRadius="65%"
              innerRadius={0}
              dataKey="value"
              stroke="none"
              fill="none"
              label={({ value }: any) => value}
              labelLine={{ stroke: "#999999", strokeWidth: 1 }}
              startAngle={90}
              endAngle={-270}
            />
          </PieChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
};

export default ServicePieChart;
