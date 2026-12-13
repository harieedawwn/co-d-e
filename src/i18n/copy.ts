import type { Locale } from './types';

export const DECO_ASSETS = {
  folderTree: '/assets/deco-folder-tree.webp',
  terminalWindow: '/assets/deco-terminal-window.webp',
  microchipCpu: '/assets/deco-microchip-cpu.webp',
  robotArm: '/assets/deco-robot-arm.webp',
  rubberDuck: '/assets/deco-rubber-duck.webp',
  booksCoffee: '/assets/deco-books-coffee.webp',
  gearNetwork: '/assets/deco-gear-network.webp',
  compassMap: '/assets/deco-compass-map.webp',
} as const;

export const UI_COPY = {
  en: {
    nav: {
      tracks: 'Tracks',
      mastery: 'Mastery',
      settings: 'Settings',
      aiLab: 'AI Lab',
      inspectCode: 'Inspect Cođe',
    },
    status: {
      solid: 'Solid',
      gettingThere: 'Getting there',
      needsReview: 'Needs review',
      notStarted: 'Not started',
      lessonComplete: 'Lesson Complete',
      watchVariables: 'Watch Variables',
    },
    buttons: {
      check: 'Check',
      run: 'Run',
      stepThrough: 'Step through',
      reset: 'Reset',
      continue: 'Continue',
      skip: 'Skip',
      skipThis: 'Skip this',
      finishLesson: 'Finish lesson',
      backToQuestion: 'Back to the full question',
    },
    onboarding: {
      welcome: {
        headline: "Let's tune your starting point.",
        subtext:
          'Three quick steps so we never bore you with basics or drop you in the deep end. Takes under a minute.',
        cta: 'Start calibration',
      },
      step1: {
        question: 'How comfortable are you with writing code right now?',
        stops: [
          { id: 'brand_new', label: 'Brand new', desc: 'I have never written a line of code.' },
          { id: 'dabbled', label: 'Dabbled', desc: 'I have seen Python or Scratch before, mostly following tutorials.' },
          { id: 'getting_there', label: 'Getting there', desc: 'I know variables and loops, and I can solve small exercises.' },
          { id: 'builder', label: 'Builder', desc: 'I write my own scripts or small projects from scratch.' },
        ],
      },
      step2: {
        prompt:
          'No pressure, just trust your gut. Look at these three lines of Python and guess what prints at the end.',
        helper: 'Not sure? Tap Skip this and we will start from square one.',
      },
      step3: {
        question: 'When you hit a brand new concept, how do you like to tackle it?',
        options: [
          { id: 'puzzle_first', title: 'Jump straight in.', desc: 'Give me an interactive puzzle first and let me figure out the pattern.' },
          { id: 'big_picture', title: 'Show the big picture.', desc: 'Explain how it works under the hood before I try it myself.' },
          { id: 'break_it', title: 'Learn by breaking.', desc: 'Hand me buggy code so I can poke at it and fix what is wrong.' },
        ],
      },
    },
    tracks: {
      'track-1-python': {
        title: 'Python Foundations',
        description: 'Build your core programming toolkit with variables, decisions, loops, and reusable functions.',
      },
      'track-2-systems': {
        title: 'Systems Thinking',
        description: 'See how files, data flows, state, and events wire together inside a real working app.',
      },
      'track-3-control': {
        title: 'Control & Automation',
        description: 'Design smart logic using sensors, feedback loops, and state machines that react to the world.',
      },
      'track-4-under-the-hood': {
        title: 'Under the Hood',
        description: 'Peel back the abstraction to see memory, references, and how machines execute instructions like C.',
      },
    },
    feedback: {
      correct: [
        'Spot on. You traced that cleanly.',
        'Exact match. Your mental model is clicking.',
        'Nailed it. Ready for the next layer?',
        'Clean logic. That is exactly what the machine does.',
      ],
      incorrect: [
        'Not quite. Watch how the value changes on line 2.',
        'Close, but the computer reads this a bit more literally. Try stepping through it.',
        'That tripped the logic. Take another look at the order of operations.',
      ],
    },
    adaptive: {
      scaffold: {
        title: "Let's zoom in on one piece.",
        body: 'This step packs two ideas together. I broke it into a smaller check so you can isolate what is happening first.',
        cta: 'Try the smaller step',
      },
      levelUp: {
        title: 'You are flying through these.',
        body: 'You have nailed the last few cards without hesitation. Want to skip the warmups and jump straight to the tougher edge cases?',
        primaryCta: 'Bump up the difficulty',
        secondaryCta: 'Stay at this pace',
      },
    },
    tags: {
      Explore: 'Explore',
      Predict: 'Predict',
      Debug: 'Debug',
      Build: 'Build',
      System: 'System',
      Memory: 'Memory',
      Challenge: 'Challenge',
    },
    skillNames: {
      'py-variables': 'Variables',
      'py-reassignment': 'Reassignment',
      'py-swap': 'Value Swap',
      'py-branching': 'Branching',
      'py-loops': 'Loops',
      'sys-data-flow': 'Data Flow',
      'sys-ssot': 'SSOT',
      'ctrl-feedback': 'Feedback Loops',
      'ctrl-fsm': 'State Machines',
      'mem-references': 'References',
      'mem-pointers': 'Pointers',
    },
  },
  vi: {
    nav: {
      tracks: 'Lộ trình',
      mastery: 'Độ thành thạo',
      settings: 'Cài đặt',
      aiLab: 'Phòng lab AI',
      inspectCode: 'Soi mã Cođe',
    },
    status: {
      solid: 'Nắm chắc',
      gettingThere: 'Đang tiến bộ',
      needsReview: 'Cần ôn lại',
      notStarted: 'Chưa học',
      lessonComplete: 'Hoàn thành bài học',
      watchVariables: 'Theo dõi biến',
    },
    buttons: {
      check: 'Kiểm tra',
      run: 'Chạy thử',
      stepThrough: 'Chạy từng dòng',
      reset: 'Làm lại',
      continue: 'Tiếp tục',
      skip: 'Bỏ qua',
      skipThis: 'Bỏ qua bước này',
      finishLesson: 'Hoàn tất bài học',
      backToQuestion: 'Quay lại câu hỏi chính',
    },
    onboarding: {
      welcome: {
        headline: 'Chọn đúng điểm xuất phát cho bạn.',
        subtext:
          'Ba bước nhanh để bài học không quá dễ gây chán, cũng không quá khó làm bạn bị ngợp. Chỉ mất chưa tới một phút.',
        cta: 'Bắt đầu thiết lập',
      },
      step1: {
        question: 'Hiện tại bạn quen với việc viết code đến mức nào?',
        stops: [
          { id: 'brand_new', label: 'Mới tinh', desc: 'Mình chưa từng viết một dòng code nào.' },
          { id: 'dabbled', label: 'Từng xem qua', desc: 'Mình từng thấy Python hoặc Scratch rồi, chủ yếu là gõ theo hướng dẫn.' },
          { id: 'getting_there', label: 'Đã có nền tảng', desc: 'Mình biết dùng variable, loop và tự giải được các bài tập nhỏ.' },
          { id: 'builder', label: 'Đã tự code được', desc: 'Mình tự viết được script hoặc dự án nhỏ từ đầu.' },
        ],
      },
      step2: {
        prompt:
          'Không cần áp lực, cứ đoán theo trực giác của bạn. Nhìn ba dòng Python dưới đây và đoán xem màn hình sẽ in ra gì ở cuối.',
        helper: 'Chưa chắc chắn? Bấm Bỏ qua bước này để bắt đầu từ con số không.',
      },
      step3: {
        question: 'Khi gặp một khái niệm hoàn toàn mới, bạn thích tiếp cận theo kiểu nào?',
        options: [
          { id: 'puzzle_first', title: 'Thử tay luôn.', desc: 'Đưa ngay bài đố tương tác để mình tự mày mò tìm ra quy luật.' },
          { id: 'big_picture', title: 'Hiểu bản chất trước.', desc: 'Giải thích rõ cơ chế hoạt động bên dưới rồi mình mới làm thử.' },
          { id: 'break_it', title: 'Học bằng cách phá lỗi.', desc: 'Đưa sẵn đoạn code đang lỗi để mình chọc ngoáy và tự sửa lại cho đúng.' },
        ],
      },
    },
    tracks: {
      'track-1-python': {
        title: 'Nền tảng Python',
        description: 'Xây dựng bộ công cụ lập trình cốt lõi với variable, câu lệnh rẽ nhánh, loop và hàm có thể tái sử dụng.',
      },
      'track-2-systems': {
        title: 'Tư duy hệ thống',
        description: 'Khám phá cách các file, luồng dữ liệu, state và event kết nối với nhau bên trong một ứng dụng thực tế.',
      },
      'track-3-control': {
        title: 'Điều khiển và Tự động hóa',
        description: 'Thiết kế logic thông minh bằng cảm biến, vòng phản hồi và state machine để phản ứng với thế giới thực.',
      },
      'track-4-under-the-hood': {
        title: 'Bên dưới lớp code',
        description: 'Bóc tách lớp vỏ trừu tượng để thấy bộ nhớ, tham chiếu và cách máy tính thực sự thực thi lệnh giống như trong C.',
      },
    },
    feedback: {
      correct: [
        'Chuẩn xác. Bạn lần theo luồng chạy rất mượt.',
        'Khớp hoàn toàn. Tư duy mô phỏng trong đầu bạn đang bắt nhịp rất tốt.',
        'Chuẩn không cần chỉnh. Sẵn sàng sang lớp kiến thức tiếp theo chưa?',
        'Logic rất gọn. Máy tính thực sự xử lý đúng y như vậy.',
      ],
      incorrect: [
        'Chưa đúng lắm. Hãy để ý cách giá trị thay đổi ở dòng 2.',
        'Gần đúng rồi, nhưng máy tính đọc lệnh máy móc hơn một chút. Thử bấm chạy từng dòng xem sao.',
        'Logic bị vấp ở đoạn này rồi. Xem lại thứ tự thực thi các dòng lệnh nhé.',
      ],
    },
    adaptive: {
      scaffold: {
        title: 'Cùng phóng to vào một chi tiết nhé.',
        body: 'Bước này gộp liền hai ý cùng lúc. Bài tập đã được tách thành một kiểm tra nhỏ hơn để bạn cô lập và nhìn rõ chuyện gì đang xảy ra trước đã.',
        cta: 'Thử bước nhỏ hơn',
      },
      levelUp: {
        title: 'Bạn đang lướt qua cực nhanh.',
        body: 'Bạn vừa xử lý gọn gàng mấy thẻ liên tiếp mà không chút chần chừ. Muốn bỏ qua phần khởi động và nhảy thẳng sang các tình huống hóc búa hơn không?',
        primaryCta: 'Tăng độ khó',
        secondaryCta: 'Giữ nguyên nhịp này',
      },
    },
    tags: {
      Explore: 'Khám phá',
      Predict: 'Dự đoán',
      Debug: 'Debug',
      Build: 'Lắp ghép',
      System: 'Hệ thống',
      Memory: 'Bộ nhớ',
      Challenge: 'Thử thách',
    },
    skillNames: {
      'py-variables': 'Biến (Variables)',
      'py-reassignment': 'Gán lại giá trị',
      'py-swap': 'Hoán đổi (Swap)',
      'py-branching': 'Rẽ nhánh',
      'py-loops': 'Vòng lặp (Loops)',
      'sys-data-flow': 'Luồng dữ liệu',
      'sys-ssot': 'SSOT',
      'ctrl-feedback': 'Vòng phản hồi',
      'ctrl-fsm': 'State Machine',
      'mem-references': 'Tham chiếu',
      'mem-pointers': 'Con trỏ (Pointers)',
    },
  },
} as const;

export function getUiCopy(locale: Locale) {
  return UI_COPY[locale];
}
