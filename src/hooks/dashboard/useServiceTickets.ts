import React, { useEffect, useState } from "react";
import { getByService } from "../../api/services/dashbroadService";
import { ServiceBarPoint, TimeFilterMode } from "../../types/dashbroad";

export default function useServiceTickets() {
  const [serviceTickets, setServiceTickets] = useState<ServiceBarPoint[]>([]);
  const [timeService, setTimeService] = useState<TimeFilterMode>("Gio");
  const [loadingService, setLoadingService] = useState(true);
  const [errorService, setErrorService] = useState("");

  useEffect(() => {
    let ignore = false;

    const fetchServiceTicket = async () => {
      setLoadingService(true);
      setErrorService("");

      try {
        const data = await getByService(timeService);

        if (!ignore) {
          setServiceTickets(data);
        }
      } catch (error) {
        if (!ignore) {
          setErrorService("Lỗi khi lấy dữ liệu");
          console.error(error);
        }
      } finally {
        if (!ignore) {
          setLoadingService(false);
        }
      }
    };

    fetchServiceTicket();

    return () => {
      ignore = true;
    };
  }, [timeService]);
  return {
    serviceTickets,
    loadingService,
    errorService,
    timeService,
    setTimeService,
  };
}
