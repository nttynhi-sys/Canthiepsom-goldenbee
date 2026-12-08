-- Quản lý (ql) được nhập số tiền trừ của vi phạm nội quy (money_records, collection 'vam'): đây là NGOẠI LỆ DUY NHẤT về dữ liệu tiền của ql.
--  - ql chỉ ghi/sửa số tiền của vi phạm đang chờ duyệt (vio.s='cho') đúng người (id 'nvXX|mãvi phạm'), không phải của chính mình.
--  - ql xóa được số tiền khi vi phạm còn chờ duyệt hoặc đã bị xóa; ql chỉ đọc 'vam' của người khác, không đọc collection tiền nào khác.
--  - tt duyệt như cũ; vp, gv, ph không đổi.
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
revoke execute on function private.vam_ok(text, boolean) from public, anon;
grant  execute on function private.vam_ok(text, boolean) to authenticated, service_role;

drop policy if exists "money_ql_vam_read" on public.money_records;
drop policy if exists "money_ql_vam_ins"  on public.money_records;
drop policy if exists "money_ql_vam_upd"  on public.money_records;
drop policy if exists "money_ql_vam_del"  on public.money_records;
create policy "money_ql_vam_read" on public.money_records for select
  using (collection = 'vam' and private.my_role() = 'ql' and split_part(money_records.id, '|', 1) <> coalesce(private.my_staff_id(), ''));
create policy "money_ql_vam_ins" on public.money_records for insert
  with check (collection = 'vam' and private.vam_ok(money_records.id, true));
create policy "money_ql_vam_upd" on public.money_records for update
  using (collection = 'vam' and private.vam_ok(money_records.id, true))
  with check (collection = 'vam' and private.vam_ok(money_records.id, true));
create policy "money_ql_vam_del" on public.money_records for delete
  using (collection = 'vam' and private.vam_ok(money_records.id, false));

-- HOÀN TÁC:
--   drop policy if exists "money_ql_vam_read" on public.money_records;
--   drop policy if exists "money_ql_vam_ins"  on public.money_records;
--   drop policy if exists "money_ql_vam_upd"  on public.money_records;
--   drop policy if exists "money_ql_vam_del"  on public.money_records;
--   drop function if exists private.vam_ok(text, boolean);
