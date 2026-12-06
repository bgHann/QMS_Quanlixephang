export interface DisplaySetting {
    backgroundUrl?: string;
    logoUrl?: string;
    unitName: string;      // chuỗi HTML từ ô soạn thảo, ví dụ "<p>Tây Thạnh</p>"
    unitCode?: string;
    bannerText?: string;   // biểu ngữ tuyên truyền
    themeColor: string;    // 1 trong 10 màu cố định
}
export type VoiceRegion = 'south' | 'north';
export type SpeechSpeed = 0.5 | 1 | 1.5 | 2;

export interface AudioSetting {
    voice: VoiceRegion;
    speed: SpeechSpeed;
    template: string; // câu đọc, chứa mã thay thế như {soThuTu}, {quayTen}
}
export interface AudioTemplate {
    id: number;
    name: string;
    description: string; // "Xin mời số thứ tự [...] đến quầy [...]"
}

export interface AudioConfigBody {
    templateId: number;
}

export interface AudioPreviewBody {
    sampleTicketNumber: string;
    sampleCounterName: string;
    templateId: number;
}

export interface AudioPreviewResult {
    playSequence: string[]; // đường dẫn các file wav, phát theo thứ tự
}

export interface ThemeColor {
    name: string;
    hex: string;
}