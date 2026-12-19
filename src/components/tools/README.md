# components/tools

Các giao diện tiện ích hóa học (Giai đoạn 10, cập nhật ở Giai đoạn 22-23):

- `PeriodicTable`: bảng 118 nguyên tố, tìm kiếm theo tên tiếng Anh/ký hiệu,
  phân loại màu và thẻ chi tiết có mô hình hạt nhân/đám mây electron 3D.
  Thông tin gồm cấu hình electron, oxidation states, CIAAW 2024 standard
  atomic weights và các thuộc tính nguyên tử được ghi nguồn trong
  `lib/chemistry/element-reference-data.ts`; số liệu dự đoán/thiếu được chú
  thích rõ.
- `AtomModel`: canvas 3D có các lớp đám mây electron, phối cảnh, rê/kéo chuột
  và phím mũi tên; mô phỏng theo lớp, không khẳng định quỹ đạo electron thật.
- `MolarMassCalculator`: tìm/chọn nhiều hợp chất trong thư viện để so sánh,
  đồng thời vẫn hỗ trợ nhập công thức tùy ý.
- `EquationBalancer`: ghép chất vào hai vế bằng tìm kiếm và nút thêm; dùng
  lại bộ cân bằng chính xác trong `lib/chemistry/equation-balancer.ts`.
- `ConcentrationConverter`: giao diện nhập liệu/preset và kết quả cho phép
  chuyển đổi nồng độ, vẫn dùng phép tính trong `lib/chemistry/concentration.ts`.
- `FormulaLookup`: tìm trong thư viện cục bộ; Google được mở ở tab mới như
  một nguồn tra cứu mở rộng, không nhúng hay thu thập kết quả Google.
  Tên chất, common names và category dùng danh pháp tiếng Anh.
