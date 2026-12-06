// Phát lần lượt các file âm thanh BE trả về trong audioSequence
export function playAudioSequence(files: string[]): Promise<void> {
    return new Promise((resolve) => {
        let index = 0;
        const playNext = () => {
            if (index >= files.length) {
                resolve();
                return;
            }
            const audio = new Audio(files[index]);
            index += 1;
            audio.onended = playNext;
            audio.onerror = playNext; // file lỗi thì bỏ qua, phát file kế tiếp
            audio.play().catch(playNext);
        };
        playNext();
    });
}

// Tạm thời: ghép số thứ tự từ audioSequence (phần giữa welcome và come-to)
export function ticketNumberFromAudio(files: string[] = []): string {
    const start = files.findIndex((f) => f.includes('welcome'));
    const end = files.findIndex((f) => f.includes('come-to'));
    if (end === -1) return '';
    return files
        .slice(start + 1, end)
        .map((f) => (f.split('/').pop() ?? '').split('-')[0])
        .join('');
}