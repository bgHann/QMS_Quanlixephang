
import React, { useState } from "react";
import {
  Modal,
  Form,
  InputNumber,
  Button,
  message,
} from "antd";

import { ticketService } from "../../api/services/ticketService";

interface Props {
  open: boolean;
  onClose: () => void;
  onSuccess: () => void;
}

interface FormValues {
  startNumber: number;
  endNumber: number;
}

const ResetRangeModal: React.FC<Props> = ({
  open,
  onClose,
  onSuccess,
}) => {
  const [form] = Form.useForm<FormValues>();
  const [loading, setLoading] = useState(false);

  const handleSubmit = async () => {
    let values: FormValues;

    // Kiểm tra dữ liệu form
    try {
      values = await form.validateFields();
    } catch {
      return;
    }

    if (values.startNumber > values.endNumber) {
      message.error("Số bắt đầu phải nhỏ hơn hoặc bằng số kết thúc.");
      return;
    }

    setLoading(true);

    try {
      const settings = await ticketService.getTicketRulesSettingsApi();

      if (settings.rules.length === 0) {
        throw new Error("Không tìm thấy quy tắc cấp số trên hệ thống.");
      }

      await ticketService.updateTicketRulesApi({
        prefixMode: settings.prefixMode,
        customPrefix: settings.customPrefix,
        useServiceCode: settings.useServiceCode,
        rangeMode: settings.rangeMode,
        rules: settings.rules.map((rule) => ({
          serviceId: rule.serviceId,
          prefix: rule.prefix,
          startNumber: values.startNumber,
          endNumber: values.endNumber,
        })),
      });

      message.success(
        "Đã lưu dải số. Bộ đếm hiện tại chưa được đặt lại vì backend chưa có API reset.",
      );

      form.resetFields();
      onSuccess();
      onClose();
    } catch (error) {
      console.error("Lỗi thiết lập dải số:", error);

      message.error(
        error instanceof Error
          ? error.message
          : "Không thể thiết lập dải số. Vui lòng thử lại.",
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <Modal
      title="Thiết lập dải số"
      open={open}
      onCancel={onClose}
      footer={null}
      centered
      width={420}
      destroyOnClose
    >
      <Form
        form={form}
        layout="vertical"
        initialValues={{
          startNumber: 1,
          endNumber: 9999,
        }}
      >
        <Form.Item
          name="startNumber"
          label="Số bắt đầu"
          rules={[
            {
              required: true,
              message: "Vui lòng nhập số bắt đầu",
            },
            {
              type: "number",
              min: 1,
              message: "Số bắt đầu phải lớn hơn 0",
            },
          ]}
        >
          <InputNumber
            min={1}
            precision={0}
            style={{ width: "100%" }}
            placeholder="Nhập số bắt đầu"
          />
        </Form.Item>

        <Form.Item
          name="endNumber"
          label="Số kết thúc"
          rules={[
            {
              required: true,
              message: "Vui lòng nhập số kết thúc",
            },
            {
              type: "number",
              min: 1,
              message: "Số kết thúc phải lớn hơn 0",
            },
          ]}
        >
          <InputNumber
            min={1}
            precision={0}
            style={{ width: "100%" }}
            placeholder="Nhập số kết thúc"
          />
        </Form.Item>

        <div
          style={{
            display: "flex",
            justifyContent: "flex-end",
            gap: 8,
          }}
        >
          <Button onClick={onClose} disabled={loading}>
            Hủy
          </Button>

          <Button
            type="primary"
            loading={loading}
            onClick={handleSubmit}
            style={{
              background: "#ff7900",
              borderColor: "#ff7900",
            }}
          >
            Lưu thiết lập
          </Button>
        </div>
      </Form>
    </Modal>
  );
};

export default ResetRangeModal;
