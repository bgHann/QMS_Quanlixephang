import axios from 'axios';
import type {
    AudioConfigBody,
    AudioPreviewBody,
    AudioPreviewResult,
    AudioTemplate,
    DisplaySetting,
    ThemeColor,
} from '../../types/setting';

// ===== Thiết lập hiển thị =====
const DISPLAY_URL = '/alta-api/api/configs/display'; // tiền tố /alta-api: chờ BE xác nhận
const USE_MOCK_DISPLAY = true;  // thiết lập hiển thị: chưa có API
const USE_MOCK_AUDIO = false;   // thiết lập audio: đã có API
// BE trả tên file ("bg1.png"), cần ghép thành đường dẫn ảnh.
// TODO: hỏi BE ảnh được phục vụ ở thư mục nào (xem trong wwwroot của BE), rồi sửa IMAGE_BASE
const IMAGE_BASE = '/';

interface DisplayConfigDto {
    unitName: string;
    logoUrl: string | null;
    backgroundImageUrl: string | null;
    bannerText: string | null;
    toneColorHex: string | null;
    evaluationTemplateId: number;
}

export interface DisplayFiles {
    background?: File;
    logo?: File;
}

const toImageUrl = (name: string | null) => {
    if (!name) return undefined;
    return /^(https?:|blob:|data:|\/)/.test(name) ? name : IMAGE_BASE + name;
};

// BE bắt buộc gửi evaluationTemplateId khi lưu, FE không có ô này nên nhớ giá trị lần đọc gần nhất
let evaluationTemplateId = 1;

const fromDto = (dto: DisplayConfigDto): DisplaySetting => {
    evaluationTemplateId = dto.evaluationTemplateId ?? evaluationTemplateId;
    return {
        unitName: dto.unitName ?? '',
        bannerText: dto.bannerText ?? '',
        themeColor: dto.toneColorHex ?? '',
        logoUrl: toImageUrl(dto.logoUrl),
        backgroundUrl: toImageUrl(dto.backgroundImageUrl),
    };
};

export const settingService = {
    async getDisplaySetting(): Promise<DisplaySetting> {
        const res = await axios.get<DisplayConfigDto>(DISPLAY_URL); // BE trả thẳng, không có lớp data
        return fromDto(res.data);
    },

    // Lưu: BE nhận multipart/form-data, file ảnh chỉ gửi khi người dùng chọn ảnh mới
    async saveDisplaySetting(body: DisplaySetting, files: DisplayFiles = {}): Promise<DisplaySetting> {
        const form = new FormData();
        form.append('UnitName', body.unitName ?? '');
        form.append('BannerText', body.bannerText ?? '');
        form.append('ToneColorHex', body.themeColor ?? '');
        form.append('EvaluationTemplateId', String(evaluationTemplateId));
        if (files.background) form.append('BackgroundFile', files.background);
        if (files.logo) form.append('LogoFile', files.logo);

        const res = await axios.put<{ message: string; data: DisplayConfigDto }>(DISPLAY_URL, form);
        // BE chưa có trường unitCode nên giữ lại giá trị đang nhập
        return { ...fromDto(res.data.data), unitCode: body.unitCode };
    },

    async getThemeColors(): Promise<ThemeColor[]> {
        const res = await axios.get<ThemeColor[]>(`${DISPLAY_URL}/colors`);
        return res.data;
    },

    // ===== Thiết lập audio (BE trả dữ liệu thẳng, không có lớp data.data) =====
    async getAudioTemplates(): Promise<AudioTemplate[]> {
        const res = await axios.get('/api/v1/configs/audio/AudioTemplates');
        return res.data;
    },

    async saveAudioConfig(body: AudioConfigBody): Promise<void> {
        await axios.put('/api/v1/configs/audio', body);
    },

    async previewAudio(body: AudioPreviewBody): Promise<AudioPreviewResult> {
        const res = await axios.post('/api/v1/configs/audio/preview', body);
        return res.data;
    },
};