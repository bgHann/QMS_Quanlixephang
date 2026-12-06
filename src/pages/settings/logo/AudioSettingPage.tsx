import { useEffect, useState } from 'react';
import { Button, message } from 'antd';
import { CaretRightOutlined, PauseOutlined } from '@ant-design/icons';
import styles from './AudioSettingPage.module.css';
import { settingService } from '../../../api/services/settingService';
import { SPEED_OPTIONS, VOICE_OPTIONS } from '../../../constants/enums';
import { playClips, stopClips, toFileUrl } from '../../../utils/audio';
import type { AudioTemplate, SpeechSpeed, VoiceRegion } from '../../../types/setting';

const WAVE = [8, 14, 22, 12, 28, 18, 10, 26, 16, 30, 12, 20, 8, 24, 14, 28, 10, 18, 26, 12, 22, 16, 30, 10, 20];

// Dữ liệu mẫu dùng khi nghe thử
const SAMPLE_TICKET = 'A001';
const SAMPLE_COUNTER = '1';

// "Xin mời số thứ tự [...] đến quầy [...]" -> chữ + các chip cam
function renderDescription(text: string) {
    const labels = ['Số thứ tự', 'Số/quầy tên'];
    const parts = text.split('[...]');
    return parts.map((part, i) => (
        <span key={i}>
            {part}
            {i < parts.length - 1 && <span className={styles.chipInline}>{labels[i] ?? '...'}</span>}
        </span>
    ));
}

export default function AudioSettingPage() {
    const [templates, setTemplates] = useState<AudioTemplate[]>([]);
    const [templateId, setTemplateId] = useState<number | null>(null);
    const [savedId, setSavedId] = useState<number | null>(null);
    // TODO: BE chưa có tham số giọng đọc và tốc độ, hiện chỉ dùng trên giao diện
    const [voice, setVoice] = useState<VoiceRegion>('south');
    const [speed, setSpeed] = useState<SpeechSpeed>(1);

    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [previewing, setPreviewing] = useState(false);
    const [playing, setPlaying] = useState(false);

    const selected = templates.find((t) => t.id === templateId);

    useEffect(() => {
        settingService
            .getAudioTemplates()
            .then((list) => {
                setTemplates(list);
                // TODO: BE chưa có API đọc cấu hình đã lưu, tạm chọn câu đầu tiên
                if (list.length > 0) {
                    setTemplateId(list[0].id);
                    setSavedId(list[0].id);
                }
            })
            .catch(() => message.error('Không tải được danh sách câu mẫu'))
            .finally(() => setLoading(false));

        return () => stopClips();
    }, []);

    // Nghe thử: BE trả danh sách file wav, FE phát lần lượt
    const handleListen = async () => {
        if (playing) {
            stopClips();
            setPlaying(false);
            return;
        }
        if (templateId === null) {
            message.warning('Vui lòng chọn câu đọc');
            return;
        }

        setPreviewing(true);
        try {
            const res = await settingService.previewAudio({
                sampleTicketNumber: SAMPLE_TICKET,
                sampleCounterName: SAMPLE_COUNTER,
                templateId,
            });
            setPlaying(true);
            playClips(res.playSequence.map(toFileUrl), speed, () => setPlaying(false));
        } catch (e) {
            message.error('Không nghe thử được');
        } finally {
            setPreviewing(false);
        }
    };

    const handleSubmit = async () => {
        if (templateId === null) {
            message.error('Vui lòng chọn câu đọc');
            return;
        }
        setSaving(true);
        try {
            await settingService.saveAudioConfig({ templateId });
            setSavedId(templateId);
            message.success('Lưu thiết lập audio thành công');
        } catch (e) {
            message.error('Lưu thất bại, vui lòng thử lại');
        } finally {
            setSaving(false);
        }
    };

    return (
        <div className={styles.page}>
            <div className={styles.body}>
                {/* Cột trái */}
                <div className={styles.left}>
                    <div className={styles.label}>Giọng đọc</div>
                    <div className={styles.chipRow}>
                        {VOICE_OPTIONS.map((o) => (
                            <button
                                key={o.value}
                                type="button"
                                className={`${styles.pill} ${voice === o.value ? styles.pillActive : ''}`}
                                onClick={() => setVoice(o.value)}
                            >
                                {o.label}
                            </button>
                        ))}
                    </div>

                    <div className={styles.label}>Tốc độ đọc</div>
                    <div className={styles.chipRow}>
                        {SPEED_OPTIONS.map((s) => (
                            <button
                                key={s}
                                type="button"
                                className={`${styles.pill} ${styles.pillRound} ${speed === s ? styles.pillActive : ''}`}
                                onClick={() => setSpeed(s)}
                            >
                                {s}
                            </button>
                        ))}
                    </div>

                    <div className={styles.label}>Nghe thử</div>
                    <div className={styles.player}>
                        <button
                            type="button"
                            className={styles.playBtn}
                            disabled={previewing}
                            onClick={handleListen}
                        >
                            {playing ? <PauseOutlined /> : <CaretRightOutlined />}
                        </button>
                        <div className={styles.wave}>
                            {WAVE.map((h, i) => (
                                <span
                                    key={i}
                                    className={`${styles.bar} ${playing ? styles.barPlaying : ''}`}
                                    style={{ height: h, animationDelay: `${i * 40}ms` }}
                                />
                            ))}
                        </div>
                    </div>
                </div>

                {/* Cột phải */}
                <div className={styles.right}>
                    <div className={styles.label}>Thiết lập câu đọc</div>
                    <div className={styles.hint}>Chọn một câu mẫu bên dưới để dùng làm câu đọc</div>

                    <div className={styles.editor}>
                        <div className={styles.preview}>
                            {selected ? renderDescription(selected.description) : loading ? 'Đang tải...' : ''}
                        </div>
                    </div>

                    <div className={`${styles.label} ${styles.sampleTitle}`}>Một số câu mẫu</div>
                    <div className={styles.samples}>
                        {templates.map((t) => (
                            <div
                                key={t.id}
                                className={`${styles.sample} ${t.id === templateId ? styles.sampleActive : ''}`}
                                onClick={() => setTemplateId(t.id)}
                            >
                                <div className={styles.sampleName}>{t.name}</div>
                                <div>{renderDescription(t.description)}</div>
                            </div>
                        ))}
                    </div>
                </div>
            </div>

            <div className={styles.footer}>
                <Button className={styles.cancelButton} onClick={() => setTemplateId(savedId)}>
                    Hủy bỏ
                </Button>
                <Button type="primary" className={styles.okButton} loading={saving} onClick={handleSubmit}>
                    Xác nhận
                </Button>
            </div>
        </div>
    );
}