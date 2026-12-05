
import React, { useEffect, useState } from "react";
import {
  Button,
  Input,
  InputNumber,
  Radio,
  Switch,
  Tooltip,
  message,
  Spin,
} from "antd";
import {
  InfoCircleOutlined,
  ReloadOutlined,
} from "@ant-design/icons";
import { useNavigate } from "react-router-dom";

import styles from "./TicketRulesPage.module.css";

type PrefixMode = "none" | "prefix" | "suffix" | "custom";
type NumberRangeMode = "independent" | "system";

interface ApiService {
  id: number;
  serviceId?: string | null;
  serviceName?: string | null;
}

interface ApiNumberFormula {
  id: number;
  serviceId: number;
  numberType: string | null;
  firstName: string | null;
  lastName: string | null;
  startNumber: number;
  endNumber: number;
  isDailyLimitEnabled: boolean;
  dailyEndNumber: number | null;
  limitDay: string;
  sequenceMode: string | null;
  service?: {
    id?: number;
    serviceId?: string | null;
    serviceName?: string | null;
  } | null;
}

interface ServiceRule {
  id: number;
  serviceId: number;
  name: string;
  code: string;
  prefix: string;
  start: number;
  end: number;
  formula: ApiNumberFormula;
}

interface PreviewResponse {
  serviceId: number;
  previewNumber: string;
}

const API_BASE_URL =
  process.env.REACT_APP_API_URL || "http://localhost:5201";

// ==================== API HELPERS ====================

async function apiGet<T>(endpoint: string): Promise<T> {
  const response = await fetch(`${API_BASE_URL}${endpoint}`, {
    method: "GET",
    headers: {
      Accept: "application/json",
    },
  });

  const responseText = await response.text();

  if (!response.ok) {
    throw new Error(
      `API ${response.status}: ${responseText || response.statusText}`,
    );
  }

  return responseText ? (JSON.parse(responseText) as T) : (null as T);
}

async function apiSend<T>(
  endpoint: string,
  method: "POST" | "PUT",
  body?: unknown,
): Promise<T | null> {
  const response = await fetch(`${API_BASE_URL}${endpoint}`, {
    method,
    headers: {
      Accept: "application/json",
      ...(body !== undefined
        ? { "Content-Type": "application/json" }
        : {}),
    },
    ...(body !== undefined
      ? { body: JSON.stringify(body) }
      : {}),
  });

  const responseText = await response.text();

  if (!response.ok) {
    throw new Error(
      `API ${response.status}: ${responseText || response.statusText}`,
    );
  }

  if (!responseText) return null;

  try {
    return JSON.parse(responseText) as T;
  } catch {
    return null;
  }
}

// API có thể trả về mảng trực tiếp hoặc object chứa items/data
function extractArray<T>(response: unknown): T[] {
  if (Array.isArray(response)) {
    return response as T[];
  }

  if (response && typeof response === "object") {
    const data = response as Record<string, unknown>;

    if (Array.isArray(data.items)) {
      return data.items as T[];
    }

    if (Array.isArray(data.data)) {
      return data.data as T[];
    }

    if (Array.isArray(data.results)) {
      return data.results as T[];
    }
  }

  return [];
}

// ==================== PAGE ====================

const TicketRulesPage: React.FC = () => {
  const navigate = useNavigate();

  const [prefixMode, setPrefixMode] =
    useState<PrefixMode>("prefix");

  const [customPrefixEnabled, setCustomPrefixEnabled] =
    useState(false);

  const [customPrefix, setCustomPrefix] = useState("");

  const [rangeMode, setRangeMode] =
    useState<NumberRangeMode>("independent");

  const [rules, setRules] = useState<ServiceRule[]>([]);
  const [originalRules, setOriginalRules] = useState<ServiceRule[]>([]);

  const [previewRule, setPreviewRule] =
    useState<ServiceRule | null>(null);

  const [previewNumber, setPreviewNumber] = useState("");

  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [previewLoading, setPreviewLoading] = useState(false);

  const [currentPage, setCurrentPage] = useState(1);

  const pageSize = 7;

  // ==================== LOAD DATA ====================

  const loadRules = async () => {
    setLoading(true);

    try {
      const [formulaResponse, serviceResponse] = await Promise.all([
        apiGet<unknown>("/api/NumberFomular/All"),
        apiGet<unknown>(
          "/api/Services/getAllServices?page=1&pageSize=100",
        ),
      ]);

      const formulas = extractArray<ApiNumberFormula>(
        formulaResponse,
      );

      const services = extractArray<ApiService>(
        serviceResponse,
      );

      if (formulas.length === 0) {
        setRules([]);
        setOriginalRules([]);
        setPreviewRule(null);
        message.info("Chưa có quy tắc cấp số trên hệ thống.");
        return;
      }

      const serviceMap = new Map<number, ApiService>();

      services.forEach((service) => {
        serviceMap.set(service.id, service);
      });

      const mappedRules: ServiceRule[] = formulas.map((formula) => {
        const service = serviceMap.get(formula.serviceId);

        const serviceName =
          formula.service?.serviceName ||
          service?.serviceName ||
          `Dịch vụ ${formula.serviceId}`;

        const serviceCode =
          formula.service?.serviceId ||
          service?.serviceId ||
          "";

        return {
          id: formula.id,
          serviceId: formula.serviceId,
          name: serviceName,
          code: serviceCode,
          prefix: formula.firstName || "",
          start: formula.startNumber,
          end: formula.endNumber,
          formula,
        };
      });

      setRules(mappedRules);
      setOriginalRules(mappedRules);

      setCurrentPage(1);

      if (mappedRules.length > 0) {
        setPreviewRule(mappedRules[0]);
        await loadPreview(mappedRules[0].serviceId);
      }
    } catch (error) {
      console.error("Lỗi tải quy tắc cấp số:", error);

      message.error(
        error instanceof Error
          ? error.message
          : "Không thể tải danh sách quy tắc cấp số.",
      );
    } finally {
      setLoading(false);
    }
  };

  // ==================== API PREVIEW ====================

  const loadPreview = async (serviceId: number) => {
    if (!serviceId) return;

    setPreviewLoading(true);

    try {
      const response = await apiGet<PreviewResponse>(
        `/api/NumberFomular/Preview/${serviceId}`,
      );

      setPreviewNumber(response?.previewNumber || "");
    } catch (error) {
      console.error("Lỗi xem trước số:", error);
      setPreviewNumber("");
    } finally {
      setPreviewLoading(false);
    }
  };

  const handleSelectPreview = async (rule: ServiceRule) => {
    setPreviewRule(rule);
    await loadPreview(rule.serviceId);
  };

  useEffect(() => {
    void loadRules();
  }, []);

  // ==================== PAGINATION ====================

  const totalPages = Math.max(
    1,
    Math.ceil(rules.length / pageSize),
  );

  const startIndex = (currentPage - 1) * pageSize;

  const pagedRules = rules.slice(
    startIndex,
    startIndex + pageSize,
  );

  // ==================== PREVIEW NUMBER ====================

  const getPreviewNumber = () => {
    if (!previewRule) return "--";

    const prefix =
      prefixMode === "none"
        ? ""
        : prefixMode === "suffix"
          ? ""
          : prefixMode === "custom"
            ? customPrefix
            : customPrefixEnabled
              ? previewRule.code
              : previewRule.prefix || previewRule.code;

    const suffix =
      prefixMode === "suffix" ? customPrefix : "";

    // Khi chưa chỉnh sửa cấu hình, ưu tiên số thực tế từ backend
    const hasLocalChanges =
      previewRule.start !==
        previewRule.formula.startNumber ||
      previewRule.end !==
        previewRule.formula.endNumber ||
      previewRule.prefix !==
        (previewRule.formula.firstName || "");

    if (
      !hasLocalChanges &&
      prefixMode === "prefix" &&
      !customPrefixEnabled &&
      previewNumber
    ) {
      return previewNumber;
    }

    return `${prefix}${previewRule.start}${suffix}`;
  };

  // ==================== CHANGE RULE ====================

  const handleRuleChange = (
    id: number,
    field: "prefix" | "start" | "end",
    value: string | number | null,
  ) => {
    setRules((previousRules) =>
      previousRules.map((rule) =>
        rule.id === id
          ? {
              ...rule,
              [field]:
                field === "prefix"
                  ? String(value ?? "")
                  : Number(value ?? 0),
            }
          : rule,
      ),
    );

    setPreviewRule((previousRule) => {
      if (!previousRule || previousRule.id !== id) {
        return previousRule;
      }

      return {
        ...previousRule,
        [field]:
          field === "prefix"
            ? String(value ?? "")
            : Number(value ?? 0),
      };
    });
  };

  // ==================== RESET FORM ====================

  const handleResetDraft = () => {
    setRules((previousRules) =>
      previousRules.map((rule) => ({
        ...rule,
        start: 999,
        end: 999,
      })),
    );

    setPreviewRule((previousRule) =>
      previousRule
        ? {
            ...previousRule,
            start: 999,
            end: 999,
          }
        : null,
    );

    message.info(
      "Đã đặt lại giá trị trên giao diện. Nhấn Xác nhận để lưu.",
    );
  };

  // ==================== SAVE RULES ====================

  const handleConfirm = async () => {
    if (rules.length === 0) {
      message.warning("Không có quy tắc cấp số để lưu.");
      return;
    }

    const invalidRule = rules.find(
      (rule) =>
        rule.start < 0 ||
        rule.end < 0 ||
        rule.start > rule.end,
    );

    if (invalidRule) {
      message.error(
        `Dãy số của ${invalidRule.name} không hợp lệ.`,
      );
      return;
    }

    setSaving(true);

    try {
      // Bước 1: Cập nhật các quy tắc bằng API PUT
      for (const rule of rules) {
        const updatedFormula: ApiNumberFormula = {
          ...rule.formula,
          firstName:
            prefixMode === "none"
              ? ""
              : prefixMode === "suffix"
                ? rule.formula.firstName
                : prefixMode === "custom"
                  ? customPrefix
                  : customPrefixEnabled
                    ? rule.code
                    : rule.prefix,
          lastName:
            prefixMode === "suffix"
              ? customPrefix
              : rule.formula.lastName,
          startNumber: rule.start,
          endNumber: rule.end,
        };

        await apiSend(
          `/api/NumberFomular?id=${rule.id}`,
          "PUT",
          updatedFormula,
        );
      }

      // Bước 2: Chuyển sang chế độ dùng chung nếu người dùng chọn
      if (rangeMode === "system") {
        const formulaIds = rules.map((rule) => rule.id);

        await apiSend(
          "/api/NumberFomular/covert-to-shared",
          "POST",
          formulaIds,
        );
      }

      message.success("Lưu quy tắc cấp số thành công.");

      // Tải lại dữ liệu mới nhất từ backend
      await loadRules();
    } catch (error) {
      console.error("Lỗi lưu quy tắc cấp số:", error);

      message.error(
        error instanceof Error
          ? error.message
          : "Không thể lưu quy tắc cấp số.",
      );
    } finally {
      setSaving(false);
    }
  };

  // ==================== CANCEL ====================

  const handleCancel = () => {
    setRules(originalRules);

    setPrefixMode("prefix");
    setCustomPrefixEnabled(false);
    setCustomPrefix("");
    setRangeMode("independent");

    setCurrentPage(1);

    if (originalRules.length > 0) {
      setPreviewRule(originalRules[0]);
      void loadPreview(originalRules[0].serviceId);
    }

    message.info("Đã hủy các thay đổi chưa lưu.");
  };

  // ==================== RENDER ====================

  return (
    <div className={styles.page}>
      {/* Tabs */}
      <div className={styles.tabs}>
        <button
          className={styles.tab}
          onClick={() => navigate("/tickets")}
        >
          Danh sách cấp số
        </button>

        <button className={styles.activeTab}>
          Cài đặt quy tắc
        </button>
      </div>

      <Spin spinning={loading}>
        <div className={styles.contentLayout}>
          {/* Cột thiết lập */}
          <div className={styles.settingsColumn}>
            <h2 className={styles.sectionTitle}>Thiết lập</h2>

            {/* Tiền tố / hậu tố */}
            <div className={styles.settingGroup}>
              <div className={styles.settingHeading}>
                <span>Tiền tố / hậu tố</span>

                <Tooltip title="Thiết lập ký tự hiển thị trước hoặc sau số thứ tự">
                  <InfoCircleOutlined className={styles.infoIcon} />
                </Tooltip>
              </div>

              <Radio.Group
                value={prefixMode}
                onChange={(event) => {
                  setPrefixMode(event.target.value);
                }}
                className={styles.prefixOptions}
              >
                <Radio.Button value="none">
                  Không có
                </Radio.Button>

                <Radio.Button value="prefix">
                  Tiền tố
                </Radio.Button>

                <Radio.Button value="suffix">
                  Hậu tố
                </Radio.Button>

                <Radio.Button value="custom">
                  Tùy chỉnh
                </Radio.Button>
              </Radio.Group>

              {(prefixMode === "custom" ||
                prefixMode === "suffix") && (
                <div className={styles.customPrefix}>
                  <Input
                    value={customPrefix}
                    placeholder={
                      prefixMode === "suffix"
                        ? "Nhập hậu tố"
                        : "Nhập tiền tố tùy chỉnh"
                    }
                    maxLength={10}
                    onChange={(event) =>
                      setCustomPrefix(event.target.value)
                    }
                  />
                </div>
              )}

              <div className={styles.customToggle}>
                <span>Mặc định sử dụng mã dịch vụ</span>

                <Switch
                  size="small"
                  checked={customPrefixEnabled}
                  onChange={setCustomPrefixEnabled}
                />
              </div>
            </div>

            {/* Dãy số cấp */}
            <div className={styles.settingGroup}>
              <div className={styles.settingHeading}>
                <span>Dãy số cấp</span>

                <button
                  className={styles.resetLink}
                  onClick={handleResetDraft}
                  disabled={saving}
                >
                  Reset
                </button>
              </div>

              <Radio.Group
                value={rangeMode}
                onChange={(event) =>
                  setRangeMode(event.target.value)
                }
                className={styles.rangeOptions}
              >
                <Radio.Button value="independent">
                  Riêng và độc lập
                </Radio.Button>

                <Radio.Button value="system">
                  Chung theo hệ thống
                </Radio.Button>
              </Radio.Group>
            </div>

            {/* Bảng cấu hình dịch vụ */}
            <div className={styles.tableWrapper}>
              <table className={styles.ruleTable}>
                <thead>
                  <tr>
                    <th>Dịch vụ</th>
                    <th>Tiền tố</th>
                    <th>Số bắt đầu</th>
                    <th>Số kết thúc</th>
                  </tr>
                </thead>

                <tbody>
                  {pagedRules.map((rule) => (
                    <tr
                      key={rule.id}
                      onClick={() => {
                        void handleSelectPreview(rule);
                      }}
                      style={{ cursor: "pointer" }}
                    >
                      <td>{rule.name}</td>

                      <td>
                        <Input
                          size="small"
                          value={
                            customPrefixEnabled
                              ? rule.code
                              : rule.prefix
                          }
                          placeholder={rule.code}
                          disabled={customPrefixEnabled}
                          onClick={(event) =>
                            event.stopPropagation()
                          }
                          onChange={(event) =>
                            handleRuleChange(
                              rule.id,
                              "prefix",
                              event.target.value,
                            )
                          }
                        />
                      </td>

                      <td>
                        <InputNumber
                          size="small"
                          min={0}
                          max={999999}
                          value={rule.start}
                          onClick={(event) =>
                            event.stopPropagation()
                          }
                          onChange={(value) =>
                            handleRuleChange(
                              rule.id,
                              "start",
                              value,
                            )
                          }
                        />
                      </td>

                      <td>
                        <InputNumber
                          size="small"
                          min={0}
                          max={999999}
                          value={rule.end}
                          onClick={(event) =>
                            event.stopPropagation()
                          }
                          onChange={(value) =>
                            handleRuleChange(
                              rule.id,
                              "end",
                              value,
                            )
                          }
                        />
                      </td>
                    </tr>
                  ))}

                  {!loading && rules.length === 0 && (
                    <tr>
                      <td colSpan={4} style={{ textAlign: "center" }}>
                        Chưa có quy tắc cấp số
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>

            <div className={styles.warningText}>
              Dãy số cấp của các dịch vụ không được trùng nhau
            </div>

            {/* Phân trang */}
            <div className={styles.tableFooter}>
              <div className={styles.pageSize}>
                Đang hiển thị{" "}
                <span>{pagedRules.length}</span> kết quả
              </div>

              <div className={styles.pagination}>
                <button
                  disabled={currentPage === 1}
                  onClick={() =>
                    setCurrentPage((previous) => previous - 1)
                  }
                >
                  ‹ Trước
                </button>

                {Array.from(
                  { length: totalPages },
                  (_, index) => index + 1,
                ).map((pageNumber) => (
                  <button
                    key={pageNumber}
                    className={
                      currentPage === pageNumber
                        ? styles.currentPage
                        : ""
                    }
                    onClick={() => setCurrentPage(pageNumber)}
                  >
                    {pageNumber}
                  </button>
                ))}

                <button
                  disabled={currentPage >= totalPages}
                  onClick={() =>
                    setCurrentPage((previous) => previous + 1)
                  }
                >
                  Sau ›
                </button>
              </div>
            </div>

            {/* Nút thao tác */}
            <div className={styles.formActions}>
              <Button
                className={styles.cancelButton}
                onClick={handleCancel}
                disabled={saving}
              >
                Hủy bỏ
              </Button>

              <Button
                type="primary"
                className={styles.confirmButton}
                onClick={handleConfirm}
                loading={saving}
              >
                Xác nhận
              </Button>
            </div>
          </div>

          {/* Cột xem trước */}
          <aside className={styles.previewColumn}>
            <h2 className={styles.sectionTitle}>Xem trước</h2>

            <div className={styles.previewCard}>
              <div className={styles.previewHeading}>
                Số thứ tự được cấp
              </div>

              <div className={styles.previewNumber}>
                {previewLoading ? (
                  <Spin size="small" />
                ) : (
                  getPreviewNumber()
                )}
              </div>

              <div className={styles.previewService}>
                DV: {previewRule?.name || "--"}
              </div>

              <div className={styles.previewTimes}>
                <div>
                  <span>Thời gian cấp:</span>
                  <span>--:--</span>
                </div>

                <div>
                  <span>Thời gian sử dụng:</span>
                  <span>--:--</span>
                </div>
              </div>

              <div className={styles.previewNote}>
                Thời gian dự kiến đến lượt của quý khách là 5 phút
              </div>

              <div className={styles.qrSection}>
                <div className={styles.qrCode}>
                  <div className={styles.qrPattern}>
                    {Array.from(
                      { length: 25 },
                      (_, index) => (
                        <span key={index} />
                      ),
                    )}
                  </div>
                </div>

                <p>
                  Cảm ơn bạn đã sử dụng dịch vụ của chúng tôi.
                  Nếu cần hỗ trợ hoặc đánh giá về quy trình,
                  vui lòng liên hệ nhân viên tại quầy.
                </p>
              </div>
            </div>

            <div className={styles.previewHint}>
              <ReloadOutlined />

              <span>
                Bản xem trước thay đổi theo quy tắc đang thiết lập
              </span>
            </div>
          </aside>
        </div>
      </Spin>
    </div>
  );
};

export default TicketRulesPage;
