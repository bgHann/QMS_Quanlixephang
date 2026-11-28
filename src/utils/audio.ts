import type { SpeechSpeed } from '../types/setting';

// "/AudioConfigs/S-default.wav" đi qua proxy của React nên dùng nguyên
export const toFileUrl = (path: string) => path;

let current: HTMLAudioElement | null = null;
let stopped = false;

export function stopClips() {
    stopped = true;
    current?.pause();
    current = null;
}

// Phát lần lượt các file, file nào lỗi thì bỏ qua
export async function playClips(urls: string[], speed: SpeechSpeed, onEnd: () => void) {
    stopped = false;

    for (const url of urls) {
        if (stopped) break;

        await new Promise<void>((resolve) => {
            const audio = new Audio(url);
            audio.playbackRate = speed;
            current = audio;
            audio.onended = () => resolve();
            audio.onerror = () => {
                console.warn('Không phát được file âm thanh:', url);
                resolve();
            };
            audio.play().catch(() => resolve());
        });
    }

    onEnd();
}