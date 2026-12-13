export interface CardViOverride {
  headline?: string;
  body?: string;
  mentalModelNote?: string;
  takeaway?: string;
  correctFeedback?: string;
  choices?: string[];
  optionStatusLabels?: string[];
  microCheck?: {
    prompt: string;
    options: string[];
    explanation: string;
  };
}

export interface LessonViOverride {
  title: string;
  subtitle: string;
  cards: Record<string, CardViOverride>;
}

export const LESSONS_VI: Record<string, LessonViOverride> = {
  't1-l1-variables': {
    title: 'Biến và State động',
    subtitle: 'Cách một chương trình ghi nhớ và cập nhật giá trị qua từng dòng code.',
    cards: {
      't1-l1-c1': {
        headline: 'Biến là một chiếc hộp có dán nhãn, không phải sự thật bất biến.',
        body: 'Trong toán học, x = 5 là một khẳng định cố định. Trong lập trình, đó chỉ là giá trị chụp lại tại một thời điểm. Bấm các nút bên dưới để gán lại giá trị cho battery và xem thanh trạng thái phản ứng ngay lập tức.',
        mentalModelNote: 'Mỗi phép gán (=) đều thay thế hoàn toàn giá trị nằm trong hộp biến trước đó. Giá trị cũ biến mất ngay lập tức.',
        optionStatusLabels: ['Trạng thái: Sẵn sàng', 'Trạng thái: Sẵn sàng', 'Trạng thái: Pin yếu'],
        takeaway: 'Hãy để ý cách giá trị cũ biến mất ngay khoảnh khắc bạn gán giá trị mới.',
      },
      't1-l1-c2': {
        headline: 'Lần theo giá trị từ trên xuống dưới.',
        body: 'Python chạy từng dòng một theo đúng thứ tự. Trước khi bấm Chạy thử, hãy đoán xem points sẽ giữ giá trị nào ở cuối cùng?',
        mentalModelNote: 'Hãy đọc code như một dòng thời gian, không phải phương trình tĩnh. Chỉ phép gán sau cùng được giữ lại.',
        microCheck: {
          prompt: 'Tạm bỏ qua dòng 1–3. Sau khi dòng 4 chạy (`points = 5`), bên trong `points` chứa số nào?',
          options: ['5', '35', '20'],
          explanation: 'Gán `points = 5` không cộng thêm 5 — nó ghi đè toàn bộ chiếc hộp bằng số 5.',
        },
        correctFeedback: 'Chính xác. Dòng 4 đã ghi đè hoàn toàn con số 30 bạn vừa tính. Máy tính chỉ nhớ phép gán sau cùng.',
        takeaway: 'Thứ tự chạy quyết định tất cả: phép gán sau cùng luôn thắng.',
      },
      't1-l1-c3': {
        headline: 'Tại sao người chơi bị kẹt mãi ở level 1?',
        body: 'Đoạn code này lẽ ra phải tăng cấp cho người chơi bằng cách cộng thêm 1 vào cấp hiện tại, nhưng nó lúc nào cũng in ra 1. Bấm vào dòng bị lỗi và chọn cách sửa đúng.',
        microCheck: {
          prompt: 'Khi Python gặp `level = level + 1`, nó tính vế nào của dấu `=` trước?',
          options: ['Vế phải (đọc giá trị level cũ rồi cộng 1)', 'Vế trái trước'],
          explanation: 'Python luôn tính xong vế phải trước, rồi mới lưu kết quả vào tên biến ở vế trái.',
        },
        correctFeedback: 'Sửa rất gọn. Đặt level ở vế phải giúp máy đọc giá trị cũ trước, cộng thêm 1, rồi lưu kết quả mới ngược lại vào chính biến đó.',
        takeaway: 'Tự cập nhật (`x = x + 1`) luôn đọc state cũ trước khi ghi state mới.',
      },
      't1-l1-c4': {
        headline: 'Đổi chỗ hai giá trị mà không làm mất cái nào.',
        body: 'Bạn có hai chiếc cốc, cup_a đang chứa "coffee" và cup_b đang chứa "tea". Nếu viết thẳng cup_a = cup_b, giá trị "coffee" sẽ bị ghi đè và mất vĩnh viễn. Hãy sắp xếp ba dòng lệnh dưới đây để hoán đổi chúng gọn gàng bằng một biến tạm temp đang trống.',
        microCheck: {
          prompt: 'Trước khi ghi đè `"tea"` vào `cup_a`, ta cần cất tạm `"coffee"` ở dòng nào trước?',
          options: ['temp = cup_a', 'cup_b = temp'],
          explanation: 'Cất `cup_a` sang `temp` trước giúp giữ `"coffee"` an toàn trong lúc chép `"tea"` đè lên.',
        },
        correctFeedback: 'Bạn vừa giải quyết một trong những mẫu tư duy kinh điển nhất của khoa học máy tính. Vì state bị ghi đè ngay lập tức, việc giữ một bản sao dự phòng trong temp sẽ giúp dữ liệu không bị mất.',
        takeaway: 'Biến tạm (temp) bảo vệ dữ liệu khỏi bị ghi đè khi hoán đổi.',
      },
    },
  },
  't1-l2-branching': {
    title: 'Rẽ nhánh và Điều kiện',
    subtitle: 'Cách chương trình chọn đúng một nhánh và bỏ qua phần còn lại.',
    cards: {
      't1-l2-c1': {
        headline: 'Chỉ nhánh đúng đầu tiên được chạy.',
        body: 'Bấm chọn các mức nhiệt độ khác nhau để xem Python chọn nhánh nào trong chuỗi if / elif / else.',
        optionStatusLabels: ['Nhánh 1 -> AC Max', 'Nhánh 2 -> Eco Fan', 'Nhánh 3 -> Standby'],
        takeaway: 'Hễ một nhánh if hoặc elif khớp, Python bỏ qua toàn bộ các nhánh còn lại trong chuỗi.',
      },
      't1-l2-c2': {
        headline: 'Tại sao 95 điểm vẫn chỉ được xếp loại "Pass"?',
        body: 'Vì Python kiểm tra từ trên xuống dưới, một điều kiện quá rộng đặt sớm sẽ chặn mất các nhánh phía sau. Bấm dòng lỗi và chọn cách sửa.',
        correctFeedback: 'Bắt lỗi chuẩn. Đặt điều kiện chặt nhất (`>= 90`) lên đầu để `>= 50` không chặn mất điểm cao.',
        takeaway: 'Trong chuỗi if/elif, thứ tự rất quan trọng — luôn đặt luật chặt nhất lên trên.',
      },
    },
  },
  't1-l3-loops': {
    title: 'Vòng lặp và Biến cộng dồn',
    subtitle: 'Lặp lại công việc gọn gàng mà không bị kẹt vô hạn.',
    cards: {
      't1-l3-c1': {
        headline: 'Theo dõi tổng tăng dần qua từng vòng.',
        body: 'Vòng lặp này cộng dồn ba mức giá vào biến total. Hãy đoán giá trị cuối của total trước khi chạy từng dòng.',
        correctFeedback: 'Lần vết rất gọn. Mỗi vòng lặp lấy total mới nhất để cộng tiếp cho vòng sau.',
        takeaway: 'Biến cộng dồn bắt đầu từ 0 và mang state đi qua từng vòng lặp.',
      },
    },
  },
  't2-l1-files-talk': {
    title: 'Cách các File nói chuyện với nhau',
    subtitle: 'Bóc lớp sắp xếp thư mục để thấy luồng dữ liệu thật chạy giữa các module.',
    cards: {
      't2-l1-c1': {
        headline: 'App gọn gàng luôn tách việc rõ cho từng file.',
        body: 'Bấm Chạy thử để xem một cú click nút đi từ giao diện UI, qua luật xử lý, vào state trung tâm rồi lưu xuống bộ nhớ.',
        correctFeedback: 'Mỗi file chỉ làm đúng một nhiệm vụ và dữ liệu chảy sạch theo một chiều duy nhất.',
        takeaway: 'Sắp xếp file tốt thực chất là giữ cho luồng dữ liệu chảy một chiều rõ ràng.',
      },
      't2-l1-c2': {
        headline: 'Chuyện gì vỡ khi đứt dây nối với storage?',
        body: 'Đường nối từ store.ts sang storage.json đã bị ngắt. Người dùng ghi được 50 điểm rồi bấm tải lại trang (F5). Chuyện gì xảy ra?',
        choices: [
          'Màn hình vẫn hiện 50 điểm, nhưng bấm F5 tải lại sẽ mất sạch về 0.',
          'App bị crash ngay trước khi kịp bấm nút.',
          'Không sao cả — store.ts tự nhớ mãi mãi.',
        ],
        correctFeedback: 'Chuẩn xác. State trên RAM cập nhật giao diện ngay, nhưng không lưu xuống storage thì tải lại trang sẽ mất hết.',
        takeaway: 'State trên bộ nhớ chạy nhanh nhưng tạm thời; lưu trữ lâu dài là một lớp tách biệt.',
      },
      't2-l1-c3': {
        headline: 'Nối trọn luồng xử lý một cú click từ đầu đến cuối.',
        body: 'Sắp xếp đúng 4 bước trong kiến trúc luồng dữ liệu một chiều của một ứng dụng hiện đại.',
        correctFeedback: 'Khớp hoàn toàn. Chu trình một chiều này là xương sống của các ứng dụng như React.',
        takeaway: 'Input -> Logic -> State -> UI giúp dự án lớn luôn dễ kiểm soát.',
      },
    },
  },
  't2-l2-single-source': {
    title: 'Single Source of Truth (SSOT)',
    subtitle: 'Tại sao lưu trùng cùng một state ở hai file lại đẻ ra lỗi khó tìm.',
    cards: {
      't2-l2-c1': {
        headline: 'Một nguồn dữ liệu gốc giữ mọi màn hình đồng bộ.',
        body: 'Bấm đổi cartCount ở store trung tâm để thấy cả ba khu vực giao diện tự cập nhật cùng lúc mà không bao giờ lệch nhau.',
        optionStatusLabels: ['Cả 3 khu vực đồng bộ: 0', 'Cả 3 khu vực đồng bộ: 3', 'Cả 3 khu vực đồng bộ: 9'],
        takeaway: 'Mỗi dữ liệu chỉ nên lưu ở đúng một nơi gốc, mọi giao diện khác chỉ đọc ra từ đó.',
      },
    },
  },
  't3-l1-feedback': {
    title: 'Vòng phản hồi: Giữ thăng bằng Drone',
    subtitle: 'Cách máy móc tự đo sai lệch và điều chỉnh lực đẩy tự động.',
    cards: {
      't3-l1-c1': {
        headline: 'Mức điều chỉnh phụ thuộc vào độ lớn của sai số.',
        body: 'Chiếc drone cần giữ độ cao target = 10m. Bấm chọn các độ cao hiện tại để xem bộ điều khiển tính error = target - current và chỉnh lực đẩy mô-tơ.',
        optionStatusLabels: ['error = +4 -> Tăng lực đẩy', 'error = 0 -> Giữ ổn định', 'error = -3 -> Giảm lực đẩy'],
        takeaway: 'Phản hồi âm (negative feedback) luôn đẩy hệ thống ngược chiều sai số để kéo về mục tiêu.',
      },
      't3-l1-c2': {
        headline: 'Cứu chiếc drone đang bay mất kiểm soát.',
        body: 'Ai đó đảo nhầm dấu bộ điều khiển sang phản hồi dương. Giờ drone càng bay quá cao nó lại càng tăng ga mạnh hơn! Chọn cách sửa đúng.',
        choices: [
          'Đảo ngược dấu để khi bay quá cao thì giảm lực đẩy (phản hồi âm).',
          'Nhân đôi hệ số gain để nó phản ứng nhanh hơn nữa.',
          'Ngắt kết nối cảm biến độ cao.',
        ],
        correctFeedback: 'Chuẩn không cần chỉnh. Phản hồi âm kéo hệ thống về điểm cân bằng, còn phản hồi dương phóng đại sai số gây mất kiểm soát.',
        takeaway: 'Muốn hệ thống tự ổn định thì phải đẩy ngược lại sai số, không bao giờ đẩy thuận chiều.',
      },
    },
  },
  't3-l2-state-machines': {
    title: 'State Machine (Máy trạng thái)',
    subtitle: 'Tại sao chia trạng thái rõ ràng đánh bại mớ if-else chằng chịt trong robot.',
    cards: {
      't3-l2-c1': {
        headline: 'Sắp xếp phản xạ tránh vật cản cho robot giao hàng.',
        body: 'Sắp xếp đúng thứ tự 3 bước chuyển trạng thái khi robot đang di chuyển thì gặp tường phía trước.',
        correctFeedback: 'Chuyển trạng thái rất gọn. Vì tại mỗi thời điểm robot chỉ ở đúng một trạng thái, các lỗi xung đột vô lý biến mất hoàn toàn.',
        takeaway: 'State machine giúp hành vi robot phức tạp trở nên minh bạch và ít bug.',
      },
    },
  },
  't4-l1-copy-vs-ref': {
    title: 'Sao chép giá trị vs. Tham chiếu',
    subtitle: 'Tại sao sửa biến B đôi khi lại âm thầm làm thay đổi luôn biến A trong bộ nhớ.',
    cards: {
      't4-l1-c1': {
        headline: 'Hai tên biến có thể cùng trỏ về đúng một ô nhớ.',
        body: 'Khi viết list_b = list_a trong Python (hoặc chép con trỏ trong C), máy không nhân bản dữ liệu — cả hai nhãn cùng trỏ về địa chỉ 0x05. Đoán xem list_a[0] thành bao nhiêu sau khi chạy list_b[0] = 99.',
        correctFeedback: 'Khớp hoàn toàn. Vì cả hai cùng trỏ vào ô 0x05, sửa qua list_b là sửa trực tiếp lên vùng nhớ dùng chung.',
        takeaway: 'Tham chiếu chỉ chép địa chỉ, không chép bản sao dữ liệu ở địa chỉ đó.',
      },
      't4-l1-c2': {
        headline: 'Lần theo con trỏ C thật trong RAM.',
        body: 'Trong C, &x lấy địa chỉ ô nhớ của x, còn *p ghi thẳng vào ô nhớ mà p đang trỏ tới. Giá trị cuối cùng của x là bao nhiêu?',
        correctFeedback: 'Lần vết chuẩn xác. *p đi theo mũi tên từ 0x04 sang 0x02 rồi ghi đè 42 thành 100 trực tiếp trong RAM.',
        takeaway: 'Con trỏ (pointer) thực chất chỉ là một biến chứa địa chỉ của một ô nhớ khác.',
      },
    },
  },
};
