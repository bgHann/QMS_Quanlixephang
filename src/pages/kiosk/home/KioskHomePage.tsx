import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ChevronDown, ChevronUp, MessageSquare } from 'lucide-react';
import { kioskService } from '../../../api/services/kioskService';
import RatingModal from '../../../components/kiosk/RatingModal';
import ServiceCard from '../../../components/kiosk/ServiceCard';
import TicketPopup from '../../../components/kiosk/TicketPopup';
import { ROUTES } from '../../../constants/routes';
import type { KioskService, KioskTicket } from '../../../types/kiosk';
import styles from './KioskHomePage.module.css';

const PAGE_SIZE = 6;
// TODO: lấy từ cấu hình hiển thị (GET display config) khi cần
const UNIT_NAME = 'ỦY BAN NHÂN DÂN THÀNH PHỐ HỒ CHÍ MINH';
const BANNER_TEXT = 'Câu biểu ngữ ở đây';

export default function KioskHomePage() {
    const navigate = useNavigate();
    const [services, setServices] = useState<KioskService[]>([]);
    const [page, setPage] = useState(0);
    const [loading, setLoading] = useState(true);
    const [issuingId, setIssuingId] = useState<number | null>(null);
    const [ticket, setTicket] = useState<KioskTicket | null>(null);
    const [ratingOpen, setRatingOpen] = useState(false);
    const [error, setError] = useState('');

    useEffect(() => {
        let deviceId = '';
        try {
            deviceId = localStorage.getItem('kioskDeviceId') ?? '';
        } catch {
            // bỏ qua nếu trình duyệt chặn localStorage
        }
        if (!deviceId) {
            navigate(ROUTES.KIOSK_LOGIN, { replace: true });
            return;
        }
        kioskService
            .getServices(deviceId)
            .then(setServices)
            .catch(() => setError('Không tải được danh sách dịch vụ'))
            .finally(() => setLoading(false));
    }, [navigate]);

    const pageCount = Math.max(1, Math.ceil(services.length / PAGE_SIZE));
    const visible = services.slice(page * PAGE_SIZE, (page + 1) * PAGE_SIZE);

    const handleSelect = async (service: KioskService) => {
        if (issuingId !== null) return;
        setIssuingId(service.id);
        setError('');
        try {
            setTicket(await kioskService.createTicket(service.id));
        } catch (e) {
            setError(e instanceof Error ? e.message : 'Không lấy được số, vui lòng thử lại');
        } finally {
            setIssuingId(null);
        }
    };

    const renderArrows = (side: 'left' | 'right') => (
        <div className={`${styles.arrows} ${side === 'left' ? styles.arrowsLeft : styles.arrowsRight}`}>
            <button
                className={styles.arrowBtn}
                disabled={page === 0}
                onClick={() => setPage((p) => p - 1)}
            >
                <ChevronUp size={18} />
            </button>
            <button
                className={styles.arrowBtn}
                disabled={page >= pageCount - 1}
                onClick={() => setPage((p) => p + 1)}
            >
                <ChevronDown size={18} />
            </button>
        </div>
    );

    return (
        <div className={styles.page}>
            <div className={styles.card}>
                {renderArrows('left')}
                {renderArrows('right')}

                <div className={styles.header}>
                    <span className={styles.logo}>QMS</span>
                    <div className={styles.unit}>{UNIT_NAME}</div>
                </div>

                <div className={styles.titleRow}>
                    <h2 className={styles.title}>Vui lòng lựa chọn dịch vụ để lấy số thứ tự</h2>
                    <button className={styles.ratingBtn} onClick={() => setRatingOpen(true)}>
                        <MessageSquare size={14} /> Đánh giá
                    </button>
                </div>

                {error && <div className={styles.error}>{error}</div>}

                <div className={styles.grid}>
                    {loading && <div className={styles.empty}>Đang tải...</div>}
                    {!loading && visible.length === 0 && (
                        <div className={styles.empty}>Chưa có dịch vụ nào</div>
                    )}
                    {visible.map((service) => (
                        <ServiceCard
                            key={service.id}
                            service={service}
                            loading={issuingId !== null}
                            onClick={handleSelect}
                        />
                    ))}
                </div>

                <div className={styles.banner}>{BANNER_TEXT}</div>
                <div className={styles.footer}>Powered by Alta Software</div>
            </div>

            <TicketPopup ticket={ticket} onClose={() => setTicket(null)} />
            <RatingModal open={ratingOpen} onClose={() => setRatingOpen(false)} />
        </div>
    );
}