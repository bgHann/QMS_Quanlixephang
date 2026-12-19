
import { useCallback, useEffect, useRef, useState } from "react";
import {
  Table,
  Input,
  Select,
  DatePicker,
  Tooltip,
  Modal,
  Pagination,
  Radio,
  Button,
  message,
} from "antd";
import {
  SearchOutlined,
  CalendarOutlined,
  InfoCircleOutlined,
  MessageOutlined,
} from "@ant-design/icons";
import type { ColumnsType } from "antd/es/table";
import type { Dayjs } from "dayjs";

import { reviewService } from "../../api/services/reviewService";
import type { ApiCounterItem } from "../../api/services/reviewService";
import styles from "./ReviewList.module.css";

const { RangePicker } = DatePicker;

interface ReviewItem {
  key: number;
  code: string;
  counter: string;
  time: string;
  content: string;
  rating: string;
}

const ratingQuestions = [
  "Thời gian xử lý",
  "Thái độ nhân viên",
  "Vật chất trang thiết bị",
  "Mức độ hài lòng của bạn",
];

const ratingOptions = [
  { label: "Tệ", value: 1 },
  { label: "Bình thường", value: 2 },
  { label: "Tốt", value: 3 },
  { label: "Rất tốt", value: 4 },
];

const ReviewList = () => {
  const [data, setData] = useState<ReviewItem[]>([]);
  const [counters, setCounters] = useState<ApiCounterItem[]>([]);
  const [loading, setLoading] = useState(false);
  const [loadingCounters, setLoadingCounters] = useState(false);
  const [totalPages, setTotalPages] = useState(0);

  const [selectedRowKeys, setSelectedRowKeys] = useState<React.Key[]>([]);
  const [searchText, setSearchText] = useState("");
  const [counter, setCounter] = useState("all");
  const [dateRange, setDateRange] = useState<[string, string] | null>(null);
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [detail, setDetail] = useState<ReviewItem | null>(null);

  const [openReviewForm, setOpenReviewForm] = useState(false);
  const [ticketNumber, setTicketNumber] = useState("");
  const [serviceDate, setServiceDate] = useState<Dayjs | null>(null);
  const [counterIds, setCounterIds] = useState<string[]>([]);
  const [ratings, setRatings] = useState<Record<string, number>>({});
  const [submitting, setSubmitting] = useState(false);
  const requestId = useRef(0);
  const [refreshKey, setRefreshKey] = useState(0);

  // Lấy danh sách quầy từ API backend.
  const loadCounters = useCallback(async () => {
    setLoadingCounters(true);
    try {
      const result = await reviewService.getApiCounters();
      setCounters(result);
    } catch (error) {
      console.error("Lỗi tải danh sách quầy:", error);
      message.error(
        error instanceof Error
          ? error.message
          : "Không thể tải danh sách quầy từ máy chủ",
      );
    } finally {
      setLoadingCounters(false);
    }
  }, []);

  useEffect(() => {
    void loadCounters();
  }, [loadCounters]);

  useEffect(() => {
    const id = ++requestId.current;
    setLoading(true);

    reviewService
      .getReviewPage({
        page,
        pageSize,
        code: searchText.trim() || undefined,
        counter: counter === "all" ? undefined : counter,
        startDate: dateRange?.[0],
        endDate: dateRange?.[1],
      })
      .then((result) => {
        if (id !== requestId.current) return;
        setData(
          result.items.map((item) => ({
            key: item.id,
            code: item.code,
            counter: item.counter,
            time: item.reviewTime,
            content: item.content,
            rating: item.rating,
          })),
        );
        // This endpoint's `total` currently contains the number of pages.
        setTotalPages(Math.max(0, Number(result.total) || 0));
      })
      .catch((error: unknown) => {
        if (id !== requestId.current) return;
        console.error("Lỗi tải danh sách đánh giá:", error);
        message.error(
          error instanceof Error
            ? error.message
            : "Không thể tải danh sách đánh giá",
        );
      })
      .finally(() => {
        if (id === requestId.current) setLoading(false);
      });

    return () => {
      requestId.current += 1;
    };
  }, [page, pageSize, searchText, counter, dateRange, refreshKey]);

  const columns: ColumnsType<ReviewItem> = [
    {
      title: "Mã mẫu đánh giá",
      dataIndex: "code",
      width: "22%",
    },
    {
      title: "Quầy dịch vụ",
      dataIndex: "counter",
      width: "22%",
    },
    {
      title: "Thời gian đánh giá",
      dataIndex: "time",
      width: "22%",
    },
    {
      title: "Nội dung",
      dataIndex: "content",
      width: "22%",
      ellipsis: true,
    },
    {
      title: "Hành động",
      key: "action",
      width: "12%",
      align: "center",
      render: (_, record) => (
        <Tooltip title="Xem chi tiết">
          <InfoCircleOutlined
            className={styles.actionIcon}
            onClick={() => setDetail(record)}
          />
        </Tooltip>
      ),
    },
  ];

  const rowSelection = {
    selectedRowKeys,
    onChange: (keys: React.Key[]) => setSelectedRowKeys(keys),
  };

  const handleRatingChange = (question: string, value: number) => {
    setRatings((prev) => ({ ...prev, [question]: value }));
  };

  const handleDateChange = (
    dates: [Dayjs | null, Dayjs | null] | null,
  ) => {
    if (!dates || !dates[0] || !dates[1]) {
      setDateRange(null);
      setPage(1);
      return;
    }

    setDateRange([
      dates[0].format("YYYY-MM-DD"),
      dates[1].format("YYYY-MM-DD"),
    ]);
    setPage(1);
  };

  const handleSubmitReview = async () => {
    const completed = ratingQuestions.every(
      (question) => ratings[question],
    );

    if (!ticketNumber.trim() || !serviceDate || counterIds.length === 0) {
      message.warning("Vui lòng nhập số thứ tự, ngày dịch vụ và chọn quầy");
      return;
    }

    if (!completed) {
      message.warning("Vui lòng hoàn thành thông tin đánh giá");
      return;
    }

    const numericCounterIds = counterIds.map(Number);
    if (numericCounterIds.some((id) => !Number.isFinite(id))) {
      message.error("Mã quầy không hợp lệ");
      return;
    }

    setSubmitting(true);
    try {
      await reviewService.submitReview({
        ticketNumber: ticketNumber.trim(),
        serviceDate: serviceDate.format("YYYY-MM-DD"),
        counterIds: numericCounterIds,
        ratings: {
          processingTime: ratings["Thời gian xử lý"],
          staffAttitude: ratings["Thái độ nhân viên"],
          facilities: ratings["Vật chất trang thiết bị"],
          satisfaction: ratings["Mức độ hài lòng của bạn"],
        },
      });
      message.success("Gửi đánh giá thành công");
      setOpenReviewForm(false);
      setTicketNumber("");
      setServiceDate(null);
      setCounterIds([]);
      setRatings({});
      setPage(1);
      setRefreshKey((current) => current + 1);
    } catch (error) {
      console.error("Lỗi gửi đánh giá:", error);
      message.error(
        error instanceof Error
          ? error.message
          : "Không thể gửi đánh giá",
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className={styles.container}>
      <div className={styles.filterArea}>
        <div className={styles.filterItem}>
          <label>Tìm kiếm</label>
          <Input
            placeholder="Mã mẫu đánh giá"
            prefix={<SearchOutlined />}
            value={searchText}
            onChange={(e) => {
              setSearchText(e.target.value);
              setPage(1);
            }}
            allowClear
          />
        </div>

        <div className={styles.filterItem}>
          <label>Quầy dịch vụ</label>
          <Select
            value={counter}
            onChange={(value) => {
              setCounter(value);
              setPage(1);
            }}
            loading={loadingCounters}
            options={[
              { label: "Tất cả", value: "all" },
              ...counters.map((item) => ({
                label: item.name,
                value: item.name,
              })),
            ]}
          />
        </div>

        <div className={styles.filterItem}>
          <label>Chọn thời gian</label>
          <RangePicker
            format="DD/MM/YYYY"
            placeholder={["10/10/2021", "19/10/2021"]}
            suffixIcon={<CalendarOutlined />}
            separator={<span className={styles.dateSeparator}>›</span>}
            onChange={handleDateChange}
          />
        </div>
      </div>

      <div className={styles.tableWrapper}>
        <Table
          rowKey="key"
          columns={columns}
          dataSource={data}
          loading={loading}
          rowSelection={rowSelection}
          pagination={false}
          size="small"
          tableLayout="fixed"
          rowClassName={(record) =>
            selectedRowKeys.includes(record.key) ? styles.selectedRow : ""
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
          total={totalPages * pageSize}
          onChange={setPage}
          showSizeChanger={false}
          itemRender={(_, type, originalElement) => {
            if (type === "prev") return <span>‹ Trước</span>;
            if (type === "next") return <span>Sau ›</span>;
            return originalElement;
          }}
        />
      </div>

      {/* Nút mở thông tin đánh giá */}
      <div className={styles.sideAction}>
        <Tooltip title="Thông tin đánh giá" placement="left">
          <Button
            htmlType="button"
            className={styles.infoButton}
            icon={<MessageOutlined />}
            onClick={() => setOpenReviewForm(true)}
          />
        </Tooltip>
      </div>

      {/* Modal thông tin đánh giá */}
      <Modal
        open={openReviewForm}
        onCancel={() => setOpenReviewForm(false)}
        footer={null}
        centered
        width={800}
        closable={false}
        className={styles.reviewModal}
      >
        <div className={styles.reviewForm}>
          <h2 className={styles.reviewTitle}>Thông tin đánh giá</h2>

          <div className={styles.reviewContent}>
            <div className={styles.reviewLeft}>
              <div className={styles.reviewField}>
                <label>
                  Số thứ tự của bạn <span>*</span>
                </label>
                <Input
                  placeholder="Nhập số thứ tự của bạn"
                  value={ticketNumber}
                  onChange={(event) => setTicketNumber(event.target.value)}
                />
              </div>

              <div className={styles.reviewField}>
                <label>
                  Ngày dịch vụ <span>*</span>
                </label>
                <DatePicker
                  className={styles.reviewDate}
                  placeholder="Chọn ngày"
                  format="DD/MM/YYYY"
                  suffixIcon={<CalendarOutlined />}
                  value={serviceDate}
                  onChange={setServiceDate}
                />
              </div>

              <div className={styles.reviewField}>
                <label>
                  Quầy dịch vụ <span>*</span>
                </label>
                <Select
                  mode="multiple"
                  className={styles.reviewCounter}
                  placeholder="Chọn quầy dịch vụ"
                  value={counterIds}
                  loading={loadingCounters}
                  onChange={setCounterIds}
                  options={counters.map((item) => ({
                    label: item.name,
                    value: item.id,
                  }))}
                />
              </div>
            </div>

            <div className={styles.reviewRight}>
              <div className={styles.ratingHeading}>
                Các thông tin đánh giá <span>*</span>
              </div>

              <div className={styles.ratingTable}>
                <div className={styles.ratingHeader}>
                  <div />
                  {ratingOptions.map((option) => (
                    <div key={option.value}>{option.label}</div>
                  ))}
                </div>

                {ratingQuestions.map((question) => (
                  <div className={styles.ratingRow} key={question}>
                    <div className={styles.ratingQuestion}>{question}</div>
                    <Radio.Group
                      value={ratings[question]}
                      onChange={(e) =>
                        handleRatingChange(question, e.target.value)
                      }
                    >
                      {ratingOptions.map((option) => (
                        <Radio key={option.value} value={option.value} />
                      ))}
                    </Radio.Group>
                  </div>
                ))}
              </div>
            </div>
          </div>

          <div className={styles.reviewActions}>
            <Button
              className={styles.cancelReview}
              onClick={() => setOpenReviewForm(false)}
            >
              Hủy bỏ
            </Button>
            <Button
              type="primary"
              className={styles.submitReview}
              onClick={handleSubmitReview}
              loading={submitting}
            >
              Gửi đánh giá
            </Button>
          </div>
        </div>
      </Modal>

      {/* Modal chi tiết đánh giá */}
      <Modal
        title="Chi tiết đánh giá"
        open={!!detail}
        onCancel={() => setDetail(null)}
        footer={null}
        centered
      >
        {detail && (
          <div className={styles.detailContent}>
            <p>
              <b>Mã mẫu đánh giá:</b> {detail.code}
            </p>
            <p>
              <b>Quầy dịch vụ:</b> {detail.counter}
            </p>
            <p>
              <b>Thời gian:</b> {detail.time}
            </p>
            <p>
              <b>Nội dung:</b> {detail.content}
            </p>
            <p>
              <b>Mức đánh giá:</b> {detail.rating}
            </p>
          </div>
        )}
      </Modal>
    </div>
  );
};

export default ReviewList;
