import React, { useEffect, useState } from "react";
import { ServicesSummaryReponse } from "../../types/dashbroad";
import { getServiceSummary } from "../../api/services/dashbroadService";

export default function useServiceSummary() {
  const [summary, setSummary] = useState<ServicesSummaryReponse | null>(null);
  const [summaryLoading, setSummaryLoading] = useState(true);
  const [summaryError, setSummaryError] = useState("");
  useEffect(() => {
    let ignore = false;
    const fetchSummary = async () => {
      setSummaryLoading(true);
      setSummaryError("");
      try {
        const data = await getServiceSummary();
        if (!ignore) {
          setSummary(data);
        }
      } catch (error) {
        if (!ignore) {
          setSummaryError("Lỗi khi lấy dữ liệu");
          console.error(error);
        }
      } finally {
        if (!ignore) {
          setSummaryLoading(false);
        }
      }
    };
    fetchSummary();

    return () => {
      ignore = true;
    };
  }, []);
  return {
    summary,
    summaryError,
    summaryLoading,
  };
}
