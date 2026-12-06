import { useEffect, useState } from "react";
import { LineChartPoint, TimeFilterMode } from "../../types/dashbroad";
import { getIssuedTicket } from "../../api/services/dashbroadService";

export default function useIssuedTickets() {
  const [issuedTickets, setIssuedTickets] = useState<LineChartPoint[]>([]);
  const [timeFilter, setTimeFilter] = useState<TimeFilterMode>("Gio");
  const [fromDate, setFromDate] = useState("2026-11-10");
  const [toDate, setToDate] = useState("2026-11-15");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  useEffect(() => {
    let ignore = false;

    const fetchIssuedTickets = async () => {
      setLoading(true);
      setError("");

      try {
        const data = await getIssuedTicket(timeFilter, fromDate, toDate);

        // chỉ cập nhật dữ liệu khi request còn hợp lệ
        if (!ignore) {
          setIssuedTickets(data);
        }
      } catch (error) {
        if (!ignore) {
          setError("Lỗi khi lấy dữ liệu");
          console.error(error);
        }
      } finally {
        if (!ignore) {
          setLoading(false);
        }
      }
    };

    fetchIssuedTickets();

    // bỏ qua kết quả của request cũ khi bộ lọc thay đổi
    return () => {
      ignore = true;
    };
  }, [timeFilter, fromDate, toDate]);
  return {
    loading,
    issuedTickets,
    setFromDate,
    setToDate,
    error,
    timeFilter,
    fromDate,
    setTimeFilter,
    toDate,
  };
}
