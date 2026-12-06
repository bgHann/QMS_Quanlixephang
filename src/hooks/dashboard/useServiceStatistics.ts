import { useEffect, useState } from "react";
import { getServiceStatistics } from "../../api/services/dashbroadService";
import type { RatingItem, ServiceRatio } from "../../types/dashbroad";

const ratingColors = ["#22D3EE", "#FF9640", "#3B82F6", "#22C55E"];

const pieColors = ["#FF9640", "#F87171", "#22C55E", "#3B82F6", "#22D3EE"];

export default function useServiceStatistics() {
  const [ratingData, setRatingData] = useState<RatingItem[]>([]);
  const [servicePieData, setServicePieData] = useState<ServiceRatio[]>([]);

  const [statisticsLoading, setStatisticsLoading] = useState(true);
  const [statisticsError, setStatisticsError] = useState("");

  useEffect(() => {
    let ignore = false;

    const fetchStatistics = async () => {
      setStatisticsLoading(true);
      setStatisticsError("");

      try {
        const data = await getServiceStatistics();

        if (ignore) return;

        const ratings: RatingItem[] = data.ratingBars.map((item, index) => ({
          id: String(item.serviceId),
          name: item.serviceName,
          value: item.averageRating,
          color: ratingColors[index % ratingColors.length],
        }));

        const ratios: ServiceRatio[] = data.serviceRatios.map(
          (item, index) => ({
            title: item.serviceName,
            value: item.totalUsed,
            color: pieColors[index % pieColors.length],
          }),
        );

        setRatingData(ratings);
        setServicePieData(ratios);
      } catch (error) {
        if (!ignore) {
          setStatisticsError("Không thể tải thống kê dịch vụ");
          console.error(error);
        }
      } finally {
        if (!ignore) {
          setStatisticsLoading(false);
        }
      }
    };

    fetchStatistics();

    return () => {
      ignore = true;
    };
  }, []);

  return {
    ratingData,
    servicePieData,
    statisticsLoading,
    statisticsError,
  };
}
