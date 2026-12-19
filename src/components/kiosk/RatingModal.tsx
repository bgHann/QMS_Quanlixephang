import { useEffect, useState } from 'react';
import { Input, Modal, Radio, Select } from 'antd';
import { kioskService } from '../../api/services/kioskService';
import type { KioskCounterOption } from '../../types/kiosk';
import styles from './RatingModal.module.css';

const AUTO_CLOSE_SECONDS = 120;

// TODO: lấy từ API khi BE có
const CRITERIA = [
    { key: 'time', label: 'Thời gian xử lý' },
    { key: 'attitude', label: 'Thái độ nhân viên' },
    { key: 'facility', label: 'Vật chất trang thiết bị' },
    { key: 'satisfaction', label: 'Mức độ hài lòng của bạn' },
];

const LEVELS = [
    { value: 1, label: 'Tệ' },
    { value: 2, label: 'Bình thường' },
    { value: 3, label: 'Tốt' },
    { value: 4, label: 'Rất tốt' },
];

interface Props {
    open: boolean;
    onClose: () => void;
}

export default function RatingModal({ open, onClose }: Props) {
    const [counters, setCounters] = useState<KioskCounterOption[]>([]);
    const [ticketNumber, setTicketNumber] = useState('');
    const [counterId, setCounterId] = useState<number | undefined>();
    const [scores, setScores] = useState<Record<string, number>>({});
    const [comment, setComment] = useState('');
    const [secondsLeft, setSecondsLeft] = useState(AUTO_CLOSE_SECONDS);
    const [submitting, setSubmitting] = useState(false);
    const [loadingCounters, setLoadingCounters] = useState(false);
    const [error, setError] = useState('');

    useEffect(() => {
        if (!open) return;
        setTicketNumber('');
        setCounterId(undefined);
        setScores({});
        setComment('');
        setError('');
        setLoadingCounters(true);
        kioskService.getCounterOptions()
            .then(setCounters)
            .catch((loadError: unknown) => {
                setError(
                    loadError instanceof Error
                        ? loadError.message
                        : 'Không thể tải danh sách quầy',
                );
            })
            .finally(() => setLoadingCounters(false));

        let left = AUTO_CLOSE_SECONDS;
        setSecondsLeft(left);
        const timer = setInterval(() => {
            left -= 1;
            setSecondsLeft(left);
            if (left <= 0) {
                clearInterval(timer);
                onClose();
            }
        }, 1000);
        return () => clearInterval(timer);
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [open]);

    const handleSubmit = async () => {
        if (!ticketNumber.trim() || !counterId || CRITERIA.some((c) => !scores[c.key])) {
            setError('Vui lòng nhập số thứ tự, chọn quầy và đánh giá đủ các tiêu chí');
            return;
        }
        setSubmitting(true);
        try {
            await kioskService.submitRating({ ticketNumber: ticketNumber.trim(), counterId, scores, comment });
            onClose();
        } catch (submitError: unknown) {
            setError(
                submitError instanceof Error
                    ? submitError.message
                    : 'Gửi đánh giá không thành công, vui lòng thử lại',
            );
        } finally {
            setSubmitting(false);
        }
    };

    return (
        <Modal open={open} footer={null} closable={false} centered width={760} onCancel={onClose}>
            <h2 className={styles.title}>Thông tin đánh giá</h2>

            <div className={styles.grid}>
                <div className={styles.col}>
                    <label className={styles.label}>Số thứ tự của bạn <b>*</b></label>
                    <Input
                        placeholder="Nhập số thứ tự của bạn"
                        value={ticketNumber}
                        onChange={(e) => setTicketNumber(e.target.value)}
                    />

                    <label className={styles.label}>Các thông tin đánh giá <b>*</b></label>
                    <div className={styles.matrix}>
                        <div />
                        {LEVELS.map((l) => (
                            <div key={l.value} className={styles.levelHead}>{l.label}</div>
                        ))}
                        {CRITERIA.map((c) => (
                            <div key={c.key} className={styles.row}>
                                <div className={styles.criteria}>{c.label}</div>
                                {LEVELS.map((l) => (
                                    <div key={l.value} className={styles.cell}>
                                        <Radio
                                            checked={scores[c.key] === l.value}
                                            onChange={() => setScores((prev) => ({ ...prev, [c.key]: l.value }))}
                                        />
                                    </div>
                                ))}
                            </div>
                        ))}
                    </div>
                </div>

                <div className={styles.col}>
                    <label className={styles.label}>Quầy dịch vụ <b>*</b></label>
                    <Select
                        placeholder="Chọn quầy"
                        value={counterId}
                        options={counters}
                        loading={loadingCounters}
                        onChange={setCounterId}
                    />
                    <label className={styles.label}>Ý kiến khác</label>
                    <Input.TextArea
                        rows={4}
                        placeholder="Nhập nội dung"
                        value={comment}
                        onChange={(e) => setComment(e.target.value)}
                    />
                </div>
            </div>

            {error && <div className={styles.error}>{error}</div>}

            <div className={styles.footer}>
                <div className={styles.hint}>
                    Cửa sổ sẽ tự động đóng trong <b>{secondsLeft}</b> giây
                </div>
                <div className={styles.actions}>
                    <button className={styles.cancelBtn} onClick={onClose}>Hủy bỏ</button>
                    <button className={styles.okBtn} onClick={handleSubmit} disabled={submitting}>
                        Xác nhận
                    </button>
                </div>
            </div>
        </Modal>
    );
}