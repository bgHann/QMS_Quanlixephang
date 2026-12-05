import { useEffect, useMemo, useState } from "react";
import { serviceService } from "../../api/services/serviceService";
import styles from "./DeviceServiceSelector.module.css";
import { Menu } from "lucide-react";

export interface ServiceOption {
  id: string;
  name: string;
}

interface DeviceServiceSelectorProps {
  value?: string[];
  onChange?: (serviceIds: string[]) => void;
}

export default function DeviceServiceSelector({
  value = [],
  onChange,
}: DeviceServiceSelectorProps) {
  const [services, setServices] = useState<ServiceOption[]>([]);

  useEffect(() => {
    let active = true;

    const loadServices = async () => {
      try {
        const res = await serviceService.getList({ page: 1, pageSize: 1000 });
        if (!active) return;
        setServices(
          res.items.map((svc) => ({
            id: svc.serviceCode || svc.serviceId,
            name: svc.serviceName,
          })),
        );
      } catch {
        if (active) {
          setServices([]);
        }
      }
    };

    void loadServices();

    return () => {
      active = false;
    };
  }, []);

  // Backend Device/getAll returns service names while Create/Update expect serviceCode
  const normalizedValue = useMemo(() => {
    return value.map((entry) => {
      const matched = services.find(
        (s) =>
          s.id.toLowerCase() === entry.toLowerCase() ||
          s.name.toLowerCase() === entry.toLowerCase(),
      );
      return matched ? matched.id : entry;
    });
  }, [value, services]);

  return (
    <div className={styles.container}>
      <div className={styles.availableServices}>
        {services.map((service) => {
          const isSelected = normalizedValue.includes(service.id);

          return (
            <div
              key={service.id}
              className={`${styles.serviceItem} ${
                isSelected ? styles.serviceItemSelected : ""
              }`}
              role="button"
              tabIndex={0}
              aria-pressed={isSelected}
              draggable
              onClick={() => {
                if (!isSelected) {
                  onChange?.([...normalizedValue, service.id]);
                }
              }}
              onKeyDown={(event) => {
                if (event.key === "Enter" || event.key === " ") {
                  event.preventDefault();

                  if (!isSelected) {
                    onChange?.([...normalizedValue, service.id]);
                  }
                }
              }}
              onDragStart={(event) => {
                event.dataTransfer.setData("text/plain", service.id);
                event.dataTransfer.effectAllowed = "copy";
              }}
            >
              <Menu size={14} strokeWidth={1.5} />
              <span>{service.name}</span>
            </div>
          );
        })}
      </div>

      {/* KHU VỰC SẮP XẾP DỊCH VỤ */}
      <div
        className={styles.serviceGrid}
        onDragOver={(event) => {
          event.preventDefault();
          event.dataTransfer.dropEffect = "copy";
        }}
      >
        {Array.from({ length: 16 }, (_, index) => {
          const serviceId = normalizedValue[index];

          const service = services.find((item) => item.id === serviceId);

          return (
            <div
              key={index}
              className={`${styles.serviceSlot} ${
                service ? styles.serviceSlotFilled : ""
              }`}
              onDrop={(event) => {
                event.preventDefault();

                const droppedId = event.dataTransfer.getData("text/plain");

                const serviceExists = services.some(
                  (item) => item.id === droppedId,
                );

                if (!serviceExists || normalizedValue.includes(droppedId)) {
                  return;
                }

                onChange?.([...normalizedValue, droppedId]);
              }}
            >
              {service ? (
                <div className={styles.filledService}>
                  <Menu size={14} strokeWidth={1.5} />
                  <span className={styles.serviceName}>{service.name}</span>

                  <button
                    type="button"
                    className={styles.removeButton}
                    aria-label={`Xóa dịch vụ ${service.name}`}
                    onClick={() => {
                      onChange?.(
                        normalizedValue.filter((id) => id !== service.id),
                      );
                    }}
                  >
                    ×
                  </button>
                </div>
              ) : (
                <span className={styles.slotPlaceholder}>
                  <Menu size={14} strokeWidth={1.5} />
                  Kéo thả để sắp xếp
                </span>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
