/* Cổng dữ liệu cho phụ huynh. Phụ huynh KHÔNG đọc hay ghi trực tiếp bảng dữ liệu: mọi thứ đi qua hàm này.
   Hàm xác nhận phụ huynh là ai, chỉ trả về dữ liệu của các bé gắn với tài khoản đó, và chỉ cho ghi vài loại dữ liệu hẹp
   (yêu cầu học bù, lịch học bù của chính bé, đánh dấu đã đọc thông báo). Dùng khóa secret ở máy chủ.
   Phụ huynh quá hạn học phí (sau ngày 10 hàng tháng) bị khóa: không nhận dữ liệu của bé và không ghi được, cho đến khi nhân viên
   ghi nhận thu đủ hoặc mở khóa tạm (xem _lock.js, plock.js).
   Ảnh, video, tài liệu (collection 'media') nằm trong kho riêng tư gb-media của Supabase Storage. Phụ huynh không đọc kho trực tiếp:
   danh sách chỉ gồm tệp đã chia sẻ có gắn bé của mình (không lộ đường dẫn, không lộ mã bé khác), và đường xem tạm (hết hạn sau 15 phút)
   chỉ được cấp qua hành động 'sign' sau khi kiểm tra lại quyền và trạng thái khóa.
   Tài liệu tham khảo (collection 'ref') và Góc tri ân (collection 'tri') là nội dung CHUNG cho mọi phụ huynh: chỉ mục đã đăng (sh) và, với tri ân,
   đã ghi nhận gia đình đồng ý (cs). Không lộ đường dẫn kho, mã bé, tên nhân viên đăng. Phụ huynh không ghi được hai nhóm này (chỉ tt, ql ghi, xem RLS). */
const L = require('./_lib');
const K = require('./_lock');
const { HttpError, clean, sbSecret, pkeyOf } = L;
const U = encodeURIComponent;

const SAFE_ID = /^[A-Za-z0-9_.\-]{1,64}$/;
const q = v => '"' + String(v).replace(/\\/g, '\\\\').replace(/"/g, '\\"') + '"';
const inList = a => U('in.(' + a.map(q).join(',') + ')');
const orList = (ids, f) => 'or=' + U('(' + ids.map(f).join(',') + ')');

async function parentOf(req) {
  const me = await L.whoami(req);
  if (me.role !== 'ph' || !me.staff_id.startsWith('ph|')) throw new HttpError(403, 'Chỉ tài khoản phụ huynh dùng được cổng này.');
  return { uid: me.id, pid: me.staff_id, key: me.staff_id.slice(3), name: me.full_name };
}

async function fetchRows(table, qs) {
  const out = [];
  for (let off = 0; off < 20000; off += 1000) {
    const r = await sbSecret('/rest/v1/' + table + '?select=collection,id,data,updated_at&order=collection,id&limit=1000&offset=' + off + '&' + qs);
    if (!r.ok) throw new HttpError(500, 'Không đọc được dữ liệu.');
    const a = r.json || []; out.push(...a);
    if (a.length < 1000) break;
  }
  return out;
}

/* Các bé gắn với tài khoản: so khớp theo email hoặc số điện thoại phụ huynh ghi trong hồ sơ trẻ */
async function myKids(key) {
  const filt = key.includes('@') ? '&data->>pe=ilike.' + U(key) : '';
  const r = await L.pageAll('/rest/v1/records?select=id,pe:data->>pe,pp:data->>pp,gr:data->>gr&collection=eq.kids&order=id' + filt);
  if (!r.ok) throw new HttpError(500, 'Không đọc được hồ sơ trẻ.');
  const ks = (r.json || []).filter(k => pkeyOf(k) === key && SAFE_ID.test(String(k.id)));
  return { ids: ks.map(k => k.id).sort(), groups: [...new Set(ks.map(k => k.gr).filter(Boolean))] };
}

/* Nhân viên chỉ lộ tên, chức vụ, vai trò (không email, điện thoại, lương) */
const safeStaff = d => ({ id: d.id, n: d.n, role: d.role, pos: d.pos || '', st: d.st, em: '', ph: '', sd: '', sup: '' });

/* Ảnh, video, tài liệu: phụ huynh chỉ thấy tệp đã chia sẻ (sh) và có gắn ít nhất một bé của mình; chỉ giữ mã bé của chính họ, không trả đường dẫn kho */
const MEDIA_PATH = /^m\/[A-Za-z0-9_.\-]{1,80}$/, SIGN_SECONDS = 900;
const str = (v, n) => String(v == null ? '' : v).slice(0, n);
function parentMedia(d, ids) {
  if (!d || typeof d !== 'object' || !d.sh || !Array.isArray(d.ks)) return null;
  const own = d.ks.filter(i => typeof i === 'string' && ids.includes(i));
  if (!own.length || typeof d.p !== 'string' || !MEDIA_PATH.test(d.p)) return null;
  return { id: str(d.id, 64), kind: ['img', 'vid', 'doc'].includes(d.kind) ? d.kind : 'doc', t: str(d.t, 200), ct: str(d.ct, 100), sz: +d.sz || 0, d: str(d.d, 10), bn: str(d.bn, 100), ks: own, n: str(d.n, 500), cat: str(d.cat, 60), sh: 1 };
}

/* Tài liệu tham khảo: chung cho mọi phụ huynh, chỉ mục đã đăng. Tệp ở kho riêng tư, tiền tố r/ */
const REF_PATH = /^r\/[A-Za-z0-9_.\-]{1,80}$/, TRI_PATH = /^t\/[A-Za-z0-9_.\-]{1,80}$/;
function parentRef(d) {
  if (!d || typeof d !== 'object' || !d.sh || typeof d.p !== 'string' || !REF_PATH.test(d.p)) return null;
  return { id: str(d.id, 64), kind: ['img', 'vid', 'doc'].includes(d.kind) ? d.kind : 'doc', t: str(d.t, 200), ct: str(d.ct, 100), sz: +d.sz || 0, d: str(d.d, 10), n: str(d.n, 1500), cat: str(d.cat, 60), sh: 1 };
}
/* Góc tri ân: cần đã đăng (sh) và đã ghi nhận gia đình đồng ý (cs). Chỉ trả loại tệp, số tệp (không đường dẫn), tên hiển thị đã rút gọn; không trả mã bé, người đăng */
function parentTri(d) {
  if (!d || typeof d !== 'object' || !d.sh || !d.cs) return null;
  const ph = (Array.isArray(d.ph) ? d.ph : []).filter(f => f && typeof f.p === 'string' && TRI_PATH.test(f.p)).slice(0, 4).map(f => ({ ct: str(f.ct, 100) }));
  return { id: str(d.id, 64), cat: ['tn', 'tb', 'cm'].includes(d.cat) ? d.cat : 'cm', t: str(d.t, 200), n: str(d.n, 1500), who: str(d.who, 80), d: str(d.d, 10), ph, sh: 1, cs: 1 };
}

/* Thông tin hiển thị trên màn hình khóa của phụ huynh: chỉ số tiền và tháng của chính họ, kèm số điện thoại Trung tâm */
async function lockNotice(l) {
  const c = await fetchRows('records', 'collection=eq.cfg');
  const cfg = (c[0] && c[0].data) || {};
  return { amt: l.amt, months: l.months, due: l.due, today: l.today, tel: String(cfg.tel || ''), name: String(cfg.name || '') };
}
const LOCKED_MSG = 'Cổng phụ huynh đang tạm khóa vì học phí quá hạn. Vui lòng liên hệ Trung tâm.';

/* Cấu hình tiền gửi cho phụ huynh: chỉ các khóa trình duyệt cần để tự tính học phí (đơn giá 1-1, bán trú, giá từng loại 1-1).
   Không gửi giảm trừ gia cảnh, thuế, mức trừ vi phạm của nhân viên; khóa lạ cũng bị bỏ (danh sách trắng). Khớp CFG_MONEY ở src/build/p02b-cloud.js. */
const PARENT_CFGM = ['p11', 'pbtDay', 'pbtDay11', 'lt_ng', 'lt_nh', 'lt_gq', 'lt_ms', 'lt_vd', 'lt_tc', 'lt_nc'];
/* dạy thay: phụ huynh chỉ nhận ngày, buổi, bé, giáo viên dạy thay và giờ học đã đổi (nếu có); không nhận giáo viên gốc, ghi chú (lý do nghỉ) hay người phân công */
/* học đột xuất: phụ huynh chỉ thấy ngày, lớp và học phí của bé mình (không thấy người ghi, ghi chú nội bộ) */
const parentBx = d => ({ id: d.id, hs: d.hs, d: d.d, gr: d.gr, a: typeof d.a === 'number' && isFinite(d.a) && d.a >= 0 ? d.a : undefined });
const parentSub = d => Object.assign({ id: d.id, d: d.d, sid: d.sid, hs: d.hs, gv: d.gv }, typeof d.slot === 'string' && /^\d{2}:\d{2}$/.test(d.slot) ? { slot: d.slot } : {});
const parentCfgm = d => { const o = {}; PARENT_CFGM.forEach(k => { if (d && d[k] != null) o[k] = d[k]; }); return o; };

async function snapshot(me, since, known) {
  const k = await myKids(me.key);
  const lk = await K.lockForParent(me.key, k.ids);
  if (lk.locked) return { locked: true, lock: await lockNotice(lk) };
  if (known !== undefined && String(known) !== k.ids.join(',')) return { reload: true };
  const ids = k.ids, sf = since ? '&updated_at=gt.' + U(since.records || '1970-01-01T00:00:00Z') : '', sm = since ? '&updated_at=gt.' + U(since.money || '1970-01-01T00:00:00Z') : '';
  const job = [
    ['records', 'collection=in.(cfg,groups,menu,tpl,cg,tkb,hol)' + sf],
    ['records', 'collection=eq.staff' + sf],
    ['records', 'collection=eq.nt&data->>aud=eq.ph' + sf],
    ['records', 'collection=eq.rd&id=like.' + U('*|' + me.pid) + sf]
  ];
  if (ids.length) {
    job.push(['records', 'collection=eq.kids&id=' + inList(ids) + sf]);
    ['plans:k', 'sess:k', 'mk:hs', 'lich:hs', 'sub:hs', 'bx:hs'].forEach(s => { const [c, f] = s.split(':'); job.push(['records', 'collection=eq.' + c + '&data->>' + f + '=' + inList(ids) + sf]); });
    job.push(['records', 'collection=eq.rp&data->>hs=' + inList(ids) + '&data->>s=eq.gui' + sf]);
    job.push(['records', 'collection=eq.att&' + orList(ids, i => 'id.like.*|' + i) + sf]);
    job.push(['money', 'collection=eq.set&' + orList(ids, i => 'id.like.' + i + '|*') + sm]);
    job.push(['money', 'collection=eq.kpr&id=' + inList(ids) + sm]);   /* giá riêng từng bé: chỉ của bé thuộc tài khoản */
    job.push(['money', 'collection=eq.dep&id=' + inList(ids) + sm]);   /* phí cọc từng bé: chỉ của bé thuộc tài khoản (số tiền và ngày hoàn) */
    job.push(['money', 'collection=eq.lg&data->>hs=' + inList(ids) + sm]);
    job.push(['records', 'collection=eq.media' + (since ? '' : '&data->>sh=eq.1') + sf]);
  }
  job.push(['money', 'collection=eq.cfgm' + sm]);
  /* nội dung chung cho mọi phụ huynh (không phụ thuộc bé): lần đầu chỉ lấy mục đã đăng; khi đồng bộ lấy cả mục vừa gỡ để báo "gone" */
  job.push(['records', 'collection=in.(ref,tri)' + (since ? '' : '&data->>sh=eq.1') + sf]);
  const res = await Promise.all(job.map(j => fetchRows(j[0] === 'money' ? 'money_records' : 'records', j[1])));
  const records = [], money = [];
  res.forEach((rows, i) => {
    const t = job[i][0];
    rows.forEach(r => {
      const c = r.collection;
      if (t === 'money') { money.push(r.collection === 'cfgm' ? Object.assign({}, r, { data: parentCfgm(r.data) }) : r); return; }
      if (c === 'staff') { records.push({ collection: c, id: r.id, data: safeStaff(r.data || {}), updated_at: r.updated_at }); return; }
      if (c === 'sub') { records.push({ collection: c, id: r.id, data: parentSub(r.data || {}), updated_at: r.updated_at }); return; }
      if (c === 'bx') { records.push({ collection: c, id: r.id, data: parentBx(r.data || {}), updated_at: r.updated_at }); return; }
      if (c === 'nt') { const n = r.data || {}; if (!(n.tg === 'all' || ids.includes(n.tg) || k.groups.includes(n.tg))) return; }
      if (c === 'media') {
        const m = parentMedia(r.data, ids);
        /* khi đồng bộ thay đổi: tệp vừa bị thu hồi chia sẻ hoặc gỡ bé thì báo "gone" để ẩn, không trả nội dung */
        if (m) records.push({ collection: c, id: r.id, data: m, updated_at: r.updated_at });
        else if (since) records.push({ collection: c, id: r.id, data: { id: r.id, gone: 1 }, updated_at: r.updated_at });
        return;
      }
      if (c === 'ref' || c === 'tri') {
        const m = c === 'ref' ? parentRef(r.data) : parentTri(r.data);
        if (m) records.push({ collection: c, id: r.id, data: m, updated_at: r.updated_at });
        else if (since) records.push({ collection: c, id: r.id, data: { id: r.id, gone: 1 }, updated_at: r.updated_at });
        return;
      }
      if (c === 'att' && !ids.includes(String(r.id).split('|')[2])) return;
      if (c === 'rd' && !String(r.id).endsWith('|' + me.pid)) return;
      records.push(r);
    });
  });
  /* khi đồng bộ: kèm danh sách mã Tài liệu tham khảo, Góc tri ân đang được đăng, để trình duyệt gỡ ngay mục đã bị xóa (dòng bị xóa thì không còn để báo "gone") */
  const out = { records, money, kids: ids };
  if (since) {
    const all = await fetchRows('records', 'collection=in.(ref,tri)&data->>sh=eq.1');
    out.live = { ref: all.filter(r => r.collection === 'ref' && parentRef(r.data)).map(r => r.id), tri: all.filter(r => r.collection === 'tri' && parentTri(r.data)).map(r => r.id) };
    /* dạy thay đã bỏ thì dòng bị xóa: gửi danh sách đang có của bé để máy phụ huynh gỡ */
    out.live.bx = ids.length ? (await fetchRows('records', 'collection=eq.bx&data->>hs=' + inList(ids))).map(r => r.id) : [];
    out.live.sub = ids.length ? (await fetchRows('records', 'collection=eq.sub&data->>hs=' + inList(ids))).map(r => r.id) : [];
  }
  return out;
}

/* ---- ghi: chỉ vài loại dữ liệu, chỉ của bé thuộc tài khoản ---- */
const dowOf = d => { const x = new Date(d + 'T00:00:00Z'); return x.getUTCDay(); };
async function existing(coll, ids) {
  if (!ids.length) return new Map();
  const rows = await fetchRows('records', 'collection=eq.' + coll + '&id=' + inList(ids));
  return new Map(rows.map(r => [r.id, r.data || {}]));
}
/* Giờ bắt đầu ca 1-1 chọn tự do, mỗi ca 50 phút: hai ca chồng giờ khi cách nhau dưới 50 phút */
const SLOT_MIN = 50, SLOT_FIRST = '07:15', SLOT_LAST = '19:10';   /* ca 50 phút trong khung 07:15 đến 20:00 */
const slotOk = v => typeof v === 'string' && /^([01]\d|2[0-3]):[0-5]\d$/.test(v) && v >= SLOT_FIRST && v <= SLOT_LAST;
const tmin = t => { const [h, m] = String(t).split(':').map(Number); return h * 60 + m; };
const slotOver = (a, b) => Math.abs(tmin(a) - tmin(b)) < SLOT_MIN;
/* giáo viên lớp bán trú ngang nhau: g.ts; dữ liệu cũ chỉ có g.gv và g.tg (giống grTs ở src/build/p04-domain.js) */
const grTs = g => Array.isArray(g.ts) ? g.ts.filter(Boolean) : [g.gv, g.tg].filter(Boolean);
async function lichConflict(x) {
  const w = dowOf(x.date);
  const hol = await fetchRows('records', 'collection=eq.hol');
  const closed = hol.find(r => r.data && r.data.d === x.date);
  if (closed) return 'Trung tâm nghỉ ngày này (' + (closed.data.n || 'nghỉ lễ') + ')';
  const gs = await fetchRows('records', 'collection=eq.groups');
  if (w >= 1 && w <= 5 && gs.some(g => g.data && grTs(g.data).includes(x.gv))) return 'Giáo viên đang phụ trách lớp bán trú vào ngày này';
  const ls = await fetchRows('records', 'collection=eq.lich&' + orList([1], () => 'data->>date.eq.' + x.date + ',data->>day.eq.' + w));
  const same = ls.map(r => r.data).filter(l => l.id !== x.id && l.slot && slotOver(l.slot, x.slot) && ((l.type === 'bu' && l.date === x.date) || (l.type === '11' && +l.day === w)));
  if (same.some(l => l.gv === x.gv)) return 'Giáo viên đã có buổi khác ở khung giờ này';
  if (same.some(l => l.hs === x.hs)) return 'Trẻ đã có buổi khác ở khung giờ này';
  return '';
}

async function put(me, b) {
  const rows = Array.isArray(b.rows) ? b.rows : [], dels = Array.isArray(b.dels) ? b.dels : [];
  if (rows.length > 400 || dels.length > 400) throw new HttpError(400, 'Quá nhiều dòng trong một lần lưu.');
  const { ids } = await myKids(me.key);
  if ((await K.lockForParent(me.key, ids)).locked) throw new HttpError(423, LOCKED_MSG);
  const deny = m => new HttpError(403, m || 'Không có quyền lưu dữ liệu này.');
  const isMine = d => d && typeof d.hs === 'string' && ids.includes(d.hs);
  const wantIds = c => [...rows.filter(r => r && r.collection === c).map(r => String(r.id)), ...dels.filter(r => r && r.collection === c).map(r => String(r.id))];
  const old = { mk: await existing('mk', wantIds('mk').filter(i => SAFE_ID.test(i))), lich: await existing('lich', wantIds('lich').filter(i => SAFE_ID.test(i))) };
  const ok = [];
  for (const r of rows) {
    if (!r || typeof r.collection !== 'string' || typeof r.id !== 'string' || !r.id || r.id.length > 200) throw deny();
    const c = r.collection, d = r.data;
    if (JSON.stringify(d === undefined ? null : d).length > 20000) throw deny('Dữ liệu quá lớn.');
    if (c === 'mk') {
      if (!SAFE_ID.test(r.id) || !isMine(d) || (old.mk.has(r.id) && !isMine(old.mk.get(r.id)))) throw deny();
      /* hạn bù, số lần gia hạn và kết quả xử lý (hoàn, không hoàn) do Trung tâm quyết định: phụ huynh không được đặt hay sửa */
      { const o = old.mk.get(r.id); for (const f of ['res', 'dl', 'ext']) { if (o && o[f] !== undefined) d[f] = o[f]; else delete d[f]; } }
    } else if (c === 'lich') {
      if (!SAFE_ID.test(r.id) || !isMine(d) || d.type !== 'bu' || typeof d.date !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(d.date) || !slotOk(d.slot)) throw deny('Giờ học bù không hợp lệ.');
      const o = old.lich.get(r.id);
      if (o && (!isMine(o) || o.type !== 'bu')) throw deny();
      if (!o || o.date !== d.date || o.slot !== d.slot || o.gv !== d.gv) {
        const m = await lichConflict(Object.assign({}, d, { id: r.id }));
        if (m) throw deny('Giờ này không còn trống: ' + m);
      }
    } else if (c === 'rd') {
      if (!r.id.endsWith('|' + me.pid) || !(typeof d === 'boolean' || typeof d === 'number' || (typeof d === 'string' && d.length <= 40))) throw deny();
    } else throw deny();
    ok.push({ collection: c, id: r.id, data: d });
  }
  const gone = [];
  for (const r of dels) {
    if (!r || r.collection !== 'lich' || typeof r.id !== 'string' || !SAFE_ID.test(r.id)) throw deny();
    const o = old.lich.get(r.id);
    if (o && (!isMine(o) || o.type !== 'bu')) throw deny();
    if (o) gone.push(r.id);
  }
  if (ok.length) {
    const w = await sbSecret('/rest/v1/records?on_conflict=collection,id', { method: 'POST', headers: { Prefer: 'resolution=merge-duplicates,return=minimal' }, body: ok });
    if (!w.ok) throw new HttpError(500, 'Không lưu được dữ liệu.');
  }
  if (gone.length) {
    const d = await sbSecret('/rest/v1/records?collection=eq.lich&id=' + inList(gone), { method: 'DELETE' });
    if (!d.ok) throw new HttpError(500, 'Không xóa được dữ liệu.');
  }
  return { ok: true };
}

/* ---- đường xem tạm cho ảnh, video, tài liệu ---- */
async function sign(me, b) {
  const list = v => [...new Set((Array.isArray(v) ? v : []).map(String))];
  const want = list(b.ids).filter(i => SAFE_ID.test(i)).slice(0, 40);
  const wantRef = list(b.refs).filter(i => SAFE_ID.test(i)).slice(0, 40);
  const wantTri = list(b.tris).filter(i => /^[A-Za-z0-9_.\-]{1,64}:[0-3]$/.test(i)).slice(0, 40);
  if (!want.length && !wantRef.length && !wantTri.length) return { urls: {}, gone: [] };
  const { ids } = await myKids(me.key);
  if ((await K.lockForParent(me.key, ids)).locked) throw new HttpError(423, LOCKED_MSG);
  /* mỗi mục: khóa trả về, đường dẫn trong kho, và có được xem không */
  const todo = [];
  if (want.length) (await fetchRows('records', 'collection=eq.media&id=' + inList(want))).forEach(r => { if (parentMedia(r.data, ids)) todo.push({ key: r.id, p: r.data.p }); });
  if (wantRef.length) (await fetchRows('records', 'collection=eq.ref&id=' + inList(wantRef))).forEach(r => { if (parentRef(r.data)) todo.push({ key: 'r:' + r.id, p: r.data.p }); });
  if (wantTri.length) {
    const tids = [...new Set(wantTri.map(x => x.split(':')[0]))];
    (await fetchRows('records', 'collection=eq.tri&id=' + inList(tids))).forEach(r => {
      if (!parentTri(r.data)) return;
      const files = (r.data.ph || []).filter(f => f && typeof f.p === 'string' && TRI_PATH.test(f.p)).slice(0, 4);
      wantTri.forEach(x => { const [id, n] = x.split(':'); if (id === r.id && files[+n]) todo.push({ key: 't:' + x, p: files[+n].p }); });
    });
  }
  const urls = {};
  if (todo.length) {
    const s = await sbSecret('/storage/v1/object/sign/gb-media', { method: 'POST', body: { expiresIn: SIGN_SECONDS, paths: todo.map(x => x.p) } });
    if (!s.ok) throw new HttpError(502, 'Chưa lấy được đường xem tệp. Hãy thử lại sau.');
    const by = new Map((Array.isArray(s.json) ? s.json : []).map(x => [x && x.path, x]));
    todo.forEach(t => { const x = by.get(t.p); if (x && x.signedURL && !x.error) urls[t.key] = L.sbUrl() + '/storage/v1' + x.signedURL; });
  }
  const all = want.concat(wantRef.map(i => 'r:' + i), wantTri.map(i => 't:' + i));
  return { urls, gone: all.filter(k => !todo.some(t => t.key === k)), ttl: SIGN_SECONDS };
}

module.exports = L.wrap(async (b, req) => {
  const me = await parentOf(req);
  if (b.action === 'load') return snapshot(me);
  if (b.action === 'pull') return snapshot(me, b.since && typeof b.since === 'object' ? b.since : { records: '1970-01-01T00:00:00Z', money: '1970-01-01T00:00:00Z' }, Array.isArray(b.known) ? b.known.join(',') : '');
  if (b.action === 'put') return put(me, b);
  if (b.action === 'sign') return sign(me, b);
  throw new HttpError(400, 'Thao tác không hợp lệ.');
});
