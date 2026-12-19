
import { useCallback, useEffect, useState } from "react";
import {
  Table,
  Input,
  Select,
  Tooltip,
  Modal,
  Pagination,
  Button,
  Switch,
  Radio,
  Upload,
  message,
} from "antd";

import {
  SearchOutlined,
  PlusOutlined,
  SettingOutlined,
  DeleteOutlined,
  EditOutlined,
  UploadOutlined,
  CopyOutlined,
  CloseOutlined,
  HolderOutlined,
} from "@ant-design/icons";

import type { ColumnsType } from "antd/es/table";
import type { UploadProps } from "antd";

import { reviewService } from "../../api/services/reviewService";
import type {
  ApiReviewTemplate,
  ApiReviewTemplateDetail,
  DisplayConfig,
  SaveReviewTemplateRequest,
} from "../../api/services/reviewService";

import type { ReviewQuestion } from "../../types/review";

import styles from "./ReviewTemplate.module.css";

const createQuestion = (): ReviewQuestion => ({
  id: Date.now() + Math.floor(Math.random() * 1000),
  title: "",
  type: "choice",
  options: [
    { id: Date.now(), value: "" },
    { id: Date.now() + 1, value: "" },
  ],
  required: false,
  allowOther: false,
});

interface TemplateItem {
  key: number;
  code: string;
  name: string;
  content: string;
  questions: string;
  questionCount: number;
}

const mapTemplate = (item: ApiReviewTemplate): TemplateItem => ({
  key: item.id,
  code: item.code,
  name: item.name,
  content: item.content || "-",
  questions: item.questionCount
    ? `${item.questionCount} câu hỏi`
    : "-",
  questionCount: item.questionCount,
});

const ReviewTemplate = () => {
  const [data, setData] = useState<TemplateItem[]>([]);
  const [loading, setLoading] = useState(false);
  const [savingSetting, setSavingSetting] = useState(false);

  const [selectedRowKeys, setSelectedRowKeys] = useState<React.Key[]>([]);
  const [searchText, setSearchText] = useState("");
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);

  const [editorOpen, setEditorOpen] = useState(false);
  const [loadingEditor, setLoadingEditor] = useState(false);
  const [editingItem, setEditingItem] = useState<TemplateItem | null>(null);
  const [templateCode, setTemplateCode] = useState("");
  const [templateName, setTemplateName] = useState("");
  const [templateContent, setTemplateContent] = useState("");
  const [questions, setQuestions] = useState<ReviewQuestion[]>([]);

  const [settingOpen, setSettingOpen] = useState(false);

  const [displayConfig, setDisplayConfig] =
    useState<DisplayConfig | null>(null);

  const [selectedTemplateId, setSelectedTemplateId] = useState("");

  const [deleteConfirmOpen, setDeleteConfirmOpen] = useState(false);
  const [deleting, setDeleting] = useState(false);

  // =====================================
  // TẢI DANH SÁCH MẪU ĐÁNH GIÁ
  // =====================================

  const loadTemplates = useCallback(async () => {
    setLoading(true);
    try {
      const result = await reviewService.getTemplates();
      setData(result.map(mapTemplate));
    } catch (error) {
      console.error("Lỗi tải mẫu đánh giá:", error);
      message.error(
        error instanceof Error
          ? error.message
          : "Không thể tải danh sách mẫu đánh giá",
      );
    } finally {
      setLoading(false);
    }
  }, []);

  // =====================================
  // TẢI CẤU HÌNH HIỂN THỊ
  // =====================================

  const loadDisplayConfig = useCallback(async () => {
    try {
      const result = await reviewService.getDisplayConfig();

      setDisplayConfig(result);

      setSelectedTemplateId(
        result.evaluationTemplateId != null
          ? String(result.evaluationTemplateId)
          : "",
      );
    } catch (error) {
      console.error("Lỗi tải cấu hình hiển thị:", error);
      message.error("Không thể tải cấu hình đánh giá");
    }
  }, []);

  useEffect(() => {
    void loadTemplates();
  }, [loadTemplates]);

  const filteredData = data.filter((item) => {
    const keyword = searchText.trim().toLowerCase();
    return (
      item.code.toLowerCase().includes(keyword) ||
      item.name.toLowerCase().includes(keyword) ||
      item.content.toLowerCase().includes(keyword)
    );
  });
  const pageData = filteredData.slice(
    (page - 1) * pageSize,
    page * pageSize,
  );

  useEffect(() => {
    void loadDisplayConfig();
  }, [loadDisplayConfig]);

  // =====================================
  // MỞ FORM THÊM MẪU
  // =====================================

  const openAddEditor = () => {
    setEditingItem(null);
    setTemplateCode(`MDG${String(Date.now()).slice(-3)}`);
    setTemplateName("");
    setTemplateContent("");
    setQuestions([createQuestion(), createQuestion()]);
    setEditorOpen(true);
  };

  // =====================================
  // MỞ FORM CHỈNH SỬA
  // =====================================

  const mapQuestion = (
    question: ApiReviewTemplateDetail["questions"][number],
    index: number,
  ): ReviewQuestion => ({
    id: question.id ?? Date.now() + index,
    title: question.title,
    type: question.type.toLowerCase() === "text" ? "text" : "choice",
    options: (question.options ?? []).map((option, optionIndex) => ({
      id: option.id ?? Date.now() + index * 100 + optionIndex,
      value: option.value,
    })),
    required: question.required ?? false,
    allowOther: question.allowOther ?? false,
  });

  const openEditEditor = async (record: TemplateItem) => {
    setLoadingEditor(true);
    try {
      const detail = await reviewService.getTemplateById(record.key);
      setEditingItem(record);
      setTemplateCode(detail.code);
      setTemplateName(detail.name);
      setTemplateContent(detail.content || "");
      setQuestions(detail.questions.map(mapQuestion));
      setEditorOpen(true);
    } catch (error) {
      console.error("Lỗi tải chi tiết mẫu đánh giá:", error);
      message.error(
        error instanceof Error
          ? error.message
          : "Không thể tải chi tiết mẫu đánh giá",
      );
    } finally {
      setLoadingEditor(false);
    }
  };

  const closeEditor = () => {
    setEditorOpen(false);
    setEditingItem(null);
  };

  // =====================================
  // CẬP NHẬT CÂU HỎI
  // =====================================

  const updateQuestion = (
    questionId: number,
    changes: Partial<ReviewQuestion>,
  ) => {
    setQuestions((prev) =>
      prev.map((question) =>
        question.id === questionId
          ? { ...question, ...changes }
          : question,
      ),
    );
  };

  const addQuestion = () => {
    setQuestions((prev) => [...prev, createQuestion()]);
  };

  const duplicateQuestion = (question: ReviewQuestion) => {
    const duplicated: ReviewQuestion = {
      ...question,
      id: Date.now() + Math.floor(Math.random() * 1000),
      options: question.options.map((option) => ({
        ...option,
        id: Date.now() + Math.floor(Math.random() * 1000),
      })),
    };

    setQuestions((prev) => [...prev, duplicated]);
  };

  const removeQuestion = (questionId: number) => {
    setQuestions((prev) =>
      prev.filter((item) => item.id !== questionId),
    );
  };

  // =====================================
  // CẬP NHẬT LỰA CHỌN
  // =====================================

  const addOption = (questionId: number) => {
    setQuestions((prev) =>
      prev.map((question) =>
        question.id === questionId
          ? {
              ...question,
              options: [
                ...question.options,
                {
                  id: Date.now() + Math.floor(Math.random() * 1000),
                  value: "",
                },
              ],
            }
          : question,
      ),
    );
  };

  const updateOption = (
    questionId: number,
    optionId: number,
    value: string,
  ) => {
    setQuestions((prev) =>
      prev.map((question) =>
        question.id === questionId
          ? {
              ...question,
              options: question.options.map((option) =>
                option.id === optionId
                  ? { ...option, value }
                  : option,
              ),
            }
          : question,
      ),
    );
  };

  const addOtherOption = (questionId: number) => {
    setQuestions((prev) =>
      prev.map((question) =>
        question.id === questionId
          ? { ...question, allowOther: true }
          : question,
      ),
    );
  };

  // =====================================
  // LƯU MẪU ĐÁNH GIÁ
  // =====================================

  const handleSave = async () => {
    if (!templateCode.trim()) {
      message.warning("Vui lòng nhập mã đánh giá");
      return;
    }

    if (!templateName.trim()) {
      message.warning("Vui lòng nhập tên đánh giá");
      return;
    }

    if (!templateContent.trim()) {
      message.warning("Vui lòng nhập nội dung đánh giá");
      return;
    }

    if (questions.length === 0) {
      message.warning("Vui lòng thêm ít nhất một câu hỏi");
      return;
    }

    if (questions.some((question) => !question.title.trim())) {
      message.warning("Vui lòng nhập tiêu đề cho tất cả câu hỏi");
      return;
    }

    if (
      questions.some(
        (question) =>
          question.type === "choice" &&
          question.options.some((option) => !option.value.trim()),
      )
    ) {
      message.warning("Vui lòng nhập đầy đủ các lựa chọn");
      return;
    }

    const templateData: SaveReviewTemplateRequest = {
      code: templateCode.trim(),
      name: templateName.trim(),
      content: templateContent.trim(),
      questions: questions.map((question) => ({
        title: question.title.trim(),
        type: question.type,
        required: question.required,
        allowOther: question.allowOther,
        options:
          question.type === "choice"
            ? question.options.map((option) => ({
                value: option.value.trim(),
              }))
            : [],
      })),
    };

    try {
      if (editingItem) {
        await reviewService.updateTemplate(editingItem.key, templateData);
      } else {
        await reviewService.addTemplate(templateData);
      }

      message.success(
        editingItem
          ? "Cập nhật mẫu đánh giá thành công"
          : "Thêm mẫu đánh giá thành công",
      );
      closeEditor();
      await loadTemplates();
    } catch (error) {
      console.error("Lỗi lưu mẫu đánh giá:", error);
      message.error(
        error instanceof Error
          ? error.message
          : "Không thể lưu mẫu đánh giá",
      );
    }
  };

  // =====================================
  // MỞ HỘP THOẠI XÓA NHIỀU MẪU
  // =====================================

  const deleteSelected = () => {
    const selectedIds = selectedRowKeys
      .map((key) => Number(key))
      .filter((id) => Number.isFinite(id));

    if (selectedIds.length === 0) {
      message.warning("Vui lòng chọn mẫu đánh giá cần xóa");
      return;
    }

    setDeleteConfirmOpen(true);
  };

  // =====================================
  // XÁC NHẬN XÓA NHIỀU MẪU
  // =====================================

  const confirmDeleteSelected = async () => {
    const selectedIds = selectedRowKeys
      .map((key) => Number(key))
      .filter((id) => Number.isFinite(id));

    if (selectedIds.length === 0) {
      message.warning("Vui lòng chọn mẫu đánh giá cần xóa");
      setDeleteConfirmOpen(false);
      return;
    }

    setDeleting(true);

    try {
      await reviewService.deleteManyTemplates(selectedIds);
      setSelectedRowKeys([]);
      setDeleteConfirmOpen(false);
      if (
        pageData.length > 0 &&
        selectedIds.length >= pageData.length &&
        page > 1
      ) {
        setPage((current) => current - 1);
      } else {
        await loadTemplates();
      }
      message.success(`Đã xóa ${selectedIds.length} mẫu đánh giá`);
    } catch (error) {
      console.error("Lỗi xóa mẫu đánh giá:", error);
      message.error(
        error instanceof Error
          ? error.message
          : "Không thể xóa các mẫu đánh giá",
      );
    } finally {
      setDeleting(false);
    }
  };

  // =====================================
  // UPLOAD FILE
  // =====================================

  const uploadProps: UploadProps = {
    accept: ".xlsx,.xls,.csv",
    showUploadList: false,
    beforeUpload: (file) => {
      message.success(`Đã chọn tệp: ${file.name}`);
      return false;
    },
  };

  // =====================================
  // CỘT BẢNG
  // =====================================

  const columns: ColumnsType<TemplateItem> = [
    {
      title: "Mã đánh giá",
      dataIndex: "code",
      width: "20%",
    },
    {
      title: "Tên đánh giá",
      dataIndex: "name",
      width: "22%",
    },
    {
      title: "Nội dung",
      dataIndex: "content",
      width: "23%",
      ellipsis: true,
    },
    {
      title: "Số câu hỏi",
      dataIndex: "questions",
      width: "20%",
      ellipsis: true,
    },
    {
      title: "Hành động",
      key: "action",
      width: "15%",
      align: "center",
      render: (_, record) => (
        <div className={styles.actions}>
          <Tooltip title="Chỉnh sửa">
            <EditOutlined
              onClick={() => void openEditEditor(record)}
            />
          </Tooltip>
        </div>
      ),
    },
  ];

  const rowSelection = {
    selectedRowKeys,
    onChange: (keys: React.Key[]) => setSelectedRowKeys(keys),
  };

  // =====================================
  // TRANG CHỈNH SỬA / THÊM MẪU
  // =====================================

  if (editorOpen) {
    return (
      <div className={styles.editorPage}>
        <div className={styles.editorHeading}>
          {editingItem ? "Chỉnh sửa mẫu đánh giá" : "Thêm mẫu đánh giá"}
        </div>

        <div className={styles.editorLayout}>
          <div className={styles.basicInfo}>
            <div className={styles.formField}>
              <label>
                Mã đánh giá <span>*</span>
              </label>
              <Input
                value={templateCode}
                onChange={(e) => setTemplateCode(e.target.value)}
                placeholder="Nhập mã đánh giá"
              />
            </div>

            <div className={styles.formField}>
              <label>
                Tên đánh giá <span>*</span>
              </label>
              <Input
                value={templateName}
                onChange={(e) => setTemplateName(e.target.value)}
                placeholder="Nhập tên đánh giá"
              />
            </div>

            <div className={styles.formField}>
              <label>
                Nội dung đánh giá <span>*</span>
              </label>
              <Input
                value={templateContent}
                onChange={(e) => setTemplateContent(e.target.value)}
                placeholder="Nhập nội dung đánh giá"
              />
            </div>

            <div className={styles.requiredNote}>
              <span>*</span> Là trường thông tin bắt buộc
            </div>
          </div>

          <div className={styles.questionArea}>
            <div className={styles.questionToolbar}>
              <div className={styles.questionCount}>
                Tổng số câu hỏi
                <strong>{questions.length}</strong>
                <span>/{Math.max(5, questions.length)}</span>
              </div>

              <Button
                htmlType="button"
                icon={<PlusOutlined />}
                onClick={addQuestion}
                className={styles.outlineButton}
              >
                Thêm câu hỏi
              </Button>

              <Upload {...uploadProps}>
                <Button
                  htmlType="button"
                  icon={<UploadOutlined />}
                  className={styles.outlineButton}
                >
                  Tải file lên
                </Button>
              </Upload>
            </div>

            <div className={styles.questionList}>
              {questions.map((question) => (
                <div className={styles.questionCard} key={question.id}>
                  <div className={styles.dragHandle}>
                    <HolderOutlined />
                  </div>

                  <div className={styles.questionCardContent}>
                    <div className={styles.questionHeader}>
                      <div className={styles.questionTitleField}>
                        <label>
                          Tiêu đề <span>*</span>
                        </label>
                        <Input
                          value={question.title}
                          onChange={(e) =>
                            updateQuestion(question.id, {
                              title: e.target.value,
                            })
                          }
                          placeholder="Nhập tiêu đề"
                        />
                      </div>

                      <div className={styles.questionTypeField}>
                        <label>
                          Loại câu hỏi <span>*</span>
                        </label>
                        <Select
                          value={question.type}
                          onChange={(value: "choice" | "text") =>
                            updateQuestion(question.id, {
                              type: value,
                            })
                          }
                          options={[
                            { label: "Trắc nghiệm", value: "choice" },
                            { label: "Câu trả lời nhập", value: "text" },
                          ]}
                        />
                      </div>
                    </div>

                    {question.type === "choice" ? (
                      <div className={styles.optionList}>
                        {question.options.map((option) => (
                          <div className={styles.optionRow} key={option.id}>
                            <Radio disabled />
                            <Input
                              value={option.value}
                              onChange={(e) =>
                                updateOption(
                                  question.id,
                                  option.id,
                                  e.target.value,
                                )
                              }
                              placeholder="Nhập lựa chọn"
                            />
                            <button
                              type="button"
                              className={styles.removeOption}
                              onClick={() =>
                                updateQuestion(question.id, {
                                  options: question.options.filter(
                                    (item) => item.id !== option.id,
                                  ),
                                })
                              }
                              title="Xóa lựa chọn"
                            >
                              <CloseOutlined />
                            </button>
                          </div>
                        ))}

                        {question.allowOther && (
                          <div className={styles.optionRow}>
                            <Radio disabled />
                            <Input value="Người dùng nhập" disabled />
                            <button
                              type="button"
                              className={styles.removeOption}
                              onClick={() =>
                                updateQuestion(question.id, {
                                  allowOther: false,
                                })
                              }
                            >
                              <CloseOutlined />
                            </button>
                          </div>
                        )}

                        <div className={styles.optionActions}>
                          <button
                            type="button"
                            onClick={() => addOption(question.id)}
                          >
                            Thêm lựa chọn
                          </button>
                          <span />
                          <button
                            type="button"
                            onClick={() => addOtherOption(question.id)}
                          >
                            Thêm “Khác”
                          </button>
                        </div>
                      </div>
                    ) : (
                      <div className={styles.textAnswer}>
                        <Input placeholder="Người dùng nhập" disabled />
                      </div>
                    )}

                    <div className={styles.questionFooter}>
                      <div className={styles.requiredSwitch}>
                        <Switch
                          size="small"
                          checked={question.required}
                          onChange={(checked) =>
                            updateQuestion(question.id, {
                              required: checked,
                            })
                          }
                        />
                        <span>Bắt buộc</span>
                      </div>

                      <button
                        type="button"
                        title="Nhân bản câu hỏi"
                        onClick={() => duplicateQuestion(question)}
                      >
                        <CopyOutlined />
                      </button>

                      <button
                        type="button"
                        title="Xóa câu hỏi"
                        onClick={() => removeQuestion(question.id)}
                      >
                        <DeleteOutlined />
                      </button>
                    </div>
                  </div>
                </div>
              ))}

              {questions.length === 0 && (
                <div className={styles.emptyQuestions}>
                  Chưa có câu hỏi. Nhấn “Thêm câu hỏi” để bắt đầu.
                </div>
              )}
            </div>
          </div>
        </div>

        <div className={styles.editorFooter}>
          <Button
            htmlType="button"
            onClick={closeEditor}
            className={styles.cancelButton}
          >
            Hủy bỏ
          </Button>

          <Button
            htmlType="button"
            type="primary"
            onClick={handleSave}
            className={styles.confirmButton}
          >
            Xác nhận
          </Button>
        </div>
      </div>
    );
  }

  // =====================================
  // TRANG DANH SÁCH MẪU ĐÁNH GIÁ
  // =====================================

  return (
    <div className={styles.container}>
      <div className={styles.filterArea}>
        <div className={styles.filterItem}>
          <label>Tìm kiếm</label>
          <Input
            placeholder="Tìm kiếm"
            prefix={<SearchOutlined />}
            value={searchText}
            onChange={(e) => {
              setSearchText(e.target.value);
              setPage(1);
            }}
            allowClear
          />
        </div>
      </div>

      {/* Bảng danh sách và thanh công cụ */}
      <div className={styles.tableWithActions}>
        <div className={styles.tableContent}>
          <div className={styles.tableWrapper}>
            <Table
              rowKey="key"
              columns={columns}
              dataSource={pageData}
              loading={loading || loadingEditor}
              rowSelection={rowSelection}
              pagination={false}
              size="middle"
              tableLayout="fixed"
              rowClassName={(record) =>
                selectedRowKeys.includes(record.key)
                  ? styles.selectedRow
                  : ""
              }
            />
          </div>

          <div className={styles.footer}>
            <div className={styles.pageSize}>
              <span>Đang hiển thị</span>
              <Select
                value={pageSize}
                onChange={(value) => {
                  setPageSize(value);
                  setPage(1);
                }}
                options={[
                  { label: "10", value: 10 },
                  { label: "20", value: 20 },
                  { label: "50", value: 50 },
                ]}
              />
              <span>kết quả</span>
            </div>

            <Pagination
              current={page}
              pageSize={pageSize}
              total={filteredData.length}
              onChange={setPage}
              showSizeChanger={false}
              itemRender={(_, type, originalElement) => {
                if (type === "prev") return <span>‹ Trước</span>;
                if (type === "next") return <span>Sau ›</span>;
                return originalElement;
              }}
            />
          </div>
        </div>

        {/* Thanh công cụ bên phải */}
        <div className={styles.sideActions}>
          <Tooltip title="Thêm mẫu đánh giá" placement="left">
            <Button
              htmlType="button"
              icon={<PlusOutlined />}
              onClick={openAddEditor}
            />
          </Tooltip>

          <Tooltip title="Cài đặt đánh giá" placement="left">
            <Button
              htmlType="button"
              icon={<SettingOutlined />}
              onClick={() => {
                setSettingOpen(true);
                loadDisplayConfig();
              }}
            />
          </Tooltip>

          <Tooltip title="Xóa mẫu đã chọn" placement="left">
            <Button
              htmlType="button"
              className={styles.deleteButton}
              icon={<DeleteOutlined />}
              onClick={deleteSelected}
            />
          </Tooltip>
        </div>
      </div>

      {/* MODAL CÀI ĐẶT ĐÁNH GIÁ */}
      <Modal
        open={settingOpen}
        onCancel={() => setSettingOpen(false)}
        footer={null}
        centered
        width={430}
        closable={true}
        closeIcon={<CloseOutlined />}
        className={styles.settingModal}
      >
        <div className={styles.settingContent}>
          <h3>Cài đặt đánh giá</h3>

          <div className={styles.settingField}>
            <label>Mẫu đánh giá đang sử dụng</label>
            <Select
              value={selectedTemplateId || undefined}
              onChange={setSelectedTemplateId}
              placeholder="Chọn mẫu đánh giá"
              className={styles.statusSelect}
              options={data.map((item) => ({
                label: `${item.code} - ${item.name}`,
                value: String(item.key),
              }))}
            />
          </div>

          <div className={styles.settingActions}>
            <Button
              htmlType="button"
              onClick={() => setSettingOpen(false)}
              className={styles.cancelButton}
            >
              Hủy bỏ
            </Button>

            <Button
              htmlType="button"
              type="primary"
              loading={savingSetting}
              className={styles.confirmButton}
              onClick={async () => {
                if (!displayConfig) {
                  message.error("Chưa tải được cấu hình hiển thị");
                  return;
                }

                if (!selectedTemplateId) {
                  message.warning("Vui lòng chọn mẫu đánh giá");
                  return;
                }

                setSavingSetting(true);

                try {
                  await reviewService.updateDisplayConfig({
                    unitName: displayConfig.unitName,
                    bannerText: displayConfig.bannerText,
                    toneColorHex: displayConfig.toneColorHex,
                    evaluationTemplateId: Number(selectedTemplateId),
                  });

                  setSettingOpen(false);
                  message.success(
                    "Đã cập nhật mẫu đánh giá đang sử dụng",
                  );

                  await loadDisplayConfig();
                } catch (error) {
                  console.error(
                    "Lỗi cập nhật cấu hình đánh giá:",
                    error,
                  );
                  message.error(
                    "Không thể cập nhật cấu hình đánh giá",
                  );
                } finally {
                  setSavingSetting(false);
                }
              }}
            >
              Xác nhận
            </Button>
          </div>
        </div>
      </Modal>

      {/* MODAL XÁC NHẬN XÓA NHIỀU MẪU */}
      <Modal
        title="Xác nhận xóa mẫu đánh giá"
        open={deleteConfirmOpen}
        onCancel={() => {
          if (!deleting) {
            setDeleteConfirmOpen(false);
          }
        }}
        onOk={confirmDeleteSelected}
        okText="Xóa"
        cancelText="Hủy"
        okButtonProps={{
          danger: true,
          loading: deleting,
          htmlType: "button",
        }}
        cancelButtonProps={{
          disabled: deleting,
        }}
        centered
        closable={!deleting}
        maskClosable={false}
        destroyOnClose
      >
        <p>
          Bạn có chắc chắn muốn xóa{" "}
          <strong>{selectedRowKeys.length}</strong> mẫu đánh giá đã chọn không?
        </p>
        <p>Thao tác này sẽ xóa các mẫu đã chọn khỏi danh sách.</p>
      </Modal>
    </div>
  );
};

export default ReviewTemplate;
