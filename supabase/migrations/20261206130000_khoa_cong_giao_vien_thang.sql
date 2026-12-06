-- Mở rộng khóa chấm công tháng sang công nhân sự (collection 'ts').
--  - 'ts' có id 'mã nhân sự|yyyy-mm-dd'; khi tháng đó có dòng 'alk', Quản lý (ql) không ghi, sửa, xóa được.
--  - tt, vp không bị chặn; gv vốn không ghi được 'ts'.
--  - Chỉ đổi thân hàm private.att_ok, không tạo bảng hay cột, dữ liệu cũ không đổi.
create or replace function private.att_ok(coll text, rid text) returns boolean
language sql stable security definer set search_path = '' as $$
  select case
    when coll in ('att','atn','atb') and private.my_role() in ('gv','ql')
      then not exists (select 1 from public.records r where r.collection = 'alk' and r.id = left(rid, 7))
    when coll = 'ts' and private.my_role() = 'ql'
      then not exists (select 1 from public.records r where r.collection = 'alk' and r.id = left(substring(rid from position('|' in rid) + 1), 7))
    else true end
$$;
-- HOÀN TÁC: chạy lại hàm private.att_ok của migration 20261206120000_khoa_cham_cong_thang.sql (không có nhánh 'ts').
