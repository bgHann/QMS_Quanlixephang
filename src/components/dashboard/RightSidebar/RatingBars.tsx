import React from "react";
import styles from "./RatingBars.module.css";
import type { RatingItem } from "../../../types/dashbroad";

interface RatingBarsProps {
  data: RatingItem[];
}

const MAX_CHART_VALUE = 150;

const RatingBars = ({ data }: RatingBarsProps) => {
  return (
    <div className={styles.container}>
      <h3 className={styles.title}>Lượng đánh giá trung bình</h3>

      {/* Khung vẽ biểu đồ */}
      <div className={styles.chartArea}>
        {/* Các mốc số trên đỉnh */}
        <div className={styles.axisHeader}>
          <span style={{ left: `${(200 / MAX_CHART_VALUE) * 100}%` }}>200</span>

          <span style={{ left: `${(450 / MAX_CHART_VALUE) * 100}%` }}>450</span>

          <span style={{ right: "0" }}>{MAX_CHART_VALUE}</span>
        </div>

        {/* Khung lưới và các thanh ngang */}
        <div className={styles.barsWrapper}>
          <div
            className={styles.gridLine}
            style={{ left: `${(200 / MAX_CHART_VALUE) * 100}%` }}
          />

          <div
            className={styles.gridLine}
            style={{ left: `${(450 / MAX_CHART_VALUE) * 100}%` }}
          />

          <div className={styles.gridLine} style={{ right: "0" }} />

          {/* Danh sách các thanh */}
          <div className={styles.barList}>
            {data.map((item) => {
              const widthPercentage = (item.value / MAX_CHART_VALUE) * 100;

              return (
                <div key={item.id} className={styles.barTrack}>
                  <div
                    className={styles.barFill}
                    style={{
                      width: `${Math.min(widthPercentage, 100)}%`,
                      backgroundColor: item.color,
                    }}
                  />
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Chú thích màu */}
      <div className={styles.legend}>
        {data.map((item) => (
          <div key={item.id} className={styles.legendItem}>
            <span
              className={styles.legendSquare}
              style={{ backgroundColor: item.color }}
            />

            <span className={styles.legendLabel}>{item.name}</span>
          </div>
        ))}
      </div>
    </div>
  );
};

export default RatingBars;
