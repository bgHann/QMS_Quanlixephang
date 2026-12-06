import { useEffect, useState } from "react";

import {
  getPercent,
  getTicketStatus,
} from "../../api/services/dashbroadService";
import type {
  TicketStatusResponse,
  TicketTrendReponse,
} from "../../types/dashbroad";

export default function useTicketStatus() {
  const [tickets, setTickets] = useState<TicketStatusResponse | null>(null);
  const [ticketLoading, setTicketLoading] = useState(true);
  const [ticketError, setTicketError] = useState("");
  const [percent, setPercent] = useState<TicketTrendReponse | null>(null);
  // gọi lại api khi bộ lọc hoặc khoảng ngày thay đổi

  useEffect(() => {
    let ignore = false;

    const fetchTicketStatus = async () => {
      setTicketLoading(true);
      setTicketError("");

      try {
        const data = await getTicketStatus();

        if (!ignore) {
          setTickets(data);
        }
      } catch (error) {
        if (!ignore) {
          setTicketError("Lỗi khi lấy dữ liệu");
          console.error(error);
        }
      } finally {
        if (!ignore) {
          setTicketLoading(false);
        }
      }
    };

    fetchTicketStatus();

    return () => {
      ignore = true;
    };
  }, []);

  useEffect(() => {
    let ignore = false;

    const fetchTicketTrend = async () => {
      try {
        const data = await getPercent();

        if (!ignore) {
          setPercent(data);
        }
      } catch (error) {
        console.error("Lỗi lấy phần trăm tăng giảm:", error);
      }
    };

    fetchTicketTrend();

    return () => {
      ignore = true;
    };
  }, []);

  return {
    tickets,
    ticketError,
    ticketLoading,
    percent,
  };
}
