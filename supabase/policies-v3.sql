-- Golden Bee: chính sách bảo mật v3. Chạy MỘT LẦN trong SQL Editor (chạy sau schema.sql; chạy lại nhiều lần vẫn an toàn).
-- Thay thế hoàn toàn policies-v2.sql, nên không cần chạy v2 nếu chạy v3.
-- Bổ sung so với v2:
--  1. Cột số điện thoại trong profiles để đăng nhập bằng số điện thoại (mỗi số chỉ thuộc một tài khoản).
--  2. Giáo viên đọc lương và thưởng của mình theo mã nhân viên (không phụ thuộc vào email), dùng được cho tài khoản chỉ có số điện thoại.
--  3. Khẳng định lại: phụ huynh (ph) không đọc hay ghi trực tiếp bảng nào. Phụ huynh chỉ đi qua cổng /api/parent.
--  4. Ba hàm hỗ trợ chính sách (my_role, my_staff_id, can_write_records) nằm ở schema `private`, không lộ ra API công khai
--     (/rest/v1/rpc chỉ thấy schema public) và người chưa đăng nhập không gọi được. Tệp này đưa dự án về đúng trạng thái đó
--     dù trước đó dự án ở schema.sql, v2, v3 cũ hay đã chạy các migration trong supabase/migrations.

alter table public.profiles add column if not exists phone text;
create unique index if not exists profiles_phone_uniq on public.profiles (phone) where phone is not null;

-- Hàm hỗ trợ ở schema private: chỉ người đã đăng nhập (và máy chủ) dùng được
create schema if not exists private;
revoke all on schema private from public, anon;
grant usage on schema private to authenticated, service_role;

-- Vai trò của người đang đăng nhập
create or replace function private.my_role() returns text
language sql stable security definer set search_path = '' as $$
  select role from public.profiles where user_id = auth.uid()
$$;

-- Mã nhân viên của người đang đăng nhập (để giáo viên đọc lương của chính mình)
create or replace function private.my_staff_id() returns text
language sql stable security definer set search_path = '' as $$
  select staff_id from public.profiles where user_id = auth.uid()
$$;

-- Quyền ghi dữ liệu chung theo từng nhóm
create or replace function private.can_write_records(coll text) returns boolean
language sql stable security definer set search_path = '' as $$
  select case
    when coll = 'pul' then false   -- pul: mở khóa cổng phụ huynh quá hạn, chỉ api/plock.js (khóa secret) ghi
    when coll = 'alk' then private.my_role() in ('tt','vp')   -- alk: chốt chấm công tháng, chỉ Trưởng Trung tâm, Văn phòng
    when coll in ('ref','tri','vio') then private.my_role() in ('tt','ql')   -- tài liệu tham khảo, góc tri ân, vi phạm nội quy: chỉ Trưởng Trung tâm, Quản lý (vio còn bị vio_ok giới hạn thêm)
    when coll in ('ts','sub') then private.my_role() in ('tt','vp','ql')   -- chấm công, dạy thay: giáo viên không tự ghi, chỉ xem
    when private.my_role() in ('tt','vp','ql') then true
    when private.my_role() = 'gv' then coll not in ('staff','cfg','hol')   -- hol: ngày nghỉ lễ ảnh hưởng học phí, giáo viên chỉ đọc
    else false end
$$;

-- Giới hạn thêm cho collection 'vio' (vi phạm nội quy): tt làm mọi thao tác; ql chỉ với bản ghi chờ duyệt và không phải về chính mình
create or replace function private.vio_ok(coll text, d jsonb) returns boolean
language sql stable security definer set search_path = '' as $$
  select coll <> 'vio'
    or private.my_role() = 'tt'
    or (private.my_role() = 'ql' and d->>'s' = 'cho' and coalesce(d->>'st','') <> coalesce(private.my_staff_id(),''))
$$;

-- Khóa chấm công tháng: khi tháng yyyy-mm có dòng 'alk', gv và ql không ghi, sửa, xóa được điểm danh (att, atn, atb) của tháng đó (id 'yyyy-mm-dd|buổi|bé')
create or replace function private.att_ok(coll text, rid text) returns boolean
language sql stable security definer set search_path = '' as $$
  select case
    when coll in ('att','atn','atb') and private.my_role() in ('gv','ql')
      then not exists (select 1 from public.records r where r.collection = 'alk' and r.id = left(rid, 7))
    when coll = 'ts' and private.my_role() = 'ql'
      then not exists (select 1 from public.records r where r.collection = 'alk' and r.id = left(substring(rid from position('|' in rid) + 1), 7))
    else true end
$$;

-- Quản lý chỉ nhập được số tiền vi phạm (vam): ghi khi vi phạm còn chờ duyệt, không phải của chính mình
create or replace function private.vam_ok(rid text, write boolean) returns boolean
language sql stable security definer set search_path = '' as $$
  select private.my_role() = 'ql'
    and split_part(rid, '|', 1) <> coalesce(private.my_staff_id(), '')
    and (
      exists (select 1 from public.records r
              where r.collection = 'vio' and r.id = split_part(rid, '|', 2)
                and r.data->>'s' = 'cho' and r.data->>'st' = split_part(rid, '|', 1))
      or (not write and not exists (select 1 from public.records r where r.collection = 'vio' and r.id = split_part(rid, '|', 2)))
    )
$$;
revoke execute on function private.my_role(), private.my_staff_id(), private.can_write_records(text), private.vio_ok(text, jsonb), private.att_ok(text, text), private.vam_ok(text, boolean) from public, anon;
grant  execute on function private.my_role(), private.my_staff_id(), private.can_write_records(text), private.vio_ok(text, jsonb), private.att_ok(text, text), private.vam_ok(text, boolean) to authenticated, service_role;

-- Hàm cập nhật thời gian sửa: cố định search_path
alter function public.touch_meta() set search_path = '';

-- Tạo lại toàn bộ chính sách (gồm cả profiles và các chính sách của schema.sql) để trỏ sang hàm ở private
drop policy if exists "profile_read_own"  on public.profiles;
drop policy if exists "profile_tt_manage" on public.profiles;
drop policy if exists "records_read"      on public.records;
drop policy if exists "records_write"     on public.records;
drop policy if exists "records_ins"       on public.records;
drop policy if exists "records_upd"       on public.records;
drop policy if exists "records_del"       on public.records;
drop policy if exists "money_tt_vp"       on public.money_records;
drop policy if exists "money_gv_read_own" on public.money_records;
drop policy if exists "money_ql_vam_read" on public.money_records;
drop policy if exists "money_ql_vam_ins"  on public.money_records;
drop policy if exists "money_ql_vam_upd"  on public.money_records;
drop policy if exists "money_ql_vam_del"  on public.money_records;

-- profiles: mỗi người đọc hồ sơ của mình; chỉ tt được tạo và sửa vai trò
create policy "profile_read_own" on public.profiles for select
  using (user_id = auth.uid() or private.my_role() = 'tt');
create policy "profile_tt_manage" on public.profiles for all
  using (private.my_role() = 'tt') with check (private.my_role() = 'tt');

-- Dữ liệu chung: nhân viên trung tâm đọc được. Phụ huynh (ph) không có quyền.
-- Giáo viên đọc dữ liệu chung, riêng vio (vi phạm nội quy) chỉ đọc phần ĐÃ DUYỆT của chính mình
create policy "records_read" on public.records for select
  using (
    private.my_role() in ('tt','vp','ql')
    or (private.my_role() = 'gv' and (
      collection <> 'vio'
      or (data->>'st' = private.my_staff_id() and data->>'s' = 'duyet')))
  );
create policy "records_ins" on public.records for insert
  with check (private.can_write_records(collection) and private.vio_ok(collection, data) and private.att_ok(collection, id));
create policy "records_upd" on public.records for update
  using (private.can_write_records(collection) and private.vio_ok(collection, data) and private.att_ok(collection, id))
  with check (private.can_write_records(collection) and private.vio_ok(collection, data) and private.att_ok(collection, id));
create policy "records_del" on public.records for delete
  using (private.can_write_records(collection) and private.vio_ok(collection, data) and private.att_ok(collection, id));

-- Dữ liệu tiền: Trưởng Trung tâm và Văn phòng đọc và ghi toàn bộ
create policy "money_tt_vp" on public.money_records for all
  using (private.my_role() in ('tt','vp')) with check (private.my_role() in ('tt','vp'));

-- Giáo viên chỉ ĐỌC: cấu hình tiền chung (để tính phiếu lương), lương và thưởng của chính mình
create policy "money_gv_read_own" on public.money_records for select
  using (
    private.my_role() = 'gv' and (
      collection = 'cfgm'
      or (collection = 'pay' and money_records.id = private.my_staff_id())
      or (collection = 'bon' and split_part(money_records.id, '|', 1) = private.my_staff_id())
      or (collection = 'vam' and split_part(money_records.id, '|', 1) = private.my_staff_id())   -- số tiền trừ vi phạm của chính mình
    )
  );

-- Quản lý (ql): ngoại lệ duy nhất về tiền, chỉ collection 'vam' (số tiền vi phạm chờ duyệt)
create policy "money_ql_vam_read" on public.money_records for select
  using (collection = 'vam' and private.my_role() = 'ql' and split_part(money_records.id, '|', 1) <> coalesce(private.my_staff_id(), ''));
create policy "money_ql_vam_ins" on public.money_records for insert
  with check (collection = 'vam' and private.vam_ok(money_records.id, true));
create policy "money_ql_vam_upd" on public.money_records for update
  using (collection = 'vam' and private.vam_ok(money_records.id, true))
  with check (collection = 'vam' and private.vam_ok(money_records.id, true));
create policy "money_ql_vam_del" on public.money_records for delete
  using (collection = 'vam' and private.vam_ok(money_records.id, false));

-- Kho tệp riêng tư cho ảnh, video, tài liệu (cần có bucket và bảng storage.objects của Supabase)
-- Kho tệp riêng tư cho ảnh, video và tài liệu (bucket gb-media).
--  - Không công khai: public = false. Không ai đọc được nếu không có đường dẫn ký tạm thời.
--  - Nhân viên (tt, vp, ql, gv) đọc và tải lên; xóa: tt, vp, ql xóa được mọi tệp, giáo viên chỉ xóa tệp do mình tải lên.
--  - Phụ huynh (ph) KHÔNG có chính sách nào: chỉ xem qua api/parent.js (khóa secret ký đường dẫn tạm thời, chỉ ảnh/video/tài liệu của bé mình).
--  - Giới hạn 500 MB mỗi tệp (gói Pro; cũng phải nâng "Global file size limit" ở Supabase → Storage → Settings; migration 20261110120000), chỉ nhận ảnh, video, PDF, Office, CSV, văn bản. Không nhận HTML hoặc SVG.
--  - Tệp nằm dưới tiền tố m/ . Thông tin ai được xem (bé nào, lớp nào, chia sẻ phụ huynh) lưu ở bảng records, collection 'media'.
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('gb-media', 'gb-media', false, 524288000, array[
  'image/jpeg','image/png','image/webp','image/gif',
  'video/mp4','video/webm','video/quicktime','video/x-m4v','video/3gpp','video/3gpp2',
  'video/x-matroska','video/x-msvideo','video/mpeg','video/x-ms-wmv',
  'application/pdf','application/msword','application/vnd.openxmlformats-officedocument.wordprocessingml.document',
  'application/vnd.ms-excel','application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
  'application/vnd.ms-powerpoint','application/vnd.openxmlformats-officedocument.presentationml.presentation',
  'text/csv','text/plain','text/markdown'])
on conflict (id) do update set public = false, file_size_limit = excluded.file_size_limit, allowed_mime_types = excluded.allowed_mime_types;

drop policy if exists "gbm_read"   on storage.objects;
drop policy if exists "gbm_insert" on storage.objects;
drop policy if exists "gbm_delete" on storage.objects;
create policy "gbm_read" on storage.objects for select to authenticated
  using (bucket_id = 'gb-media' and private.my_role() in ('tt','vp','ql','gv'));
-- Tiền tố r/ (tài liệu tham khảo) và t/ (ảnh tri ân): chỉ tt, ql tải lên và xóa. Tiền tố m/ giữ nguyên như trước.
create policy "gbm_insert" on storage.objects for insert to authenticated
  with check (bucket_id = 'gb-media' and (
    (name like 'm/%' and private.my_role() in ('tt','vp','ql','gv'))
    or ((name like 'r/%' or name like 't/%') and private.my_role() in ('tt','ql'))));
create policy "gbm_delete" on storage.objects for delete to authenticated
  using (bucket_id = 'gb-media' and (
    (name like 'r/%' or name like 't/%') and private.my_role() in ('tt','ql')
    or (name not like 'r/%' and name not like 't/%' and (private.my_role() in ('tt','vp','ql') or (private.my_role() = 'gv' and owner_id = auth.uid()::text)))));

-- Gỡ bản cũ ở schema public (chưa còn chính sách nào trỏ tới)
drop function if exists public.can_write_records(text);
drop function if exists public.my_staff_id();
drop function if exists public.my_role();
