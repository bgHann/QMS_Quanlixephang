
import React, { useEffect, useState } from "react";

import {
  Modal,
  Form,
  Select,
  Button,
  message,
} from "antd";

import { serviceService } from "../../api/services/serviceService";
import type { ApiService } from "../../api/services/serviceService";

import { ticketService } from "../../api/services/ticketService";
import type { ApiDevice } from "../../api/services/ticketService";

interface Props {
  open: boolean;
  onClose: () => void;
  onSuccess: () => void;
}

interface IssueTicketValues {
  serviceId: number;
  kioskDeviceId: string;
}

const IssueTicketModal: React.FC<Props> = ({
  open,
  onClose,
  onSuccess,
}) => {
  const [form] = Form.useForm<IssueTicketValues>();

  const [services, setServices] = useState<ApiService[]>([]);
  const [kiosks, setKiosks] = useState<ApiDevice[]>([]);
  const [loadingServices, setLoadingServices] = useState(false);
  const [loadingKiosks, setLoadingKiosks] = useState(false);
  const [loading, setLoading] = useState(false);

  // Lấy danh sách dịch vụ và kiosk đang kết nối từ backend khi mở modal
  useEffect(() => {
    if (!open) return;

    const fetchOptions = async () => {
      try {
        setLoadingServices(true);
        setLoadingKiosks(true);

        const [serviceResult, kioskResult] = await Promise.all([
          serviceService.getActiveApiServices(),
          ticketService.getKiosksApi(),
        ]);

        setServices(serviceResult);
        setKiosks(kioskResult);
      } catch (error) {
        message.error(
          error instanceof Error
            ? error.message
            : "Không thể tải danh sách dịch vụ và kiosk.",
        );
      } finally {
        setLoadingServices(false);
        setLoadingKiosks(false);
      }
    };

    fetchOptions();
  }, [open]);

  // Đóng modal
  const handleClose = () => {
    form.resetFields();
    onClose();
  };

  // Cấp số
  const handleSubmit = async (values: IssueTicketValues) => {
    try {
      setLoading(true);

      await ticketService.issueTicketApi(
        values.serviceId,
        values.kioskDeviceId,
      );

      const selectedService = services.find(
        (service) => service.id === values.serviceId,
      );

      message.success(
        `Cấp số thành công${selectedService ? `: ${selectedService.serviceName}` : ""}!`,
      );

      form.resetFields();

      onSuccess();
      onClose();
    } catch (error) {
      message.error(
        error instanceof Error
          ? error.message
          : "Không thể cấp số.",
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <Modal
      title="Cấp số mới"
      open={open}
      onCancel={handleClose}
      footer={null}
      centered
      width={440}
      destroyOnClose
    >
      <Form
        form={form}
        layout="vertical"
        onFinish={handleSubmit}
      >
        <Form.Item
          name="serviceId"
          label="Tên dịch vụ"
          rules={[
            {
              required: true,
              message: "Vui lòng chọn dịch vụ",
            },
          ]}
        >
          <Select
            placeholder="Chọn dịch vụ"
            loading={loadingServices}
            disabled={loadingServices || loading}
            showSearch
            optionFilterProp="label"
            options={services.map((service) => ({
              label: service.serviceName,
              value: service.id,
            }))}
            notFoundContent={
              loadingServices
                ? "Đang tải dịch vụ..."
                : "Không có dịch vụ đang hoạt động"
            }
          />
        </Form.Item>

        <Form.Item
          name="kioskDeviceId"
          label="Thiết bị kiosk"
          rules={[
            {
              required: true,
              message: "Vui lòng chọn thiết bị kiosk",
            },
          ]}
        >
          <Select
            placeholder="Chọn thiết bị kiosk"
            loading={loadingKiosks}
            disabled={loadingKiosks || loading}
            showSearch
            optionFilterProp="label"
            options={kiosks.map((kiosk) => ({
              label: `${kiosk.deviceName} (${kiosk.deviceCode})`,
              value: kiosk.deviceCode,
            }))}
            notFoundContent={
              loadingKiosks
                ? "Đang tải kiosk..."
                : "Không có kiosk đang kết nối"
            }
          />
        </Form.Item>

        <div
          style={{
            display: "flex",
            justifyContent: "flex-end",
            gap: 8,
          }}
        >
          <Button
            onClick={handleClose}
            disabled={loading}
          >
            Hủy
          </Button>

          <Button
            type="primary"
            htmlType="submit"
            loading={loading}
            disabled={
              loadingServices ||
              loadingKiosks ||
              services.length === 0 ||
              kiosks.length === 0
            }
            style={{
              background: "#ff7900",
              borderColor: "#ff7900",
            }}
          >
            Cấp số
          </Button>
        </div>
      </Form>
    </Modal>
  );
};

export default IssueTicketModal;
