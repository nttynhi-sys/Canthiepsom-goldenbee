-- Khóa chấm công tháng.
--  - 'alk' (tháng đã chốt) chỉ tt, vp ghi; 'alr' (đề nghị mở khóa) dùng quyền mặc định (tt, vp, ql, gv ghi).
--  - Khi tháng yyyy-mm có dòng 'alk', giáo viên (gv) và Quản lý (ql) không ghi, sửa, xóa được điểm danh của tháng đó:
--    collection att, atn, atb có id dạng 'yyyy-mm-dd|mã buổi|mã bé' (kiểm tra 7 ký tự đầu). tt, vp không bị chặn.
--  - Không tạo bảng hay cột mới, dữ liệu cũ không đổi.

create or replace function private.can_write_records(coll text) returns boolean
language sql stable security definer set search_path = '' as $$
  select case
    when coll = 'pul' then false   -- pul: mở khóa cổng phụ huynh quá hạn, chỉ api/plock.js (khóa secret) ghi
    when coll = 'alk' then private.my_role() in ('tt','vp')   -- alk: chốt chấm công tháng, chỉ Trưởng Trung tâm, Văn phòng
    when coll in ('ref','tri','vio') then private.my_role() in ('tt','ql')   -- tài liệu tham khảo, góc tri ân, vi phạm nội quy: chỉ Trưởng Trung tâm, Quản lý (vio còn bị vio_ok giới hạn thêm)
    when coll in ('ts','sub') then private.my_role() in ('tt','vp','ql')   -- chấm công, dạy thay: giáo viên chỉ xem
    when private.my_role() in ('tt','vp','ql') then true
    when private.my_role() = 'gv' then coll not in ('staff','cfg','hol')   -- hol: ngày nghỉ lễ ảnh hưởng học phí, giáo viên chỉ đọc
    else false end
$$;

create or replace function private.att_ok(coll text, rid text) returns boolean
language sql stable security definer set search_path = '' as $$
  select case
    when coll in ('att','atn','atb') and private.my_role() in ('gv','ql')
      then not exists (select 1 from public.records r where r.collection = 'alk' and r.id = left(rid, 7))
    else true end
$$;
revoke execute on function private.att_ok(text, text) from public, anon;
grant  execute on function private.att_ok(text, text) to authenticated, service_role;

drop policy if exists "records_ins" on public.records;
drop policy if exists "records_upd" on public.records;
drop policy if exists "records_del" on public.records;
create policy "records_ins" on public.records for insert
  with check (private.can_write_records(collection) and private.vio_ok(collection, data) and private.att_ok(collection, id));
create policy "records_upd" on public.records for update
  using (private.can_write_records(collection) and private.vio_ok(collection, data) and private.att_ok(collection, id))
  with check (private.can_write_records(collection) and private.vio_ok(collection, data) and private.att_ok(collection, id));
create policy "records_del" on public.records for delete
  using (private.can_write_records(collection) and private.vio_ok(collection, data) and private.att_ok(collection, id));

-- HOÀN TÁC:
--   drop policy "records_ins" on public.records; drop policy "records_upd" on public.records; drop policy "records_del" on public.records;
--   create policy "records_ins" on public.records for insert with check (private.can_write_records(collection) and private.vio_ok(collection, data));
--   create policy "records_upd" on public.records for update using (private.can_write_records(collection) and private.vio_ok(collection, data)) with check (private.can_write_records(collection) and private.vio_ok(collection, data));
--   create policy "records_del" on public.records for delete using (private.can_write_records(collection) and private.vio_ok(collection, data));
--   drop function private.att_ok(text, text);
--   rồi chạy lại hàm private.can_write_records của migration 20261119120000_sub_collection.sql (bỏ dòng 'alk').
