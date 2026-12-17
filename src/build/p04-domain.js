/* ===== Nghiệp vụ: tra cứu, học phí, hoàn phí, lịch, chấm công, lương ===== */
const kidBy=id=>DB.kids.find(k=>k.id===id);
const stBy=id=>DB.staff.find(s=>s.id===id);
const grBy=id=>DB.groups.find(g=>g.id===id);
/* Giáo viên lớp bán trú: g.ts là danh sách người phụ trách, ngang nhau, không có chính hay phụ (mỗi lớp thường có 3 người). Dữ liệu cũ chỉ có g.gv và g.tg thì đọc từ hai trường đó. Khi lưu, grSet còn ghi hai người đầu vào g.gv, g.tg chỉ để bản cũ vẫn đọc được; mã mới không đọc hai trường này, luôn dùng grTs. */
const grTs=g=>!g?[]:Array.isArray(g.ts)?g.ts.filter(Boolean):[g.gv,g.tg].filter(Boolean);
const grHas=(g,id)=>!!id&&grTs(g).includes(id);
const grOf=id=>DB.groups.find(g=>grHas(g,id));
const grNames=g=>grTs(g).map(stBy).filter(Boolean).map(s=>s.n).join(', ')||'Chưa phân công';
const grSet=(g,ids)=>{ids=[...new Set((ids||[]).filter(Boolean))];g.ts=ids;g.gv=ids[0]||'';g.tg=ids[1]||''};
/* một dòng của dayList có người này phụ trách không (ca 1-1, học bù: một giáo viên; bán trú: cả danh sách giáo viên của lớp) */
const rowHas=(s,id)=>!!id&&(s.gv===id||(s.ts||[]).includes(id));
const kn=id=>{const k=kidBy(id);return k?k.n:'(đã xóa)'};
const sn=id=>{const s=stBy(id);return s?s.n:'Chưa phân công'};
/* Giáo viên 1-1 của một bé: k.ts là danh sách, ngang nhau (không có giáo viên chính), vì nhiều giáo viên dạy chung một bé và mỗi người có thể dạy nội dung khác nhau (ví dụ cô A dạy Ngôn ngữ, cô B dạy Vận động – giác quan). Mỗi ca 1-1 (l.gv) do đúng một người dạy; k.tc[mã nhân sự] là ghi chú nội dung người đó phụ trách. Dữ liệu cũ chỉ có k.gv thì đọc từ đó. kSet ghi k.ts và giữ người đầu ở k.gv chỉ để bản cũ vẫn đọc được; mã mới không đọc k.gv, không viết k.gv===. */
const TC_MAX=80,TC_HINT=['Ngôn ngữ','Vận động – giác quan','Vận động thô – vận động tinh','Kỹ năng tự chăm sóc','Hòa nhập nhóm','Nhận thức','Chơi và tương tác','Massage cảm thụ','Vận động dưới nước'];
const kTs=k=>!k?[]:Array.isArray(k.ts)?k.ts.filter(Boolean):(k.gv?[k.gv]:[]);
const kHas=(k,id)=>!!id&&kTs(k).includes(id);
const kTc=(k,id)=>(k&&k.tc&&k.tc[id])||'';
/* tên các giáo viên của bé; withTc=true kèm nội dung phụ trách trong ngoặc */
const kNames=(k,withTc)=>kTs(k).map(id=>sn(id)+(withTc&&kTc(k,id)?' ('+kTc(k,id)+')':'')).join(', ');
/* tên gọi ngắn của các giáo viên (hai chữ cuối của mỗi tên), cách nhau dấu phẩy */
const kGiven=k=>kTs(k).map(id=>given(sn(id))).join(', ');
const kSet=(k,ids,tc)=>{ids=[...new Set((ids||[]).filter(Boolean))];k.ts=ids;k.gv=ids[0]||'';
 const src=tc!==undefined?(tc||{}):(k.tc||{}),o={};ids.forEach(id=>{const t=String(src[id]||'').trim().slice(0,TC_MAX);if(t)o[id]=t});
 if(Object.keys(o).length)k.tc=o;else delete k.tc};
const policyH=k=>`<div class="note"><b>${esc(POLICY[k].t)}</b>${POLICY[k].p.map(t=>`<p style="margin-top:6px">${esc(t)}</p>`).join('')}</div>`;

/* --- Học phí và bảng tính chấm công học sinh --- */
const fee11=k=>k.f11||DB.cfg.p11;
/* Loại can thiệp 1-1 và giá mỗi giờ (đồng). Mỗi ca 1-1 trong lịch mang mã loại (l.lt); ca cũ chưa có loại thì tính theo giá chung fee11. */
const LT=[{c:'ng',n:'Học cá nhân ngôn ngữ',f:180000},{c:'nh',n:'Học nhóm',f:180000},{c:'gq',n:'Học vận động – giác quan',f:200000},{c:'ms',n:'Massage điều hoà cảm thụ bản thể',f:200000},{c:'vd',n:'Học vận động thô – vận động tinh',f:200000},{c:'tc',n:'Học kỹ năng tự chăm sóc: mặc áo, đánh răng...',f:180000},{c:'nc',n:'Học vận động dưới nước',f:190000}];
const LTM=Object.fromEntries(LT.map(x=>[x.c,x]));
/* Giá từng loại do Trưởng Trung tâm chỉnh ở Nhân sự → Cài đặt (DB.cfg['lt_'+mã], tiền nên đi theo CFG_MONEY); chưa chỉnh thì dùng giá gốc x.f. */
const ltFee=x=>{const v=DB.cfg&&DB.cfg['lt_'+x.c];return v==null?x.f:v};
/* Giá riêng từng bé (money_records, collection kpr, khóa = mã bé, {mã loại: giá}): đứng trước giá chung của loại. Không có thì dùng giá chung. */
const kidLt=(k,c)=>{const o=(DB.kpr||{})[k.id];return o&&o[c]!=null?o[c]:null};
/* Giá bán trú 1 ngày riêng của bé: cùng kho kpr, khóa 'bt' (không trùng mã loại 1-1). Là giá trọn gói một ngày, đã gồm một ca 1-1 trong gói;
   phần ca 1-1 trong gói vẫn theo thông số chung pbtDay11 (xem feeOf), nên chênh lệch nằm ở phần phí bán trú. Không có thì dùng giá chung pbtDay. */
const kidBtOwn=k=>{const o=(DB.kpr||{})[k.id],v=o&&o.bt;return typeof v==='number'&&isFinite(v)&&v>=0?v:null};
const kidBt=k=>{const v=kidBtOwn(k);return v!=null?v:(DB.cfg.pbtDay||0)};
/* bé có đặt giá riêng nào không (giá bán trú hoặc giá một loại 1-1) */
const hasKpr=k=>{const o=(DB.kpr||{})[k.id];return !!o&&(kidBtOwn(k)!=null||LT.some(x=>o[x.c]!=null))};
const feeSlot=(k,sid)=>{const l=DB.lich.find(x=>x.id===sid);if(l&&l.lt&&LTM[l.lt]){const p=kidLt(k,l.lt);return p!=null?p:ltFee(LTM[l.lt])}return fee11(k)};
/* --- Thời khóa biểu bán trú và giờ 1-1 --- */
const tmin=t=>{const [h,m]=String(t).split(':').map(Number);return h*60+m};
const tkbRows=gid=>(DB.tkb||[]).filter(r=>r.gr===gid||!r.gr).slice().sort((a,b)=>tmin(a.s)-tmin(b.s)||tmin(a.e)-tmin(b.e));
/* nhắc khi ca 1-1 của bé bán trú nằm ngoài giờ bán trú hoặc trùng giờ ăn, ngủ trưa của lớp */
function btWarn(k,w,slot){if(!btHas(k,w))return'';const e=slotEnd(slot);
 if(tmin(slot)<tmin(BT.s)||tmin(e)>tmin(BT.e))return'ca nằm ngoài giờ bán trú ('+BTLB+')';
 const hit=tkbRows(k.gr).find(r=>(r.k==='an'||r.k==='ngu')&&tmin(slot)<tmin(r.e)&&tmin(e)>tmin(r.s));
 return hit?'trùng giờ "'+hit.n.toLowerCase()+'" của lớp ('+hit.s+'–'+hit.e+')':''}
/* Ca 1-1 nằm trong gói bán trú: mỗi ngày bán trú của bé có đúng một ca 1-1 (ca sớm nhất trong ngày) tính vào phí bán trú, không tính riêng. */
/* Ca 1-1 hằng tuần có thể có ngày bắt đầu l.from và ngày cuối cùng còn áp dụng l.to (ISO yyyy-mm-dd, đều tùy chọn): đổi lịch "từ ngày X" thì ca cũ kết thúc ngày X-1, ca mới bắt đầu ngày X, nên lịch sử (điểm danh, học phí, lương các ngày trước) không đổi. Mọi nơi đọc ca theo một ngày cụ thể phải lọc bằng lOn/lWk; lịch hằng tuần hiện tại đọc bằng kLs. */
/* Bé ngưng học: lịch 1-1 và học bù của bé tự hết hiệu lực từ ngày ngưng (k.stopAt, hoặc ngày sau k.fe), nên giáo viên của bé rảnh các khung giờ đó để xếp bé khác. Ngày trước ngày ngưng giữ nguyên (điểm danh, học phí, lương). Bé ngưng từ trước khi có ngày ngưng (dữ liệu cũ) chỉ được giải phóng ở các nơi kiểm tra trùng giờ và lịch (lKidOn), không đổi lịch sử. */
let _kmap=null,_kmapA=null,_kmapN=-1;
const kidFast=id=>{if(_kmapA!==DB.kids||_kmapN!==DB.kids.length){_kmap=new Map(DB.kids.map(k=>[k.id,k]));_kmapA=DB.kids;_kmapN=DB.kids.length}return _kmap.get(id)};
const kStopFrom=k=>k&&k.st==='nghi'?(k.stopAt||(k.fe?addD(k.fe,1):'')):'';
/* Ngày bắt đầu học của bé (k.sd, hoặc k.fs nếu sớm hơn): các ngày trước đó bé chưa có lịch học nên không hiện ở lịch giáo viên, điểm danh, học phí. Bé cũ đã có điểm danh trước ngày nhập học (dữ liệu nhập muộn) giữ nguyên lịch sử, không áp quy tắc này (kidHist). */
let _hist=null,_histT=0,_histA=null;
function kidHist(id){const n=Date.now();if(_histA!==DB.att||!_hist||n-_histT>1500){_hist=new Map();_histA=DB.att;_histT=n;for(const key in DB.att||{}){const p=key.split('|');if(p.length<3)continue;const e=_hist.get(p[2]);if(!e||p[0]<e)_hist.set(p[2],p[0])}}return _hist.get(id)||''}
const kStartOn=k=>{if(!k||!k.sd)return '';const s=k.fs&&k.fs<k.sd?k.fs:k.sd;const h=kidHist(k.id);return h&&h<s?'':s};
const lStopOk=(l,d)=>{if(!l.hs)return true;const k=kidFast(l.hs);const sf=kStopFrom(k);if(sf&&d>=sf)return false;const st=kStartOn(k);return !st||d>=st};
const lKidOn=(l,d)=>{const k=l.hs&&kidFast(l.hs);if(!k||k.st!=='nghi')return true;const sf=kStopFrom(k);return sf?d<sf:false};
const lOn=(l,d)=>(!l.from||d>=l.from)&&(!l.to||d<=l.to)&&lStopOk(l,d);
const lWk=(l,w,d)=>l.type==='11'&&l.day===w&&lOn(l,d);
const lCur=l=>l.type!=='11'||!l.to||l.to>=TODAY;
const lOv=(a,b)=>(!a.to||!b.from||a.to>=b.from)&&(!b.to||!a.from||b.to>=a.from);
const lEnded=id=>{const l=DB.lich.find(x=>x.id===id);return !!(l&&l.type==='11'&&l.to)};
const kLs=id=>{const ls=DB.lich.filter(l=>l.type==='11'&&l.hs===id),a=ls.filter(l=>lOn(l,TODAY));return a.length?a:ls.filter(lCur)};
function incIdW(k,w,d){if(!k||!(d?btHasOn(k,d):btHas(k,w)))return '';let b=null;DB.lich.forEach(l=>{if(l.type==='11'&&l.hs===k.id&&l.day===w&&(!d||lOn(l,d))&&(!b||l.slot<b.slot))b=l});return b?b.id:''}
const incSession=(k,d)=>incIdW(k,dow(d),d);
/* lớp bán trú có học vào thứ này không: thứ Hai đến thứ Sáu luôn mở; thứ Bảy chỉ mở khi có bé đăng ký học thứ Bảy */
const grOpen=(g,w)=>w>=1&&w<=5||(w===6&&DB.kids.some(k=>k.gr===g.id&&k.st==='dang'&&btHas(k,6)));
/* --- Ngày nghỉ lễ / Trung tâm cho nghỉ: Trung tâm đặt trước, học phí trả trước tính theo lịch đã trừ các ngày này --- */
const holOf=d=>(DB.hol||[]).find(h=>h.d===d)||null;
const isClosed=d=>!!holOf(d);
/* Ngày có lịch dạy: T2–T7 như cũ; Chủ nhật chỉ khi có ca 1-1 hằng tuần (day:0) hoặc buổi học bù đúng ngày đó. isW giữ nguyên nghĩa "ngày làm việc" (ngày công, chấm công, nghỉ phép): Chủ nhật vẫn không phải ngày công. */
const sunHas=d=>dow(d)===0&&DB.lich.some(l=>(l.type==='11'&&l.day===0&&lOn(l,d))||(l.type==='bu'&&l.date===d));
const isSch=d=>isW(d)||sunHas(d);
/* giáo viên có ca 1-1 hằng tuần vào Chủ nhật */
const sunTeacher=id=>DB.lich.some(l=>l.gv===id&&l.type==='11'&&l.day===0&&lCur(l));
const HOLK={le:'Nghỉ lễ',tt:'Trung tâm cho nghỉ'};
const holIn=m=>(DB.hol||[]).filter(h=>h.d.slice(0,7)===m&&dow(h.d)!==0).sort((a,b)=>a.d<b.d?-1:1);
/* Chi tiết từng ngày nghỉ lễ / Trung tâm nghỉ được hoàn phí (phân bổ theo thứ tự ngày, tổng không vượt tổng hoàn hc) */
const holItems=(k,m,hc)=>{let left=hc;const out=[];holIn(m).forEach(h=>{if(left<=0)return;const v=holKid(k,h.d).money;if(!(v>0))return;const a=Math.min(v,left);left-=a;out.push({d:h.d,n:h.n||'',k:h.k||'le',amt:a})});return out};
/* Học đột xuất: bé bán trú xin học thêm một ngày ngoài lịch (ví dụ thứ Bảy). Collection bx = {id,hs,d,gr,a?,n,by,at}: a = học phí ngày đó (không có thì giá bán trú một ngày của bé, kidBt).
   Ngày này có hàng điểm danh như ngày bán trú (sched trả xtra:1) nhưng KHÔNG nằm trong hóa đơn tháng của chính ngày đó: học phí cộng vào tháng sau (bxCharge, monthFee, feeBreak). Bé nghỉ P, TT/GV nghỉ hoặc nhập viện thì không tính; có mặt, nghỉ KP hoặc chưa điểm danh thì tính. */
const bxOn=(k,d)=>(DB.bx||[]).find(x=>x.hs===k.id&&x.d===d)||null;
const bxAmt=(k,x)=>typeof x.a==='number'&&isFinite(x.a)&&x.a>=0?x.a:kidBt(k);
const BX_FREE=['p','tt','bv'];
function bxCharge(k,m){const items=(DB.bx||[]).filter(x=>x.hs===k.id&&x.d.slice(0,7)===m).sort((a,b)=>a.d<b.d?-1:1).map(x=>{const code=DB.att[x.d+'|'+(x.gr||k.gr)+'|'+k.id]||'';return{x,d:x.d,code,amt:bxAmt(k,x),on:!BX_FREE.includes(code)}});
 return{items,total:k.st==='dang'?items.filter(i=>i.on).reduce((s,i)=>s+i.amt,0):0}}
function sched(k,m){const out=[],ls=DB.lich.filter(l=>l.hs===k.id);
 for(const d of mDates(m)){const w=dow(d),bd=btOn(k,d);if(isClosed(d))continue;
  const day=ls.filter(l=>lWk(l,w,d)).sort((x,y)=>x.slot<y.slot?-1:x.slot>y.slot?1:0),inBt=bd.includes(w);
  day.forEach((l,i)=>out.push({d,sid:l.id,kind:'11',slot:l.slot,inc:inBt&&i===0}));
  ls.forEach(l=>{if(l.type==='bu'&&l.date===d)out.push({d,sid:l.id,kind:'bu',slot:l.slot})});
  if(inBt)out.push({d,sid:k.gr,kind:'bt',slot:BT.s});
  else if(k.gr&&bxOn(k,d))out.push({d,sid:k.gr,kind:'bt',slot:BT.s,xtra:1})}
 return out}
/* Thời gian tính phí riêng của bé: k.fs = tính từ ngày, k.fe = tính đến hết ngày (cả hai tùy chọn, ISO yyyy-mm-dd).
   Không đặt thì tính như cũ: từ đầu tháng nhập học (k.sd) đến khi bé ngưng. Chỉ các buổi trong khoảng này mới tính học phí, hoàn phí nghỉ và
   ảnh hưởng ngày nghỉ lễ; lịch học và điểm danh vẫn như cũ (bé vẫn có thể học thử ngoài khoảng tính phí). */
const feeOn=(k,d)=>(!k.fs||d>=k.fs)&&(!k.fe||d<=k.fe);
const feeStartM=k=>(k.fs||k.sd||'').slice(0,7);
const hasFeeWin=k=>!!(k.fs||k.fe);
/* Bé đã ngưng học: tháng cuối còn tính phí = tháng của k.fe (nếu đặt) hoặc của ngày trước ngày ngưng (stopAt). Ngưng ngày 1/12 nghĩa là hết học phí từ tháng 12.
   Các tháng sau đó không còn học phí, kể cả khi hóa đơn đã lập trước khi bé ngưng; chưa có ngày ngưng (dữ liệu cũ) thì giữ như cũ. */
const feeLastM=k=>k.st==='nghi'?(k.fe||(k.stopAt?addD(k.stopAt,-1):'')).slice(0,7):'';
const feeStopped=(k,m)=>{const l=feeLastM(k);return!!l&&m>l};
const schedF=(k,m)=>feeStopped(k,m)?[]:sched(k,m).filter(x=>feeOn(k,x.d));
/* Học phí tháng = số ca 1-1 tính riêng × giá ca + số ngày bán trú × giá ngày bán trú (gồm sẵn 1 ca 1-1 mỗi ngày); raw=true: bỏ qua thời gian tính phí riêng (tính trọn tháng) */
function invoice(k,m,raw){if(k.st!=='dang'||(raw?k.sd:feeStartM(k)).slice(0,7)>m)return 0;const xs=raw?sched(k,m):schedF(k,m);
 return xs.filter(x=>x.kind==='11'&&!x.inc).reduce((a,x)=>a+feeSlot(k,x.sid),0)+xs.filter(x=>x.kind==='bt'&&!x.xtra).length*kidBt(k)}
/* Ca 1-1 tính riêng gom theo loại (l.lt): mỗi loại một nhóm (tên loại, các thứ học, số buổi, đơn giá, thành tiền). Ca chưa gắn loại gom riêng và tính giá chung (fee11). */
const dowTxt=set=>{const a=[...set].sort((x,y)=>(x||7)-(y||7)),t=a.filter(w=>w).map(w=>w+1);return(t.length?'Thứ '+t.join(', '):'')+(a.includes(0)?(t.length?', ':'')+'Chủ nhật':'')};
function s11Groups(k,xs){const g={};
 xs.filter(x=>x.kind==='11'&&!x.inc).forEach(x=>{const l=DB.lich.find(y=>y.id===x.sid),lt=l&&l.lt&&LTM[l.lt]?l.lt:'',u=feeSlot(k,x.sid),key=lt+'|'+u;
  const o=g[key]||(g[key]={lt,name:lt?LTM[lt].n:'Chưa chọn loại (tính giá chung)',unit:u,n:0,amt:0,dates:[],dows:new Set()});
  o.n++;o.amt+=u;o.dates.push(x.d);o.dows.add(dow(x.d))});
 return Object.values(g).sort((a,b)=>(a.lt?0:1)-(b.lt?0:1)||a.name.localeCompare(b.name,'vi')).map(o=>(o.dates.sort(),o.days=dowTxt(o.dows),o))}
/* số ca 1-1 hiện hành của bé chưa gắn loại (học phí các ca này tính theo giá chung, có thể sai nếu thực tế là loại khác) */
const s11NoLt=k=>DB.lich.filter(l=>l.type==='11'&&l.hs===k.id&&lCur(l)&&!(l.lt&&LTM[l.lt])).length;
const makeupFor=(h,d,s)=>DB.mk.find(r=>r.hs===h&&r.from.d===d&&r.from.sid===s&&(r.s==='xn'||r.s==='xong'));
const CL={cm:'x',p:'P',kp:'K',tt:'N',bv:'V'};
/* Nhập viện có giấy, ngày bán trú: phí bán trú (không gồm ca 1-1) hoàn bvRefund% (mặc định 50%), riêng phí ca 1-1 trong ngày hoàn bvRefund11% (mặc định 100%) */
const bv11=R=>{const v=R&&R.bvRefund11;return v==null||v===''||isNaN(+v)?100:Math.max(0,Math.min(100,+v))};
function feeOf(k,kind,d,sid,code,m){
 const R=DB.cfg.rule,f=feeSlot(k,sid),dAll=kidBt(k),dCN=Math.min(DB.cfg.pbtDay11||0,dAll);
 let rf=0,ls=0,note='';
 if(kind==='11'){const mk=makeupFor(k.id,d,sid);
  if(code==='p'){if(mk)note='Đã thỏa thuận học bù nên không tính phí nghỉ';else{rf=f*(100-R.pLoss)/100;ls=f*R.pLoss/100;note='Có phép: mất '+R.pLoss+'% phí buổi, hoàn '+(100-R.pLoss)+'% trừ vào học phí tháng sau'}}
  else if(code==='kp'){if(mk)note='Đã thỏa thuận học bù nên không tính phí nghỉ';else{ls=f;note='Không phép: mất 100% phí buổi'}}
  else if(code==='tt'){if(mk)note='Trung tâm hoặc giáo viên nghỉ, hai bên đã thỏa thuận học bù';else{rf=f*R.ttRefund/100;note='Trung tâm hoặc giáo viên nghỉ, không học bù: hoàn '+R.ttRefund+'% phí buổi'}}}
 else{
  if(code==='p'){rf=dCN;ls=dAll-dCN;note='Báo trước 1 ngày hoặc trước 7g sáng: hoàn phí can thiệp cá nhân (ca 1-1 trong ngày), không hoàn chi phí khác'}
  else if(code==='kp'){ls=dAll;note='Báo muộn hoặc không báo: không hoàn phí'}
  else if(code==='bv'){const rB=Math.max(dAll-dCN,0),r11=bv11(R),a=rB*R.bvRefund/100,b=dCN*r11/100;rf=a+b;ls=dAll-rf;
   note='Nhập viện có giấy: hoàn '+R.bvRefund+'% phí bán trú ('+fmt(a)+') và '+r11+'% phí ca 1-1 trong ngày ('+fmt(b)+')'}
  else if(code==='tt'){note='Trung tâm cho nghỉ (thiên tai, dịch bệnh...): xếp học bù, không tính phí nghỉ'}}
 return{rf:Math.round(rf),ls:Math.round(ls),note}}
function settle(k,m){
 const r={k:k.id,m,rows:[],cells:{},c11:{},days:{},hol:0,plan:0,planInc:0,planBt:0,cm:0,p:0,kp:0,tt:0,bv:0,bu:0,buX:0,none:0,lost:0,refund:0,stop:k.st==='nghi'};
 const put=(d,c)=>{const a=r.cells[d]=r.cells[d]||[];if(!a.includes(c))a.push(c)};
 for(const x of schedF(k,m)){
  r.days[x.d]=1;const code=DB.att[x.d+'|'+x.sid+'|'+k.id]||'';
  if(x.xtra){if(code){put(x.d,CL[code]);r[code]++}else if(x.d<WD){r.none++;put(x.d,'?')}continue}   /* học đột xuất: học phí cộng vào tháng sau, không hoàn phí nghỉ ở đây */
  if(x.kind==='bu'){   /* học bù: có mặt → B; nghỉ (P, KP, TT/GV nghỉ) vẫn được tổng hợp ở cột riêng (không có phí); chưa ghi ngày đã qua → chưa ghi */
   if(code==='cm'){r.bu++;put(x.d,'B')}
   else if(code){r.buX++;put(x.d,CL[code]);r[code]++}
   else if(x.d<WD){r.none++;put(x.d,'?')}
   continue}
  const endd=x.kind==='11'&&!code&&lEnded(x.sid);   /* ca đã đổi/dừng từ ngày sau: ngày cũ chưa ghi không hiện "?" */
  if(x.kind==='11'){if(x.inc){r.planInc++;const c1=DB.att[x.d+'|'+x.sid+'|'+k.id];if(c1)r.c11[x.d]=CL[c1]||'?';else if(x.d<WD&&!endd)r.c11[x.d]='?';continue}r.plan++}else r.planBt++;   /* ca 1-1 trong gói bán trú tính theo ngày bán trú, không tính riêng */
  if(!code){if(x.d<WD&&!endd){r.none++;put(x.d,'?')}continue}
  put(x.d,CL[code]);r[code]++;
  if(code==='cm')continue;
  const o=feeOf(k,x.kind,x.d,x.sid,code,m);
  r.rows.push({d:x.d,sid:x.sid,kind:x.kind,slot:x.slot,code,note:o.note,rf:o.rf,ls:o.ls});
  r.refund+=o.rf;r.lost+=o.ls}
 const hc=holCredit(k,m);if(hc>0){r.hol=hc;r.refund+=hc;r.rows.push({d:m+'-01',kind:'hol',slot:'',code:'tt',note:'Học phí đã lập trước, sau đó đặt ngày nghỉ lễ hoặc Trung tâm nghỉ: hoàn phần các ngày nghỉ',rf:hc,ls:0,items:holItems(k,m,hc)})}
 if(r.stop){r.hol=0;r.refund=0;r.rows.forEach(x=>{x.rf=0;x.note+=' (bé đã ngưng can thiệp: không hoàn)'})}
 r.refund=Math.round(r.refund);r.lost=Math.round(r.lost);return r}
function postSettle(k,m){const key=k.id+'|'+m,old=DB.set[key];if(old&&old.man)return;   /* số trừ phí dư nhập tay được giữ nguyên */
 const r=settle(k,m);
 if(old)DB.lg=DB.lg.filter(x=>x.id!==old.ref);
 if(r.refund>0){const nm=sm(m,1),e={id:uid(),hs:k.id,date:nm+'-01',kind:'hoan',amt:r.refund,m:nm,note:(r.hol?'Phí dư ':'Hoàn phí nghỉ ')+mLow(m)+(r.hol?' (gồm '+fmt(r.hol)+' học phí đã thu cho ngày nghỉ lễ)':'')+', trừ vào học phí tháng sau',src:key};DB.lg.push(e);DB.set[key]={ref:e.id,amt:e.amt,at:TODAY,hol:r.hol||0}}
 else delete DB.set[key]}
const balance=h=>DB.lg.filter(e=>e.hs===h).reduce((s,e)=>s+LGK[e.kind][2]*e.amt,0);

/* --- Lịch học --- */
function lichAt(w,slot,date){return DB.lich.filter(l=>l.slot===slot&&lKidOn(l,date||TODAY)&&((l.type==='11'&&l.day===w&&(!date||lOn(l,date)))||(l.type==='bu'&&l.date===date)))}
/* các buổi chồng giờ với ca bắt đầu lúc `slot` (dùng để kiểm tra trùng khi giờ bắt đầu chọn tự do) */
function lichNear(w,slot,date,rng){return DB.lich.filter(l=>l.slot&&lKidOn(l,date||(rng&&rng.from)||TODAY)&&slotOver(date?effSlot(l,date):l.slot,slot)&&((l.type==='11'&&l.day===w&&(date?lOn(l,date):(!rng||lOv(l,rng))))||(l.type==='bu'&&l.date===date)))}
/* --- Dạy thay: bản ghi DB.sub (collection sub) = {id,d,sid,hs,gv,og,by,at,n}: ngày d, buổi sid (mã trong DB.lich) do giáo viên gv dạy thay giáo viên gốc og. Buổi 1-1 hằng tuần không đổi, chỉ riêng ngày d đổi người dạy. --- */
const ABS_ATT=['p','kp','tt','bv'];   /* bé vắng: giáo viên của buổi đó rảnh trong khung giờ này */
const subOf=(d,sid)=>(DB.sub||[]).find(s=>s.d===d&&s.sid===sid)||null;
const effGv=(l,d)=>{const s=subOf(d,l.id);return s?s.gv:l.gv};
/* giờ học của buổi sid ngày d: dạy thay có thể đổi giờ riêng ngày đó cho hợp giáo viên dạy thay (sub.slot); ca hằng tuần không đổi. Học phí vẫn tính theo giờ gốc. */
const effSlot=(l,d)=>{const s=subOf(d,l.id);return s&&s.slot?s.slot:l.slot};
const sbSlot=(d,sid,slot)=>{const s=subOf(d,sid);return s&&s.slot?s.slot:slot};
function conflict(x){const w=x.date?dow(x.date):x.day;
 if(x.date&&isClosed(x.date))return 'Trung tâm nghỉ ngày này ('+holOf(x.date).n+')';
 if(DB.groups.some(g=>grHas(g,x.gv)&&grOpen(g,w)))return 'Giáo viên đang phụ trách lớp bán trú vào ngày này';
 const same=lichNear(w,x.slot,x.date,x).filter(l=>l.id!==x.id);
 if(same.some(l=>(x.date?effGv(l,x.date):l.gv)===x.gv))return 'Giáo viên đã có buổi khác ở khung giờ này';
 if(same.some(l=>l.hs===x.hs))return 'Trẻ đã có buổi khác ở khung giờ này';
 if(x.date&&DB.lr.some(l=>l.st===x.gv&&l.s==='duyet'&&l.f<=x.date&&x.date<=l.t))return 'Giáo viên có đơn nghỉ đã duyệt vào ngày này';
 return ''}
/* Ca mới (không có ngày bắt đầu) trùng giờ với ca cũ của cùng bé hoặc cùng giáo viên đã dừng (có l.to): đó không phải trùng thật, nên cho ca mới bắt đầu sau ngày dừng muộn nhất. Trả '' nếu không có ca đã dừng nào chặn. */
function endFrom(x){if(x.from||x.date)return '';let t='';
 DB.lich.forEach(l=>{if(l.type==='11'&&l.id!==x.id&&l.to&&l.day===x.day&&slotOver(l.slot,x.slot)&&(l.hs===x.hs||l.gv===x.gv)&&l.to>t)t=l.to});
 return t?addD(t,1):''}
function freeSlots(gv,hs,from,n){const out=[];let d=from;
 for(let i=0;i<28&&out.length<n;i++,d=addD(d,1)){if(!(isW(d)||(dow(d)===0&&sunTeacher(gv)))||isClosed(d))continue;let c=0;
  for(const s of SLOTS){if(c>=2)break;if(!conflict({date:d,slot:s,gv,hs})){out.push({date:d,slot:s});c++}}}
 return out}
function dayList(date){const w=dow(date),out=[],first={};if(isClosed(date))return out;
 DB.lich.forEach(l=>{if(lWk(l,w,date)&&(!first[l.hs]||l.slot<first[l.hs].slot))first[l.hs]=l});
 DB.lich.forEach(l=>{if(lWk(l,w,date)||(l.type==='bu'&&l.date===date)){const k=kidBy(l.hs);
  if(k&&k.st==='dang')out.push({sid:l.id,kind:l.type,label:(l.type==='bu'?'Học bù · ':'1-1 · ')+slotLb(effSlot(l,date)),gv:effGv(l,date),sub:subOf(date,l.id),slot:effSlot(l,date),kids:[k],inc:l.type==='11'&&first[l.hs]===l&&btHas(k,w)})}});
 DB.groups.forEach(g=>{const base=DB.kids.filter(k=>k.gr===g.id&&k.st==='dang'&&btHasOn(k,date)),xk={};
  DB.kids.forEach(k=>{if(k.gr===g.id&&k.st==='dang'&&!base.includes(k)){const x=bxOn(k,date);if(x){xk[k.id]=x;base.push(k)}}});   /* bé học đột xuất ngày này */
  if(base.length)out.push({sid:g.id,kind:'bt',label:g.n+' · Bán trú',ts:grTs(g),slot:BT.s,kids:base,xk})});
 return out.sort((a,b)=>a.slot<b.slot?-1:a.slot>b.slot?1:0)}

/* --- Chấm công nhân viên và lương --- */
/* Chấm công do Quản lý hoặc Trưởng Trung tâm thực hiện, chỉ cho nhân sự có lương cố định hoặc lương cơ bản (làm giờ cố định). Nhân sự trả lương theo ca 1-1 (s.cc===false) không chấm công: lương tính theo ca đã dạy. s.cc là bản sao không phải số tiền của hình thức trả lương, để Quản lý (không thấy lương) vẫn biết ai cần chấm công; chưa có thì coi là cần chấm công. */
const needCC=s=>!s||s.cc!==false,ccOf=pay=>!!pay&&(pay.mode!=='buoi'||(+pay.rateBt||0)>0);
function tsSt(id,d){const l=DB.lr.find(x=>x.st===id&&x.s==='duyet'&&x.f<=d&&d<=x.t);if(l)return l.type==='kl'?'kl':'leave';
 if(!needCC(stBy(id)))return isW(d)&&isClosed(d)?'hol':'';
 const r=DB.ts[id+'|'+d];
 if(r&&r.l==='full')return r.lk?'kl':'leave';   /* chấm công nghỉ cả ngày (l:'full'; lk:1 là không lương) */
 if(r&&(r.l==='am'||r.l==='pm'))return r.lk?'halfkl':'half';   /* nghỉ nửa ngày sáng (am) hoặc chiều (pm): làm nửa còn lại */
 if(r&&r.i)return r.i>DB.cfg.lateAfter?'late':'ok';
 if(isW(d)&&isClosed(d))return 'hol';
 if(d>TODAY||!isW(d))return '';return d>=WD?'chua':'abs'}
/* Tỉ lệ lương một ca 1-1 theo tình trạng của bé: có mặt và dạy bù trả đủ 100%; bé nghỉ không phép được 50%; các trường hợp còn lại do Trung tâm đặt */
function gvPct(){const R=DB.cfg.rule||{},n=(v,d)=>v==null||v===''||isNaN(+v)?d:Math.max(0,Math.min(100,+v));
 return{cm:100,kp:n(R.gvKp,50),p:n(R.gvP,0),tt:n(R.gvTt,0),bv:n(R.gvBv,0)}}
/* Vi phạm nội quy (collection vio, mức tiền ở money_records vam theo khóa nhânviên|mãvipham): số tiền trừ lương trong tháng m của một nhân sự, chỉ tính vi phạm đã duyệt */
const vioAmt=v=>+((DB.vam||{})[v.st+'|'+v.id])||0;
const vioList=(id,m)=>(DB.vio||[]).filter(v=>v.st===id&&v.s==='duyet'&&(!m||String(v.d).slice(0,7)===m));
const vioSum=(id,m)=>vioList(id,m).reduce((a,v)=>a+vioAmt(v),0);
function payroll(s,m){
 const f=s.pay||{},cfg=DB.cfg,dts=mDates(m).filter(d=>isW(d)&&d<WD),mine=DB.lich.filter(l=>l.gv===s.id||(DB.sub||[]).some(x=>x.sid===l.id&&x.gv===s.id)),pc=gvPct();
 const myGr=DB.groups.filter(g=>grHas(g,s.id)),open6=myGr.some(g=>grOpen(g,6));
 /* Dạy thay: giáo viên Partime (trả theo ca) được tính tiền ca dạy thay như ca của mình; giáo viên Fulltime chỉ được ghi nhận công dạy thay (xem subStat ở p27-ds.js), không cộng tiền vì đã có lương cố định. Giáo viên nghỉ không có ca dạy thay đó (effGv). */
 const subNoPay=l=>l.gv!==s.id&&isFT(s);
 let cong=0,late=0,btd=0,leave=0,abs=0,hol=0;
 const ss={cm:0,kp:0,p:0,tt:0,bv:0,bu:0,none:0},cc=needCC(s);
 for(const d of dts){const t=tsSt(s.id,d),w=dow(d),worked=cc?(t==='ok'||t==='late'||t==='half'||t==='halfkl'):t==='';   /* trả theo ca: không chấm công, ngày làm việc thường (không nghỉ phép, không nghỉ lễ) coi là có mặt để đếm ca chưa điểm danh */
  if(!cc){if(t==='hol')continue}
  else if(worked){cong+=t==='halfkl'?.5:1;if(t==='late')late++;if(t==='half')leave+=.5;if(t==='halfkl')abs+=.5;   /* nửa ngày có phép hưởng đủ công; nửa ngày không lương chỉ tính nửa công */
  if(myGr.length&&(w<=5||(w===6&&open6)))btd++}
  else if(t==='leave'){cong++;leave++}else if(t==='hol'){cong++;hol++;continue}   /* ngày nghỉ lễ hưởng nguyên lương ngày công, không có ca dạy */
  else if(t==='abs'||t==='kl')abs++;
  /* ca 1-1 tính theo điểm danh của bé trong ca đó */
  mine.forEach(l=>{if(effGv(l,d)===s.id&&!subNoPay(l)&&(lWk(l,w,d)||(l.type==='bu'&&l.date===d))){const c=DB.att[d+'|'+l.id+'|'+l.hs];
   if(c&&ss[c]!=null){ss[c]++;if(l.type==='bu'&&c==='cm')ss.bu++}else if(!c&&worked)ss.none++}})}
 /* Chủ nhật: không tính ngày công, không chấm công, không nghỉ phép; chỉ các ca 1-1 và học bù dạy vào Chủ nhật được tính theo ca (lương cố định tháng không tính thêm vì bySess=0). */
 for(const d of mDates(m)){if(dow(d)!==0||d>=WD)continue;
  mine.forEach(l=>{if(effGv(l,d)===s.id&&!subNoPay(l)&&(lWk(l,0,d)||(l.type==='bu'&&l.date===d))){const c=DB.att[d+'|'+l.id+'|'+l.hs];
   if(c&&ss[c]!=null){ss[c]++;if(l.type==='bu'&&c==='cm')ss.bu++}else if(!c)ss.none++}})}
 const teach=ss.cm,units=ss.cm*pc.cm+ss.kp*pc.kp+ss.p*pc.p+ss.tt*pc.tt+ss.bv*pc.bv;
 const byDay=f.mode==='buoi'?0:(f.base||0)*Math.min(cong,cfg.cc)/cfg.cc,bySess=f.mode==='thang'?0:units/100*(f.rate||0),byBt=btd*(f.rateBt||0),allow=f.allow||0,bonus=DB.bon[s.id+'|'+m]||0,pen=late*(f.latePen||0),bh=(f.base||0)*(f.bh||0)/100;
 const vpen=vioSum(s.id,m);   /* trừ lương do vi phạm nội quy: chỉ tính các lần Trưởng Trung tâm đã duyệt */
 const gross=byDay+bySess+byBt+allow+bonus-pen-vpen,tax=Math.max(0,gross-bh-cfg.giamTru)*cfg.thue/100;
 return{cong,late,hol,teach,kp:ss.kp,p:ss.p,tt:ss.tt,bv:ss.bv,bu:ss.bu,none:ss.none,pc,btd,leave,abs,byDay,bySess,byBt,allow,bonus,pen,vpen,bh,gross,tax,net:gross-bh-tax}}
