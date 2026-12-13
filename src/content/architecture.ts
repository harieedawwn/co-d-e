import type { FlowEdge, FlowNode } from '../types/lesson';

/** "Inspect Cođe": the app's own file architecture, drawn with the flow widget. */
export const ARCH_NODES: FlowNode[] = [
  { id: 'main', label: 'main.tsx', kind: 'ui', x: 50, y: 9 },
  { id: 'app', label: 'App.tsx', kind: 'ui', x: 30, y: 31 },
  { id: 'header', label: 'Header.tsx', sublabel: 'EN | VI', kind: 'ui', x: 72, y: 31 },
  { id: 'map', label: 'TrackMap', kind: 'ui', x: 12, y: 56 },
  { id: 'shell', label: 'LessonShell', kind: 'logic', x: 37, y: 56 },
  { id: 'lab', label: 'AiLab', sublabel: 'Zod', kind: 'logic', x: 63, y: 56 },
  { id: 'sound', label: 'soundEngine', kind: 'motor', x: 88, y: 56 },
  { id: 'tracks', label: 'tracks + i18n', kind: 'storage', x: 12, y: 84 },
  { id: 'engine', label: 'adaptive Engine', kind: 'logic', x: 37, y: 84 },
  { id: 'store', label: 'useLearner Store', kind: 'store', x: 63, y: 84 },
  { id: 'disk', label: 'localStorage', kind: 'storage', x: 88, y: 84 },
];

export const ARCH_EDGES: FlowEdge[] = [
  { id: 'a1', from: 'main', to: 'app' },
  { id: 'a2', from: 'main', to: 'header' },
  { id: 'a3', from: 'app', to: 'map' },
  { id: 'a4', from: 'app', to: 'shell' },
  { id: 'a5', from: 'app', to: 'lab' },
  { id: 'a6', from: 'header', to: 'sound' },
  { id: 'a7', from: 'tracks', to: 'map' },
  { id: 'a8', from: 'shell', to: 'engine' },
  { id: 'a9', from: 'engine', to: 'store' },
  { id: 'a10', from: 'lab', to: 'store' },
  { id: 'a11', from: 'store', to: 'disk' },
];

const NOTES_EN: Record<string, string> = {
  main: 'Entry point. Loads fonts and styles, then mounts App inside MotionConfig (respects reduced motion).',
  app: 'Decides which screen is showing: calibration, a tab (Tracks, Mastery, Settings), AI Lab, a lesson or the completion screen.',
  header: 'Cođe wordmark, tab navigation, the EN | VI switch and the mute button.',
  map: 'Track Map: four tracks with cover art, lessons and progress.',
  shell: 'Runs one lesson: picks the next card, shows feedback, adaptive banners and keyboard shortcuts. Each card type is its own widget file.',
  lab: 'AI Lab: builds the generator prompt, validates pasted or Gemini JSON with Zod, saves lessons locally.',
  sound: 'Four tiny UI sounds synthesised with the Web Audio API. No audio files, no music.',
  tracks: 'Pre-written lesson data for Tracks 1-4. Read-only.',
  engine: 'Pure functions: mastery m = (k+1)/(n+2), mistake and fast-answer counters, which card comes next.',
  store: 'Zustand store: profile, mastery, completed and custom lessons, settings.',
  disk: 'Browser storage on this device. Export/Import in Settings moves it between devices.',
};

const NOTES_VI: Record<string, string> = {
  main: 'Điểm khởi động. Nạp font và style, rồi gắn App bên trong MotionConfig (tôn trọng chế độ giảm chuyển động).',
  app: 'Quyết định màn hình đang hiện: thiết lập ban đầu, một tab (Lộ trình, Độ thành thạo, Cài đặt), phòng lab AI, bài học hoặc màn hoàn thành.',
  header: 'Logo Cođe, thanh điều hướng, nút EN | VI và nút tắt tiếng.',
  map: 'Bản đồ lộ trình: bốn lộ trình kèm ảnh bìa, danh sách bài và tiến độ.',
  shell: 'Chạy một bài học: chọn thẻ tiếp theo, hiện phản hồi, banner thích nghi và phím tắt. Mỗi loại thẻ là một file widget riêng.',
  lab: 'Phòng lab AI: tạo prompt, kiểm tra JSON dán vào hoặc do Gemini trả về bằng Zod, lưu bài trên máy.',
  sound: 'Bốn âm thanh giao diện nhỏ tạo bằng Web Audio API. Không có file âm thanh, không có nhạc.',
  tracks: 'Dữ liệu bài học viết sẵn cho Lộ trình 1–4, chỉ đọc. Bản tiếng Việt nằm trong src/i18n.',
  engine: 'Các hàm thuần: độ thành thạo m = (k+1)/(n+2), đếm lỗi và trả lời nhanh, chọn thẻ tiếp theo.',
  store: 'Kho Zustand: hồ sơ, độ thành thạo, bài đã học, bài tự tạo, ngôn ngữ và cài đặt.',
  disk: 'Bộ nhớ trình duyệt trên thiết bị này. Xuất/Nhập trong Cài đặt giúp chuyển sang máy khác.',
};

export const ARCH_NOTES = { en: NOTES_EN, vi: NOTES_VI };
