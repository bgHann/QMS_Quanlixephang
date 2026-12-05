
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

interface Props {
  open: boolean;
  onClose: () => void;
  onSuccess: () => void;
}

interface IssueTicketValues {
  serviceId: number;
}

const IssueTicketModal: React.FC<Props> = ({
  open,
  onClose,
  onSuccess,
}) => {
  const [form] = Form.useForm<IssueTicketValues>();

  const [services, setServices] = useState<ApiService[]>([]);
  const [loadingServices, setLoadingServices] = useState(false);
  const [loading, setLoading] = useState(false);

  // Lấy danh sách dịch vụ từ backend khi mở modal
  useEffect(() => {
    if (!open) return;

    const fetchServices = async () => {
      try {
        setLoadingServices(true);

        const result = await serviceService.getActiveApiServices();

        setServices(result);
      } catch (error) {
        message.error(
          error instanceof Error
            ? error.message
            : "Không thể tải danh sách dịch vụ.",
        );
      } finally {
        setLoadingServices(false);
      }
    };

    fetchServices();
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

      await ticketService.issueTicketApi(values.serviceId);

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
            disabled={loadingServices || services.length === 0}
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
