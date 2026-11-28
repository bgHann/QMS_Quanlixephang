import { useEffect, useState } from 'react';
import { Button, Modal, message } from 'antd';
import CounterCard from './CounterCard';
import { counterService } from '../../api/services/counterService';
import { TRANSFER_ERROR_NOTICE } from '../../constants/enums';
import { CounterSummary, QueueTicket, TransferPriority } from '../../types/counter';
import styles from './TransferModal.module.css';

interface Props {
    open: boolean;
    counterId: string;       // quầy hiện tại (không hiện trong danh sách chọn)
    tickets: QueueTicket[];  // các số cần chuyển
    onClose: () => void;
    onSuccess: () => void;
}

export default function TransferModal({ open, counterId, tickets, onClose, onSuccess }: Props) {
    const [targets, setTargets] = useState<CounterSummary[]>([]);
    const [loading, setLoading] = useState(false);
    const [targetId, setTargetId] = useState<string | null>(null);
    const [priority, setPriority] = useState<TransferPriority | null>(null);
    const [submitting, setSubmitting] = useState(false);
    const [notice, setNotice] = useState<{ title: string; content: string } | null>(null);

    // Mỗi lần mở popup thì tải danh sách quầy đang hoạt động
    useEffect(() => {
        if (!open) return;
        setLoading(true);
        counterService
            .getTransferTargets(counterId)
            .then(setTargets)
            .catch(() => message.error('Không tải được danh sách quầy'))
            .finally(() => setLoading(false));
    }, [open, counterId]);

    const handleSubmit = async () => {
        if (!targetId) {
            message.error('Vui lòng chọn quầy dịch vụ');
            return;
        }
        if (!priority) {
            message.error('Vui lòng chọn độ ưu tiên');
            return;
        }

        setSubmitting(true);
        try {
            await counterService.transferTickets(counterId, tickets, targetId, priority);
            message.success('Đã gửi yêu cầu chuyển quầy');
            onSuccess();
        } catch (error) {
            const code = (error as { code?: string }).code;
            const known = code ? TRANSFER_ERROR_NOTICE[code] : undefined;
            if (known) {
                setNotice(known); // popup lỗi theo SRS
            } else {
                message.error(error instanceof Error ? error.message : 'Chuyển quầy thất bại');
            }
        } finally {
            setSubmitting(false);
        }
    };

    return (
        <>
            <Modal
                open={open}
                onCancel={onClose}
                afterClose={() => {
                    setTargetId(null);
                    setPriority(null);
                }}
                footer={null}
                centered
                width={720}
                className={styles.modal}
            >
                <div className={styles.title}>Vui lòng chọn quầy dịch vụ để chuyển</div>

                {/* Danh sách quầy */}
                <div className={styles.grid}>
                    {loading ? (
                        <div className={styles.empty}>Đang tải...</div>
                    ) : targets.length === 0 ? (
                        <div className={styles.empty}>Không có quầy nào đang hoạt động</div>
                    ) : (
                        targets.map((c) => (
                            <CounterCard
                                key={c.id}
                                counter={{ ...c, inUse: true }} // tất cả quầy ở đây hiện kiểu thẻ cam
                                selected={targetId === c.id}
                                onClick={() => setTargetId((prev) => (prev === c.id ? null : c.id))}
                            />
                        ))
                    )}
                </div>

                {/* Độ ưu tiên */}
                <div className={styles.priorityLabel}>
                    Độ ưu tiên<span className={styles.required}>*</span>
                </div>
                <div className={styles.priorityRow}>
                    <button
                        type="button"
                        className={`${styles.pill} ${priority === 'NONE' ? styles.pillActive : ''}`}
                        onClick={() => setPriority('NONE')}
                    >
                        Không ưu tiên
                    </button>
                    <button
                        type="button"
                        className={`${styles.pill} ${priority === 'PRIORITY' ? styles.pillActive : ''}`}
                        onClick={() => setPriority('PRIORITY')}
                    >
                        Ưu tiên
                    </button>
                </div>

                <div className={styles.footer}>
                    <Button className={styles.cancelButton} onClick={onClose}>
                        Hủy bỏ
                    </Button>
                    <Button
                        type="primary"
                        className={styles.okButton}
                        loading={submitting}
                        onClick={handleSubmit}
                    >
                        Xác nhận
                    </Button>
                </div>
            </Modal>

            {/* Popup lỗi do BE từ chối */}
            <Modal
                open={notice !== null}
                title={notice?.title}
                centered
                onCancel={() => setNotice(null)}
                footer={
                    <Button type="primary" onClick={() => setNotice(null)}>
                        Đóng
                    </Button>
                }
            >
                {notice?.content}
            </Modal>
        </>
    );
}