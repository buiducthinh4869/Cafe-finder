# Hôm nay ngồi đâu?

Web gợi ý quán cafe để làm việc cho hai người: một người ở Hồ Tây, một người ở Chùa Láng.

- **Bốn chế độ:** gần Hồ Tây, gần Chùa Láng, quanh đây (vị trí hiện tại, gõ địa điểm có gợi ý, hoặc dán link Google Maps), xa hẳn (10–45 km đường đi, xuất phát từ một trong hai điểm).
- **Xếp hạng:** mức phù hợp để làm việc, điểm Google, đặc điểm quán (rộng, vắng, bàn rộng được cộng; đông, chật, ồn bị trừ) và khoảng cách.
- **Feedback:** chấm sao, chọn điểm cộng/điểm trừ, ghi chú, ẩn quán. Feedback chỉnh trọng số đặc điểm và điểm từng quán.
- **Gợi ý quán mới:** gửi tên quán, Claude kiểm tra và bổ sung vào `data/cafes.json`.
- **5 quán đáng thử hôm nay:** hiện ngay khi mở web. Cố định trong ngày, đổi sang ngày mới và không lặp lại năm quán hôm trước; ưu tiên quán chưa đi, ghế êm, hợp làm việc, tối đa hai quán mỗi khu.
- **Bản đồ ngay trên web:** ghim theo thứ hạng (xanh rất hợp, vàng khá, xám tạm), vòng bán kính, ghim xuất phát kéo thả được, nút chọn điểm xuất phát trên bản đồ.
- **Chỉ đường:** bấm Xem đường đi để vẽ tuyến xe máy, xe đạp, đi bộ kèm thời gian và các bước rẽ (OSRM trên OpenStreetMap). Tab Google Maps nhúng bản chỉ đường và trang quán của Google; nút Mở chỉ đường trong Google Maps mở app.
- **Khoảng cách đường đi thật:** web lấy khoảng cách theo đường từ điểm xuất phát tới mọi quán để xếp hạng; khi máy chủ tìm đường không trả lời thì dùng ước tính 1,3 lần đường chim bay (hiện dấu ≈).
- **Giá, điểm Google, ghế ngồi:** mỗi quán có giá đồ uống, điểm và số review, mức êm của ghế (1–5) nếu review có nhắc. Feedback có thêm lựa chọn Ghế êm và Ghế cứng hoặc thấp; feedback của hai bạn ghi đè thông tin ghế từ review.

## Dữ liệu

- `data/cafes.json`: 322 quán. **Đọc review (19/12/2026):** 9 quán mới gần Hồ Tây và Chùa Láng (LoChi, OpenBox, BeeSpace, Ẩn, PILOTT, Eland, Thu Garden, Lối Nhỏ, Kà-Mê) được chấm lại `work`, đặc điểm và ghi chú (`reviewed`). 128 quán thêm ngày 19/12 còn lại có `unverified: true`: web gắn nhãn Chưa kiểm chứng và tính điểm Google nặng hơn (0,15 thay vì 0,1) vì đó là tín hiệu chất lượng duy nhất. **Ngoại thành (19/12/2026):** thêm quán ở Trâu Quỳ, Ocean Park, thị trấn Đông Anh, Vân Trì, Vinhomes Cổ Loa, Hải Bối, Trạm Trôi, Kim Chung, Tân Lập (Đan Phượng), Sơn Tây, Đường Lâm, Ngũ Hiệp (`source: claude-2026-12-19`). **Lấp khu ít quán (19/12/2026):** thêm 111 quán qua ba đợt (đợt 3 thêm Tam Trinh–Vĩnh Hưng–Đền Lừ, Khương Mai–Hạ Đình, Mỹ Đình–Lê Đức Thọ, Cổ Nhuế–Phạm Văn Đồng, Mỗ Lao–Roman Plaza, Quán Thánh–Trúc Bạch; đợt 2 thêm Cổ Nhuế–Xuân Đỉnh, Minh Khai–Bách Khoa–Times City, Pháp Vân–Ngọc Hồi, Yên Xá–Tân Triều, Cổ Linh–Lâm Hạ, Dương Nội–Đại Mỗ–An Khánh, Nhật Tân–Phú Thượng) tìm trên Google Maps quanh các điểm hai bạn từng tìm mà ít kết quả (Hoàng Quốc Việt–Nghĩa Tân, Võng Thị–Bưởi, Mễ Trì–Greenbay, Trung Văn, Mỗ Lao, Văn Phú–Văn La, Dương Nội, Định Công–Đại Kim–Linh Đàm, Xuân Phương–Tây Mỗ, Phúc Diễn–Minh Khai, Ngọc Thụy–Việt Hưng, Xuân La–Đông Ngạc) (`source: claude-2026-12-19`). Tọa độ và điểm Google lấy từ Google Maps; giờ chỉ ghi giờ đóng cửa; mức `work` tạm chấm 3 (coworking 4–5) vì chưa đọc kỹ review, feedback sẽ chỉnh lại. Trước đó có 185 quán. **Gợi ý của hai bạn (19/12/2026):** thêm 7 quán gửi qua form Gợi ý quán mới: We'cacha (Giảng Võ), Re Coffee (Duy Tân), 80plus Quan Hoa, The Lobi (Ngọc Lâm), Síp Café, Boot Roastery (Bồ Đề), NYNA Coffee 24h (Thanh Xuân). Tên, tọa độ, giờ mở cửa, điểm Google lấy từ Google Maps (`source: goiy-2026-12-19`), web gắn nhãn Bạn gợi ý. La Paix đã có từ trước. Trước đó có 178 quán. **Long Biên (05/12/2026):** thêm 14 quán ở Long Biên (Treeving, Nghiền KoiLand, New No.6, Le Ciel, P Moments, Lem Nhem, Tiệm cà phê Bông, Muni Kafe, Cafe Gốm…) và 2 quán ở Gia Lâm (Tane Kafe Ocean Park, Moka Trâu Quỳ), từ các bài review trên Foody, Vietcetera, Toplist, MIA (`source: claude-2026-12-05`). Chưa kiểm tra trên Google Maps nên chưa có điểm Google, vị trí đặt theo địa chỉ (`approx: true`). Mức `work` chấm theo mô tả trong review, nên feedback sau khi đi sẽ chỉnh lại. Trước đó có 162 quán. **Cafe mèo (28/11/2026):** 32 quán mèo còn hoạt động ở 12 quận, huyện, kiểm tra qua Google Maps và catcafemap (11/2026). Bấm nút 🐈 Cafe mèo để chỉ xem quán mèo, xếp theo mức chăm sóc mèo theo review (`cat.care` 1–5) và khoảng cách. Trường `cat`: `count`, `fee`, `care`, `rules`, `warn`. Đã loại Lizzy House, Mèo Mon, Ngao's Home, Pet Island (đóng hoặc hết mèo), Meo's House và Suỵt Kafe (review gần đây không còn tốt hoặc không nhắc tới mèo). Khi tắt nút, chỉ quán mèo hợp làm việc (`work` ≥ 3) hiện trong danh sách thường. Trước đó có 130 quán. 16 quán thêm ngày 28/11/2026 từ các bài review làm việc (La Paix, Infact, Blackbird, Xofa, Cafe Lãng, La Farine, Capella, MEER…); vị trí các quán này đặt theo địa chỉ (`approx: true`), web tự dò lại bằng OpenStreetMap khi mở. Trường mới: `price`, `priceLevel` (1 rẻ, 2 vừa, 3 cao), `seat` (`score` 1–5, `type`, `note`). Ban đầu có 114 quán trên toàn Hà Nội và Ecopark. 39 quán Claude đọc review kỹ, 58 quán lọc tự động theo review (07/11/2026), 17 quán từ sheet *Danh sách quán cafe đôi ta từng đi* kèm điểm hai bạn đã chấm.
- Feedback lưu ở Google Sheet *Cafe finder - Feedback* qua Apps Script. Khi chưa kết nối, feedback lưu trong trình duyệt.

## Kết nối Google Sheet (làm một lần)

1. Mở Google Sheet **Cafe finder - Feedback** trong Drive.
2. Vào **Tiện ích mở rộng → Apps Script**. Xóa code mẫu, dán toàn bộ `apps-script/Code.gs`, bấm Lưu.
3. Bấm **Triển khai → Tùy chọn triển khai mới**. Chọn loại **Ứng dụng web**. Thực thi với tư cách: **Tôi**. Người có quyền truy cập: **Bất kỳ ai**. Bấm Triển khai và cấp quyền.
4. Copy **URL ứng dụng web** (kết thúc bằng `/exec`) và gửi cho Claude, hoặc dán vào `config.js` ở dòng `SCRIPT_URL`.

## Cập nhật đề xuất

Bảo Claude đọc sheet feedback. Claude sẽ chỉnh trọng số mặc định trong `app.js`, cập nhật đặc điểm từng quán và thêm quán được gợi ý.

## Khi cập nhật code

Bản đồ vẽ bằng MapLibre GL 4.7.1 (`vendor/maplibre`, không phụ thuộc CDN) trên nền vector `positron` của OpenFreeMap (dữ liệu OpenStreetMap, không cần key, không giới hạn), được tô lại theo màu của web, giống cách làm ở trang housing.html. `data/wards_hn.json` là ranh giới 125 phường, xã mới của Hà Nội sau 1/7/2025 (từ ThangLeQuoc/vietnamese-provinces-database, MIT); mỗi quán có trường `ward` tính sẵn bằng điểm trong đa giác.

Muốn bản nhúng Google Maps chỉ đường đúng theo xe đạp, đi bộ: tạo key Maps Embed API (miễn phí) trên Google Cloud, giới hạn key theo tên miền `buiducthinh4869.github.io`, rồi dán vào `GOOGLE_MAPS_EMBED_KEY` trong `config.js`. Không có key web vẫn chạy bình thường.

Đổi giá trị `?v=` của `style.css`, `config.js`, `app.js` trong `index.html` mỗi lần sửa các file này, để trình duyệt không dùng bản cũ trong bộ nhớ đệm.

Giờ mở cửa trong `data/cafes.json` ghi theo dạng 24 giờ, ví dụ `7:00–22:00` hoặc `Mở 24h`. Không dùng am/pm.
