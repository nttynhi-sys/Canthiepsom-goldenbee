# Tiến độ Golden Bee

Cập nhật 16/11/2026 (mã ứng dụng cuối: `154babd`). Quy tắc, nghiệp vụ và danh sách bài thử theo từng tính năng: `CLAUDE.md` mục 10 (không chép lại ở đây). Sau mỗi nhóm chức năng hoàn chỉnh: sửa dòng liên quan, thêm một dòng vào mục 10 của tệp này.

## 1. Kiến trúc
- HTML/JS thuần: `src/build/p*.js` + `c3.css`, ghép bằng `bash src/build/build-web.sh` thành `index.html` (cùng `all.js`, `page-test.html`; đều sinh ra, không sửa tay).
- `api/` (Vercel): `login`, `accounts`, `parent` (cổng phụ huynh), `plock` + `_lock` (khóa cổng), `_lib`.
- Supabase `bqvwibipmzyrkrwlfoqf`: `records` (collection: `CSH` ở `p02b-cloud.js`), `money_records` (`MONEYC`: lg, set, bon, vam, kpr), `profiles`; bucket riêng tư `gb-media`. Vai trò: tt, ql, vp, gv, ph, hc.
- `?demo`: dữ liệu mẫu trong trình duyệt, `DB.v`=7 (`migrate4`–`migrate7` ở `p99-boot.js`).

## 2. Bản đồ module (`src/build/`)
- Trang (mã menu → tệp): dash `p06` · ns `p07` · hs `p08` · pc `p09` · lh `p10` · tn `p21` · cc `p11` · vi `p26` · dd `p12-dd1` (+`dd2`, `dd3`) · hb `p13` · hp `p14` · tl `p15` · mt `p08b-ci` · bc `p16` · td `p17` · cp `p18` · tb, tk `p19`.
- Lõi: `p02-core` tiện ích, ngày · `p02b-cloud` đồng bộ Supabase · `p04-domain` học phí, lương, xung đột lịch, giáo viên–bé · `p04b-prog` mục tiêu, lĩnh vực · `p05-shell` menu, vai trò · `p99-boot` khởi động, nâng cấp dữ liệu · `p98-pw` hiện/ẩn mật khẩu · `p20-charts` biểu đồ.
- Riêng: `p17b-ref` tham khảo, tri ân · `p22-hol` ngày nghỉ · `p23-lock` khóa cổng · `p24-guard` lớp phủ phụ huynh · `p25-tree` cây mục tiêu.
- Dữ liệu mẫu: `p03-seed`, `p03c-seedprog`, `p03d-dx` (chẩn đoán).
- Bộ mục tiêu: `p03e-westby`, `p03f2-nl-tm` (nhỏ); dòng rất dài, không đọc nguyên tệp, `.ignore` loại khỏi tìm kiếm, tìm bằng `rg -o` kèm đường dẫn tệp: `p03b-lib` (8 lĩnh vực), `p03f-nl`, `p03g-sd`, `p03h-adhd`, `p03i-si`, `p01-logo`.

## 3. Đã hoàn thành (đã gộp `main`, có bài thử)
- Nền tảng: đăng nhập Supabase, phân quyền RLS, cổng phụ huynh qua `api/parent.js`, chế độ demo.
- Nhân sự: Fulltime/Partime, trình độ và chứng chỉ, chấm công do Quản lý, vi phạm nội quy trừ lương.
- Học sinh: hình thức học, sửa hồ sơ giữ dữ liệu, mã HS01-BT/CN và dồn mã, một bé nhiều giáo viên 1-1, giá riêng bán trú và theo loại 1-1.
- Lịch: lưới 1-1 chỉ hiện khung giờ có ca, lịch Chủ nhật, bỏ phòng học, nhiều giáo viên mỗi lớp bán trú, Quản lý được phân giao dạy.
- Tài chính: học phí bán trú, 1-1 và hoàn, ngày nghỉ lễ, khóa cổng quá hạn ngày 10.
- Chuyên môn: Ngân hàng mục tiêu (thư viện, Westby, Ngôn ngữ trị liệu, Rối loạn cảm giác, ADHD, Điều hòa cảm giác), cây mục tiêu ba tầng.
- Nội dung: ảnh, video, tài liệu theo bé; tài liệu tham khảo; góc tri ân.
- Vận hành: thực đơn, học bù, điểm danh, thông báo, thống kê, báo cáo chuyên môn.

## 4. Đang phát triển
- Không có chức năng nào. Cả 46 nhánh trên GitHub (trừ `main`) đã gộp hết vào `main` (kiểm tra 16/11/2026).

## 5. Chưa triển khai (README, "Giới hạn đã biết", ghi rõ là chưa có)
- Quên mật khẩu; giới hạn số lần đăng nhập sai ngoài mức mặc định của Supabase.
- Xóa dữ liệu do người khác làm chỉ hiện sau khi tải lại trang; tải điểm danh theo tháng (hiện tải toàn bộ).
- Tải tệp tiếp khi mất mạng; xem trước Word, Excel; xóa bé chưa xóa ảnh, video của bé trong kho.
- Chặn tuyệt đối chụp màn hình: không làm được trên web, chỉ răn đe.

## 6. Lỗi đang tồn tại (xác nhận 16/11/2026 trên `154babd`)
- `test/z25-sd-bank.js`: 6 đạt, 1 lỗi ở kiểm tra "bộ Rối loạn cảm giác – Tích hợp giác quan có trong danh sách (Cu vẫn cuối)". Chưa tìm nguyên nhân.
- `test/n2.js`: dừng ở dòng 49 với `Cannot read properties of undefined (reading 'click')`. Lỗi từ trước.

## 7. Database và migration
- Lược đồ `supabase/schema.sql`; chính sách chuẩn `supabase/policies-v3.sql` (chạy lại an toàn).
- 10 migration trong `supabase/migrations/`, cả 10 đã áp dụng trên Supabase (đối chiếu tên 16/11/2026). 09/11: siết quyền và chuyển hàm RLS sang schema `private`, `hol` chỉ tt, ql, vp ghi, `pul` chỉ máy chủ ghi, bucket `gb-media`, collection `ref`/`tri`. 10/11: giới hạn tệp 500 MB, thêm định dạng video, chính sách `vio`, `ts` chỉ tt, ql, vp ghi.
- Phần lớn tính năng chỉ thêm trường hoặc collection trong `records`, `money_records`, không cần migration (ghi rõ ở từng mục `CLAUDE.md`). Trường cũ (`room`, `g.gv`, `g.tg`, `k.gv`) giữ nguyên để dữ liệu cũ vẫn chạy.

## 8. Quyết định kỹ thuật (chi tiết ở `CLAUDE.md`)
- HTML/JS thuần, không chuyển Next.js/React khi chưa được yêu cầu; `index.html` commit sẵn, không có `vercel.json`.
- Dữ liệu mới = collection mới, không tạo bảng; tiền luôn vào `money_records` (chỉ tt, vp).
- Quyền kiểm ở máy chủ và RLS (hàm ở schema `private`); phụ huynh chỉ qua `api/parent.js`; `gb-media` luôn riêng tư.
- `k.id` không bao giờ đổi; tính tiền một bé luôn qua `kidBt(k)`; hóa đơn đã lập không tự đổi.
- Không có phòng học; Chủ nhật không phải ngày công. Nhánh riêng, xem Preview, chủ dự án xác nhận mới lên Production.

## 9. Công việc tiếp theo
- Chờ chủ dự án quyết: tách `CLAUDE.md` mục 10 thành tệp theo chủ đề trong `docs/`, thu gọn README, gỡ tệp thừa (`chk.js`, `chk2.js`, `page.html`, `trung-tam-tri-lieu.html`), dọn 46 nhánh đã gộp.
- Chủ dự án trên Supabase: các việc ở README, "Gói Supabase, sao lưu và phục hồi".
- Kỹ thuật: tìm nguyên nhân `z25-sd-bank` và `n2.js`. Chưa có yêu cầu tính năng nào đang chờ.

## 10. Nhật ký
- 02/12 Chấm công 1-1: mỗi giáo viên một bảng tổng hợp theo bé (tổng ca, buổi học, buổi phép, công tổng, dòng Tổng); bấm "Chi tiết" mới hiện các ngày giờ cụ thể. Không đổi lược đồ. Bài thử `z80` (z75, z79 cập nhật theo).
- 02/12 ghi chú điểm danh từng buổi (ví dụ "Nghỉ nhưng học bù"): giáo viên ghi được kể cả khi chấm có mặt; hiện ở Điểm danh, Bảng chấm công, Chấm công 1-1, cổng phụ huynh và phiếu thu. Không đổi lược đồ (collection `atn`). Bài thử `z79`, `cloud-diem-danh-ghi-chu`.
- 02/12 sửa lỗi gõ tiếng Việt ở các ô tìm kiếm (chữ bị lặp, mất dấu do trang vẽ lại khi bộ gõ đang soạn chữ); con trỏ không nhảy về cuối khi sửa giữa chuỗi. Không đổi lược đồ. Bài thử `z77`.
- 02/12 phiếu thu học phí: thêm xuất ảnh PNG gói trong một trang A4 (tự thu nhỏ, lịch tháng gọn) bên cạnh PDF để gửi Zalo; tách `pdfBoxMake` dùng chung. Không đổi lược đồ. Bài thử `z76`.
- 02/12 phiếu thu học phí PDF (đổi tên từ hóa đơn): cột thời gian từ … đến …, chi tiết phí dư tháng trước (P, KP, bù, công tính phí), mã QR VietQR có sẵn số tiền và nội dung; thêm `vendor/qrcode-generator`. Không đổi lược đồ. Bài thử `z76`.
- 02/12 hóa đơn PDF: đổi phần lịch thành lưới tháng (T2–CN, mỗi ô một ngày), bỏ danh sách ngày và thời khóa biểu tuần (bị chồng chữ khi xuất). Bài thử `z76`.
- 02/12 hóa đơn học phí PDF gửi Zalo cho phụ huynh (học phí, lịch học tháng, thời khóa biểu): nút ở Học phí học sinh, Sổ học phí, mục Học phí của phụ huynh. Không đổi lược đồ. Bài thử `z76`.
- 29/11 sửa lỗi giáo viên không điểm danh được ca Chủ nhật: ô Chủ nhật chưa ghi ở Bảng chấm công học sinh hiện nút +, thêm nút "Chủ nhật có ca" ở Điểm danh theo ngày. Không đổi lược đồ. Bài thử `z74`.
- 29/11 Chấm công 1-1: bấm vào ngày của bé để điểm danh ngay tại trang (mọi ngày, kể cả Chủ nhật, ngày sắp tới). Không đổi lược đồ. Bài thử `z75`.
- 28/11 Chấm công 1-1: tab mới ở Chấm công (tổng ca, có mặt, nghỉ P, KP… và công trên từng học sinh của mỗi giáo viên Fulltime, Partime) và bốn cột Ca 1-1 ở Bảng công tháng; Excel. Không đổi lược đồ. Bài thử `z72`.
- 28/11 dạy thay: Partime được tính công và tiền ca dạy thay, Fulltime chỉ ghi công (không cộng tiền), giáo viên nghỉ không được tính ca đó; giáo viên dạy thay điểm danh được bé đúng ngày dạy thay. Không đổi lược đồ. Bài thử `z71`; `z59`, `z69` cập nhật (giáo viên dạy thay đặt là Partime).
- 28/11 Lịch học (lưới 1-1 theo tuần) hiện dạy thay: học sinh, giờ dạy thay, giáo viên dạy thay và giáo viên được thay; xem theo giáo viên, bé, tổng hợp. Không đổi lược đồ. Bài thử `z70`.
- 28/11 điểm danh học đột xuất (bé bán trú xin học thêm thứ Bảy; học phí cộng vào tháng sau) và tab Công dạy thay (công, học sinh của từng giáo viên dạy thay theo tháng, Excel, dòng ở phiếu lương). Collection mới `bx`, không cần migration. Bài thử `z68`, `cloud-hoc-dot-xuat`, `z69`. Ghi chú: `z53`, `z67` (một ca), `n26-roles`, `flows1` lỗi theo ngày chạy (thứ Bảy 28/11), cả bản gốc.
- 26/11 học phí: bỏ công nợ cộng dồn khỏi giao diện (còn Học phí học sinh theo từng tháng: học phí gõ tay được, trừ phí dư, phải đóng, đã thu, phí cọc); phí dư tháng trước gồm học phí đã thu cho ngày nghỉ lễ đặt sau; hoàn cọc chỉ cần bé đã ngưng. Không đổi lược đồ. Bài thử `z67`.
- 26/11 điểm danh: Bảng chấm công cho sang tháng sau (tối đa 12 tháng), ô ngày chưa ghi kể cả ngày sắp tới bấm được (dấu +). Không đổi lược đồ. Bài thử `z66`. `y3-hol` lỗi 1 ca theo ngày chạy (cả bản gốc).
- 21/11 học phí: cột "Trừ phí dư tháng trước" tự điền theo điểm danh và sửa được bằng cách gõ số tiền (kể cả 0 và tháng chưa có điểm danh như tháng 10), nút Về tự động; tự động ghi phí dư khi tạo hóa đơn (có ô tắt) và nút Ghi phí dư tạm tính; bảng Tạo hóa đơn có tìm kiếm và phân trang. Bảng tiền `set` thêm `man:1`, không đổi lược đồ. Bài thử `z65`, `cloud-hoc-phi-tru-phi-du`. Ghi chú: `flows1` lỗi 2 ca vào thứ Bảy (phụ thuộc ngày chạy, không liên quan).
- 20/11 (3) thông báo cho phụ huynh khi đổi giáo viên hoặc đổi giờ học (dạy thay): tự gửi khi phân công (ô tích mặc định bật, không kèm lý do nghỉ), báo khi bỏ dạy thay nếu trước đó đã báo; phụ huynh chỉ nhận thông báo của bé mình. Không đổi database, không đổi máy chủ. Bài thử `z64`, `phone-api`.
- 20/11 (2) gửi thông báo cho giáo viên dạy thay: tự gửi khi phân công (ô tích mặc định bật), báo hủy khi đổi người hoặc bỏ dạy thay, nút Thông báo để nhắc lại; thông báo gửi riêng (`nt.to`), chỉ người nhận thấy và tính chưa đọc. Không đổi database. Bài thử `z63`, `cloud-day-thay`.
- 20/11 chấm nghỉ trước nhiều ngày, nhiều tháng, nhiều nhân sự (Trưởng Trung tâm, Quản lý, Văn phòng; nút "Chấm nghỉ nhiều ngày", không giới hạn ngày, chọn thứ, cả ngày hoặc nửa ngày, có phép hoặc không lương, bỏ nghỉ hàng loạt); dạy thay chọn một hoặc nhiều ngày (tích từng ngày, ngày không liên tiếp được); sửa lỗi hộp "Hiện tất cả buổi trong ngày" không bỏ tích được. Không đổi database. Bài thử `z62`.
- 19/11 (3) dạy thay có thể đổi giờ học của bé (riêng ngày dạy thay) cho hợp giáo viên dạy thay: ô Giờ học trong hộp phân công, gợi ý các giờ giáo viên rảnh, kiểm tra bé không trùng buổi, áp dụng nhiều tuần; phụ huynh thấy giờ mới kèm nhãn Đổi giờ; học phí vẫn theo giờ gốc. `sub.slot` (không đổi lược đồ, không migration). Bài thử `z61`, `phone-api`.
- 19/11 (2) phụ huynh thấy giáo viên dạy thay của bé mình (`api/parent.js` lấy `sub` theo bé, chỉ ngày, buổi, bé, giáo viên dạy thay; đồng bộ gỡ dạy thay đã bỏ); chấm công nghỉ nửa ngày (sáng, chiều) hoặc cả ngày, có phép hoặc không lương, cho nhân sự fulltime: Trưởng Trung tâm, Quản lý, Văn phòng ghi (`ts.l`, `ts.lk`), công và lương tính 0,5; giờ nghỉ nửa ngày cũng cần dạy thay. Không đổi database. Bài thử `z60`, `phone-api`.
- 19/11 dạy thay: Trưởng Trung tâm, Quản lý, Văn phòng phân giáo viên khác dạy thay buổi của giáo viên nghỉ ốm, nghỉ phép (từng bé, từng ngày, được phân nhiều tuần), xem lịch trống giáo viên theo ngày (giờ có bé vắng cũng là giờ trống). Collection `sub` (`p27-ds.js`), `effGv` ở dòng lịch, tiền công theo ca và quyền xem bé của giáo viên dạy thay. Database: migration `20261119120000_sub_collection.sql` (chỉ tt, ql, vp ghi `sub`), CHƯA áp dụng lên Supabase, áp dụng khi gộp Production (có hoàn tác ở cuối tệp). Bài thử `z59`, `cloud-day-thay`; sửa `n26-roles`, `flows2` (thêm mục menu).
- 03/12 (3) Chấm công 1-1: thẻ mỗi giáo viên chia hai nhóm Trẻ dạy chính và Trẻ dạy thay (trẻ chưa có ca trong tháng vẫn hiện ở nhóm dạy chính; học bù tính vào dạy chính). Bài thử `test/z82-cham-cong-1-1-tre-day-thay.js`.
- 03/12 (2) nút DT (dạy thay) ở điểm danh (hộp xem giáo viên dạy thay và giờ dạy thay, dấu DT ở bảng chấm công tháng); sửa tổng hợp bảng chấm công trẻ khi giáo viên sửa buổi học bù thành nghỉ hoặc chưa ghi (`settle`), thêm dòng Tổng. Bài thử `test/z81-dt-day-thay-tong-hop-bu.js` (27 mục).
- 03/12 phiếu thu học phí: hộp xuất có khung xem trước nội dung phiếu thu ngay trên màn hình (dạng PDF hoặc ảnh một trang, đổi tháng và các phần thì cập nhật) trước khi bấm tải; `pdfHead`/`PDF_BOX_CSS` dùng chung với xuất tệp. Bài thử `test/z76-hoa-don-pdf.js` (39 mục).
- 18/11 (3) mốc tuổi phát triển cho mục tiêu ngắn hạn (`plans[].ma`): tự lấy từ ngân hàng khi có đúng một mốc, giáo viên điền hoặc chọn "Không định mốc"; hiện ở bảng nhân viên và báo cáo phụ huynh (chỉ mục tiêu có mốc, kèm mốc cao nhất đã đạt theo lĩnh vực). Không đổi database. Bài thử `z58`.
- 18/11 (2) giáo viên điểm danh ngày bất kỳ (cả ngày sắp tới); học bù chọn mọi ngày giờ, giáo viên xếp lịch luôn, nhận cả buổi nghỉ cũ hơn 45 ngày; nút "Xếp bé khác vào giờ này" cho bé vắng (`mkfill`); form ghi buổi hiện sẵn mục tiêu đã chọn để bấm Tiếp tục (`sePrevPanel`); cửa sổ tải ảnh/video giữ mở để tải tiếp. Không đổi database. Bài thử `z57`; sửa `z51`, `z56`, `y7-media`.
- 18/11 giáo viên sửa điểm danh học sinh và buổi can thiệp của trẻ mình ở mọi ngày, mọi tháng (bỏ giới hạn 7 và 14 ngày); chọn và sửa được ngày bắt đầu mục tiêu ngắn hạn. Không đổi database. Bài thử `z56-gv-sua-moi-ngay`; sửa `flows3` (quy tắc cũ), `y3-hol` và `z51` (phụ thuộc ngày chạy).
- 17/11 phụ huynh thấy phí cọc của bé mình ở mục Học phí (đang giữ hoặc đã hoàn), chỉ đọc; `api/parent.js` thêm lấy `dep` theo mã bé. Không đổi database. Bài thử `z55-phu-huynh-phi-coc`, `phone-api`.
- 17/11 phí cọc của bé (cột Phí cọc, Hoàn cọc, nhãn Đã hoàn tiền cọc ở Học phí; chỉ hoàn khi bé ngưng và đã đóng đủ học phí; bảng tiền `dep`, không đổi lược đồ); sửa nút Xóa báo cáo và Xóa hồ sơ nhân sự (hộp xác nhận không hiện do `return false`). Bài thử `z54-phi-coc`, `cloud-phi-coc`.
- 17/11 học phí theo thời gian tính phí riêng của bé (`k.fs`, `k.fe`, sửa `k.sd`): nút Thời gian tính phí ở Học phí, học phí, hoàn phí nghỉ và ngày nghỉ lễ chỉ tính trong khoảng, hỏi cập nhật hóa đơn đã lập. Không đổi database. Bài thử `z53-hoc-phi-tinh-tu-ngay`, `cloud-hoc-phi-tinh-tu-ngay`.
- 17/11 xóa hồ sơ bé: sửa lỗi hộp xác nhận không hiện (`ACT.hsdelk` trả `false`), cho Trưởng Trung tâm, Quản lý, Văn phòng xóa (`canDelKid`), thêm nút Xóa ở danh sách; Văn phòng có mục Học sinh chỉ gồm danh sách và thông tin. Không đổi database. Bài thử `z52-xoa-ho-so-be`, `cloud-xoa-ho-so-be`.
- 17/11 (1) mục tiêu buổi SMART được lưu lại: buổi mới tự điền các dòng của buổi gần nhất cùng mục tiêu ngắn hạn, kết quả để trống (`seCarry`, `sePush`); (2) một dòng mục tiêu buổi chọn được nhiều mức hỗ trợ (`it.sups`, `it.sup` là mức cần hỗ trợ nhiều nhất); (3) tải ảnh, video: kéo thả, chọn thêm, tải song song 3 tệp, `accept` ảnh/video đơn giản cho điện thoại; (4) Học bù: tự nhập ngày giờ, "Xếp lịch luôn" cho Trung tâm (`mkpCollect`, `ACT.mkdirect`). Không đổi database. Bài thử `z51-hoc-bu-tu-nhap`, `y6-goals`, `z50-tai-nhieu-tep`.
- 16/11 kết quả 10 lượt: chạm ô số N là bé đúng N lượt (N=2 → 20%, N=5 → 50%), chạm lại ô đó để xóa, ô 0 = không đúng lượt nào (`ACT.setr` ở `p08b-ci.js`); khối bài tập (`gxHtml`) của mục tiêu ngân hàng vẫn mở sẵn ở nhóm và ở dòng chưa gắn mục tiêu ngắn hạn. Không đổi database; dữ liệu cũ (chuỗi V/X/.) đọc như cũ.
- 16/11 form ghi buổi phân tầng: Lĩnh vực ⇒ Mục tiêu ngắn hạn (chọn từ kế hoạch, lấy từ ngân hàng) ⇒ nhiều mục tiêu buổi trị liệu do giáo viên tự viết theo SMART; mỗi dòng không lặp lại tên mục tiêu (`seGroups`, `seItem` ở `p08b-ci.js`). Xem buổi và thẻ buổi lấy SMART làm nội dung chính. Không đổi database.
- 16/11 kế hoạch mục tiêu xếp theo lĩnh vực ("1. Ngôn ngữ hiểu", "2. …") dạng bảng STT / Mục tiêu ngắn hạn ⇒ mục tiêu buổi / Kết quả, ở tab Kế hoạch mục tiêu (`gtTable`, `gtByDom` ở `p25-tree.js`) và cổng phụ huynh. Không đổi database.
- 16/11 bỏ tầng Mục tiêu dài hạn (chỉ còn buổi ⇒ ngắn hạn), thêm ô SMART cho mục tiêu buổi (`plans[].sm`, `it[].sg`); mức hỗ trợ mới VP, VS và thứ tự FP, PP, MP, GP, VP, VS, TD, Ind; tải nhiều tệp có danh sách và "Chọn thêm tệp". Phụ huynh thấy SMART của buổi gần nhất ở từng mục tiêu buổi (`gtGoals`). Form ghi buổi nhóm theo mục tiêu ngắn hạn (ô chọn ở đầu nhóm), mỗi nhóm có nhiều mục tiêu buổi trị liệu kèm SMART riêng (`seGroups`, `ACT.sesub`, `CHG.segpl`). Không đổi database. `y6-goals`, `z34-gx-plan` cập nhật theo mô hình mới, thêm `z50-tai-nhieu-tep`.
- 16/11 gộp `chore/toi-uu-context`: thêm `.ignore`, tệp này; `.vercelignore` loại `docs/`, `.ignore`. Leaked password protection đã bật (chủ dự án xác nhận), advisors security rỗng.
- 16/11 `154babd` giá bán trú riêng, nút Giá riêng ở Học phí. `b101570` lịch Chủ nhật.
- 13/11 `5dcefff` bỏ phòng học. 12/11 `bbaeba1` Fulltime/Partime; `4095043` lưới 1-1 chỉ hiện khung giờ có ca.

- Dạy thay liên kết: thống kê chuyên cần theo người dạy thật; đơn nghỉ không ghi GV nghỉ vào buổi đã có người dạy thay (`z83`).

- Chấm công 1-1: thẻ Đối chiếu dạy thay mọi giáo viên, nhắc dạy thay ở tháng khác (`z84`).

- Điểm danh: lưu người chấm và khóa chấm đè ca 1-1 nhiều giáo viên; bé bán trú có ca 1-1 điểm danh riêng Học bán trú và Học 1-1 (`z85`, `cloud-diem-danh-nguoi-cham`).
- Học bù: nút "Sửa ngày giờ học bù" cho buổi đã xếp nhầm (đổi ngày, giờ, giáo viên; điểm danh chuyển theo) (`z86-sua-ngay-gio-hoc-bu`).
- Học bù: tự xóa đề xuất khi bé đã đi học đúng buổi gốc hoặc đã học bù (`z87-xoa-de-xuat-hoc-bu-thua`).
- Học bù: bảng theo tháng, gom theo giáo viên, đánh số thứ tự, xếp theo tên bé (`z88-hoc-bu-bang-theo-gv`).
- Học phí: thêm cột GV phụ trách, cột tên bé rộng không cắt dòng (`z89-hoc-phi-cot-gv`).
- Học phí: ô tích "HP đóng đã gồm ngày lễ" (chỉ khi tích mới có phí dư ngày lễ, phiếu thu ghi "Trừ ngày lễ"); phiếu thu PDF bỏ ghi chú và ngoặc đơn (`z90-hp-gom-ngay-le`).
- Phiếu thu: liệt kê từng ngày nghỉ lễ và tên ngày lễ trong phí dư (`z90`).

- Chấm công 1-1: phân loại giáo viên Fulltime và Partime ở bảng tổng hợp và thẻ từng giáo viên (`z91-cham-cong-1-1-phan-loai-ft-pt`).

- Chấm công 1-1: buổi TT/GV nghỉ đã xếp học bù không tính vào cột TT/GV nghỉ (`z92-cham-cong-tt-da-hoc-bu`).

- Chấm công 1-1: nghỉ P, KP, TT/GV nghỉ đã xếp lịch bù hiện "(đã xếp lịch bù)" và không tính; quá hết tháng sau chưa bù thì tính lại và hiện ngày (`z93-cham-cong-da-xep-lich-bu`).
- Chấm công 1-1: sửa Tổng ca = số ca dự kiến theo lịch đăng ký trong tháng (gồm cả ca đã xếp bù); các cột nghỉ và công giữ nguyên (`z92`).
- Dạy thay: giáo viên dạy thay chỉ xem và chấm bé đúng ngày, đúng buổi được phân (không còn thấy bé 30 ngày gần đây hay cả tháng); ngày khác, tháng khác không xem, không chấm, không ghi buổi (`z94-day-thay-chi-ngay-duoc-phan`).
- Đổi lịch 1-1 từ một ngày bất kỳ: ca hằng tuần có ngày áp dụng (`from`, `to`); đổi thứ/giờ từ ngày X thì ca cũ dừng ngày X-1, ca mới bắt đầu ngày X (điểm danh, học phí, lương trước X giữ nguyên); nút "Đổi từ ngày…", "Dừng ca từ ngày…". Học phí → báo học phí phát sinh (số buổi, số tiền, nội dung gửi phụ huynh, lập hóa đơn bổ sung) (`z95-doi-lich-tu-ngay-phi-phat-sinh`).
- Điểm danh: thêm cột GV phụ trách ở Điểm danh theo ngày (bảng 1-1 và bán trú) và Bảng chấm công học sinh (`z96-diem-danh-cot-gv`).
- Điểm danh: cột GV phụ trách ghi gọn (1-1: Hồng Loan, Kim Anh; bán trú: Ni + Linh + Sun) và có trong Excel điểm danh (`z96`).
- Học phí học sinh: cột "Phí tính theo lịch" cố định (không ô nhập); ô tích "HP đóng đã gồm ngày lễ" nằm dưới "Đã thu" (`z67`, `z90`).
- Phiếu thu PDF/ảnh: chọn tài khoản nhận tiền (cũ VietinBank mặc định, mới PVcomBank) cho mã QR và thông tin chuyển khoản (`z76`).
- Học phí: ô tích "HP đóng đã gồm ngày lễ" hiện mọi tháng; đã tích thì phiếu thu tháng sau luôn có phí dư ngày lễ, kể cả khi hóa đơn đã lập đúng số (`z90`, `z67`).
- Học phí: tab "Đã đóng / Chưa đóng" liệt kê trẻ đã đóng, tổng đã đóng, trẻ chưa đóng, tổng cần đóng theo tháng, có Excel (`z97`).
- Đổi ngày bán trú từ một ngày bất kỳ (lịch sử `k.bth`, đọc theo ngày bằng `btOn`/`btHasOn`), học phí và điểm danh tính đúng theo ngày (`z98`).

- Ca 1-1 đã đổi/dừng từ ngày: ngày cũ chưa ghi không hiện dấu ? (settle, ccOneRows); test z99.

- Khóa chấm công tháng (alk) và đề nghị mở khóa (alr): tt, vp chốt; gv, ql không sửa điểm danh tháng đã khóa (UI + RLS private.att_ok); migration 20261206120000; khóa mở rộng sang công nhân sự `ts` cho ql (migration 20261206130000); test z100.
- Giáo viên ở Ngân hàng mục tiêu: lớp phủ truy vết, chặn copy, chuột phải, in, tải tệp (p24-guard.js, test z101); không đổi database. Giới hạn: không chặn được chụp màn hình hay lấy dữ liệu từ index.html.

- Phiếu thu học phí: ca 1-1 gom theo loại (mỗi loại một dòng kèm thứ, số buổi, đơn giá), cảnh báo ca chưa chọn loại (p04-domain.js, p14-hp.js, p22-hol.js, test z102); không đổi database.

- Phiếu thu: cảnh báo đỏ (chỉ tt, vp, ngoài phiếu xuất) khi phí dư tháng trước đang trừ lệch số tính theo điểm danh (p14-hp.js hdWarn, test z103); không đổi database.

- Phiếu thu: chi tiết phí dư bỏ cột Công tính phí, thay bằng cột Phí hoàn lại ghi % / buổi (70% / buổi cho nghỉ P); cột tiền đổi tên Số tiền hoàn (p14-hp.js, test z76); không đổi database.

- Học phí: bé đã ngưng học không còn học phí các tháng sau ngày ngưng, kể cả hóa đơn đã lập trước đó (p04-domain.js feeStopped, p12-dd2.js billed, test z105); không đổi database.
- Học phí: nút Ngưng học (chọn ngày học cuối) và Cho học lại ở hồ sơ bé và dòng Học phí học sinh (p08-hs.js hsstop, test z105); không đổi database.
- Vi phạm nội quy: Quản lý được nhập số tiền trừ đề xuất (ngoại lệ DUY NHẤT về tiền của Quản lý; p26-vio.js, p02b-cloud.js qlVam, migration 20261208120000_ql_nhap_tien_vi_pham.sql chỉ mở collection vam khi vi phạm chờ duyệt, test z8-vio, cloud-test, sql-cases); Trưởng Trung tâm vẫn duyệt và quyết định số tiền cuối.
- Vi phạm nội quy: ô số tiền (Quản lý và Trưởng Trung tâm) nhận số bất kỳ, không ép bội số 1.000 (step=1); ô Số tiền có chú thích ngày vi phạm (p26-vio.js, test z8-vio).
- Lịch 1-1: nút Xuất Excel "Lịch can thiệp cá nhân" theo mẫu Trung tâm (p10b-lhxl.js, ExcelJS vendor/exceljs, z106)
- Lịch 1-1: nút Xuất Excel bán trú theo mẫu Trung tâm (p10c-btxl.js, z107)
- 9/12 Lịch 1-1: nút "Xuất Excel phân ca" tạo tệp Lịch phân ca dạy cá nhân theo bảng mẫu (lưới tuần "Tên bé- Giáo viên" và sheet "GV 1-1"), chỉ `tt`, `ql` (`z108`). Chưa có hình trang trí, macro, màu tô tay của bản mẫu.
- 9/12 Xuất Excel phân ca: mỗi giáo viên một hàng trong từng khung giờ (các bé ở thứ khác nhau gộp chung hàng) để thấy giáo viên đã kín suất (`z108`).
- 9/12 Phiếu thu: bỏ các dòng nhỏ in xám (Trừ ngày lễ dưới ngày nghỉ, Học phí đóng trước đầu tháng, Tháng này N buổi 1-1) (`z90`).
- 11/12 Học phí: thêm Phí nợ (số tiền + nội dung, cộng vào Phải đóng, hiện trên phiếu thu, phụ huynh thấy). Dòng sổ `lg` kind `no`, không đổi lược đồ. Bài thử z109.
- 11/12 Tiến bộ: đổi "mục tiêu buổi (SMART)" thành "Mục tiêu tuần"; mỗi mục tiêu tuần có thanh % riêng; bảng tổng hợp tuần × tháng dạng Excel (T10, T11…) ở tab Tiến bộ và PDF. Tính từ buổi đã ghi, không đổi lược đồ. Bài thử z110.
- 11/12 Tiến bộ chia ba tab (Tiến bộ tuần, Tiến bộ tháng, Tổng hợp) thay trang một cột; tuần học có ngày tháng, so sánh tuần/tháng dạng bảng Excel, Tổng hợp từ đầu đến nay kèm thông tin bé. Bài thử z110; y6-goals, z34 đổi để mở tab Tổng hợp.
- Dạy thay: form phân công luôn hiện sẵn 9 tuần cùng thứ để tích nhiều ngày (`dsDates`, p27-ds.js; test z62).
- Tiến bộ tuần: gom theo Lĩnh vực (I, II…), Mục tiêu tháng rồi Mục tiêu tuần, buổi đánh số và chỉ nêu điểm khác (p25b-wk.js, test z110).
- Tiến bộ tháng và Tổng hợp: gom theo lĩnh vực, mục tiêu tháng, mục tiêu tuần, đánh số, chỉ nêu điểm khác (p25b-wk.js, test z110).
- Tổng hợp mục tiêu: bản gọn cho nhân viên (.gtc), khung đã đạt / chưa đạt theo lĩnh vực (gtDomSum, test z110).
- Đổi tên hiển thị ở Tiến bộ tháng, Tổng hợp, cổng phụ huynh: mục tiêu ngắn hạn thành mục tiêu tháng (p25-tree.js, p25b-wk.js).
- Phiếu thu: chi tiết phí dư gom các buổi giống nhau chỉ khác ngày vào một hàng (gomR, p14-hp.js, test z111).
- Bé ngưng học: lịch 1-1 hết hiệu lực từ ngày ngưng, giáo viên được trống khung giờ để xếp bé khác (lOn/lKidOn, p04-domain.js, test z112).
- Đổi giáo viên của ca 1-1 từ một ngày: chọn giáo viên ở thẻ Lịch học mở hộp Đổi từ ngày, ca tách, trước ngày đó giữ giáo viên cũ (CHG.lsgv, FORM.lsf, lsMove, test z45).
- Thêm ca 1-1 mới cùng giờ sau ca cũ đã dừng: tự bắt đầu sau ngày dừng, thông báo nêu lý do khi không thêm được (endFrom, add11, test z113).
- Ngày nhập học: trước đó bé chưa có lịch 1-1 / bán trú (bé cũ có điểm danh trước ngày nhập học giữ lịch sử); bài thử z114.
- Bé ngưng học: học phí tháng cuối chỉ tính đến ngày học cuối dù hóa đơn đã lập trước đó (z115).
- 17/12/2026: Học phí tab Đã đóng / Thiếu / Chưa đóng (nhánh feat/hoc-phi-dong-thieu).
- 17/12/2026: Phiếu thu theo thời gian tính phí riêng (nhánh feat/phieu-thu-theo-thoi-gian-tinh-phi).
