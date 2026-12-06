/* ===== 7. Điểm danh: theo ngày ===== */
const STB={'11':['cm','p','kp','tt'],bt:['cm','p','kp','bv','tt'],bu:['cm','p','kp'],inc:['cm','p','kp','bv','tt']};
/* Trưởng Trung tâm, Quản lý và Giáo viên sửa được điểm danh mọi ngày đã qua, mọi tháng (giáo viên chỉ với trẻ của mình: canKid, rowHas); ngày chưa đến thì chưa điểm danh được */
/* Khóa chấm công tháng: Trưởng Trung tâm hoặc Văn phòng chốt tháng (DB.alk = [{id:'yyyy-mm',by,at}]); sau đó giáo viên và Quản lý không sửa được điểm danh, ghi chú, người chấm của tháng đó (máy chủ cũng chặn: private.att_ok). Muốn sửa phải "Đề nghị mở khóa" (DB.alr = [{id,m,by,at,n,s:'cho'|'duyet'|'tu',dby,dat}]), Trưởng Trung tâm hoặc Văn phòng mở khóa. */
const alkOf=m=>(DB.alk||[]).find(x=>x.id===m)||null;
const attLocked=d=>!!alkOf(String(d||'').slice(0,7));
const canLockAtt=()=>isTT()||isVP();
const attBlocked=()=>isGV()||isQL();
const attOk=d=>!(attBlocked()&&attLocked(d));
const canEditAtt=d=>(isLead()||isGV())&&attOk(d);   /* mọi ngày (cả ngày đã qua, hôm nay và ngày sắp tới), mọi tháng; giáo viên chỉ với trẻ của mình (canKid, rowHas) */
const attKey=(d,s,h)=>d+'|'+s+'|'+h;
const mkFor=(h,d,sid)=>DB.mk.find(r=>r.hs===h&&r.from.d===d&&r.from.sid===sid);
/* Cột GV phụ trách (Điểm danh): gọn, chỉ tên gọi. Giáo viên 1-1: "Hồng Loan, Kim Anh"; nhóm bán trú: "Ni + Linh + Sun" */
const gvOne=ids=>ids.filter(id=>stBy(id)).map(id=>given(sn(id))).join(', ');
const gvBt=ids=>ids.filter(id=>stBy(id)).map(id=>{const w=sn(id).trim().split(/\s+/);return w[w.length-1]}).join(' + ');
const ddGvTxt=k=>[gvOne(kTs(k)),k.bt?gvBt(grTs(grBy(k.gr))):''].filter(Boolean).join(' | ')||'Chưa phân';   /* dạng chữ cho Excel: "Hồng Loan, Kim Anh | Ni + Linh + Sun" */
const ddGv=k=>{const a=gvOne(kTs(k)),b=k.bt?gvBt(grTs(grBy(k.gr))):'';return(a?'<div>'+esc(a)+'</div>':'')+(b?'<div class="sm mu">'+esc(b)+'</div>':'')||'<span class="mu">Chưa phân</span>'};
VIEWS.dd=()=>{const t=S.dd=Object.assign({tab:seesAll()?'sheet':'roll',date:WD,m:WD.slice(0,7),q:'',pr:'',fl:'',gv:'',kid:'',un:false},S.dd);
 if(t.tab==='rule'&&!canMoney())t.tab='sheet';
 return head(isVP()?'Ngày học và phép':'Điểm danh',canMoney()?'Điểm danh từng ngày và bảng chấm công học sinh để tính học phí, hoàn phí':'Điểm danh từng ngày và bảng chấm công học sinh: số ngày học, nghỉ có phép và không phép')+tabsH([['roll','Điểm danh theo ngày'],['sheet',isGV()?'Bảng chấm công của lớp':'Bảng chấm công học sinh']].concat(canMoney()?[['rule','Quy định học phí và hoàn phí']]:[]),t.tab,'ddtab')+(t.tab==='roll'?ddRoll():t.tab==='sheet'?ddSheet():ddRule())};
ACT.ddtab=v=>{S.dd.tab=v};
ACT.ddkid=v=>{go('dd',{dd:Object.assign(S.dd||{},{tab:'sheet',kid:v,fl:'',pr:'',q:''})})};
CHG.dddate=v=>{if(v)S.dd.date=v};
ACT.ddday=v=>{let d=addD(S.dd.date,+v);if(!isSch(d))d=addD(d,+v);S.dd.date=d};   /* bỏ qua Chủ nhật không có ca nào */
/* Chủ nhật không phải ngày công và mặc định không có ca, nên nút này nhảy tới Chủ nhật gần nhất (từ ngày đang xem, tìm tới trước rồi lùi lại) mà giáo viên có ca 1-1 hoặc học bù, để điểm danh ca Chủ nhật */
ACT.ddsun=()=>{const mineSun=d=>sunHas(d)&&!isClosed(d)&&(seesAll()?dayList(d).length>0:dayList(d).some(s=>rowHas(s,U.id)));
 let d=S.dd.date;while(dow(d)!==0)d=addD(d,1);
 for(let i=0;i<12;i++,d=addD(d,7))if(mineSun(d)){S.dd.date=d;return}
 d=S.dd.date;while(dow(d)!==0)d=addD(d,-1);
 for(let i=0;i<12;i++,d=addD(d,-7))if(mineSun(d)){S.dd.date=d;return}
 toast('Chưa có ca 1-1 hoặc học bù nào vào Chủ nhật. Hãy xếp ca Chủ nhật ở mục Lịch học hoặc hồ sơ bé.');return false};
CHG.ddgv=v=>{S.dd.gv=v};
CHG.ddun=(v,t)=>{S.dd.un=t.checked};
/* Ghi chú điểm danh từng buổi (DB.atn[ngày|buổi|bé], tối đa 120 ký tự): giáo viên ghi được cả khi chấm có mặt, ví dụ "Nghỉ nhưng học bù"; phụ huynh cũng thấy (cổng phụ huynh, phiếu thu), nên đừng ghi thông tin sức khỏe chi tiết */
const AN_MAX=120,AN_QUICK='Nghỉ nhưng học bù';
const anOf=(d,sid,h)=>((DB.atn||{})[attKey(d,sid,h)])||'';
function anSet(key,text){const t=String(text||'').replace(/\s+/g,' ').trim().slice(0,AN_MAX),m=DB.atn||(DB.atn={});if(t)m[key]=t;else delete m[key]}
/* chỉ mục ghi chú theo ngày và bé: { 'ngày|bé': [ghi chú, ...] } (dùng cho bảng tháng, tránh quét lại cho từng ô) */
function anIndex(){const o={},m=DB.atn||{};for(const key in m){const p=key.split('|');if(p.length<3)continue;(o[p[0]+'|'+p[2]]=o[p[0]+'|'+p[2]]||[]).push(m[key])}return o}
const anBox=(d,s,k,can)=>{const key=attKey(d,s.sid,k.id),v=anOf(d,s.sid,k.id);
 if(!can)return v?`<div class="sm anr"><b>Ghi chú:</b> ${esc(v)}</div>`:'';
 return`<div class="anb"><input type="text" class="an" maxlength="${AN_MAX}" value="${esc(v)}" placeholder="Ghi chú (phụ huynh cũng thấy)" data-c="atn" data-v="${esc(key)}" aria-label="Ghi chú điểm danh của ${esc(k.n)}"><button type="button" class="btn s ${v===AN_QUICK?'p':''}" data-a="atnq" data-v="${esc(key)}|${AN_QUICK}" title="Ghi nhanh: nghỉ nhưng đã học bù" ${v===AN_QUICK?'aria-pressed="true"':''}>${AN_QUICK}</button></div>`};
CHG.atn=(v,t)=>{const key=String(t.dataset.v||''),[d,sid,h]=key.split('|');if(!h||!canKidOn(h,d,sid)||!canEditAtt(d)){toast('Bạn chưa thể ghi chú điểm danh này');return}anSet(key,v);save();return false};   /* lưu ngay (đồng bộ máy chủ) nhưng không vẽ lại: tránh mất nút vừa bấm khi ô nhập mất tiêu điểm */
ACT.atnq=v=>{const i=v.lastIndexOf('|'),key=v.slice(0,i),txt=v.slice(i+1),[d,sid,h]=key.split('|');if(!h||!canKidOn(h,d,sid)||!canEditAtt(d)){toast('Bạn chưa thể ghi chú điểm danh này');return false}
 const cur=(DB.atn||{})[key]||'';anSet(key,cur===txt?'':txt)};
/* Người chấm điểm danh (collection atb: khóa như DB.att, giá trị mã nhân sự). Ca 1-1 và học bù nhiều giáo viên dạy chung: đã có giáo viên chấm thì giáo viên khác không chấm đè (chỉ chấm ca ngày khác, giờ khác của mình); Trưởng Trung tâm, Quản lý sửa được; dấu chấm của Trưởng Trung tâm hay Văn phòng không khóa. Dữ liệu cũ chưa có người chấm thì không khóa. */
const attBy=(d,sid,h)=>(DB.atb||{})[attKey(d,sid,h)]||'';
const attLock=(d,sid,h)=>{if(!U||isLead()||!DB.lich.some(l=>l.id===sid))return'';const by=attBy(d,sid,h),st=by&&stBy(by);return DB.att[attKey(d,sid,h)]&&st&&isTeacher(st)&&by!==U.id?by:''};
const stb=(d,s,k,can)=>{const cur=DB.att[attKey(d,s.sid,k.id)]||'',lk=attLock(d,s.sid,k.id),by=cur?attBy(d,s.sid,k.id):'',ok=can&&!lk;
 return`<div class="stb" role="group" aria-label="Trạng thái của ${esc(k.n)}">${STB[s.inc?'inc':s.kind].map(c=>`<button class="st st-${c} ${cur===c?'on':''}" data-a="att" data-v="${d}|${s.sid}|${k.id}|${c}" aria-pressed="${cur===c}" ${ok?'':'disabled'}${lk?` title="Đã được ${esc(given(sn(lk)))} chấm, không chấm đè được"`:''}>${AC[c]}</button>`).join('')}</div>${by&&stBy(by)?`<div class="sm mu atby">Chấm bởi <b>${esc(given(sn(by)))}</b>${lk?' · khóa, chỉ giáo viên đó hoặc Quản lý sửa':''}</div>`:''}`};
/* bé học đột xuất ngoài lịch bán trú (xem bxCharge ở p04-domain.js): ghi chú học phí và nút hủy */
function bxNote(d,k,x,can){const cur=DB.att[attKey(d,x.gr||k.gr,k.id)]||'',nm=mLow(sm(d.slice(0,7),1));
 const fee=!canMoney()?'<span class="sm mu">Học đột xuất: học phí tính vào tháng sau</span>':BX_FREE.includes(cur)?'<span class="sm mu">Bé nghỉ: không tính học phí ngày học đột xuất</span>':'<span class="sm">Học phí học đột xuất <b>'+fnum(bxAmt(k,x))+' ₫</b>, cộng vào học phí '+nm+'</span>';
 return fee+(can?' <button class="btn s no" data-a="bxdel" data-v="'+esc(x.id)+'">Hủy học đột xuất</button>':'')}
const feeNote=(d,s,k)=>{if(s.xk&&s.xk[k.id])return bxNote(d,k,s.xk[k.id],canEditAtt(d)&&canKid(k.id));const cur=DB.att[attKey(d,s.sid,k.id)];if(!cur||cur==='cm')return'';
 if(s.kind==='bu')return noFee()?'':'<span class="sm mu">Buổi học bù, không tính thêm phí</span>';
 if(s.inc)return canMoney()?'<span class="sm mu">Ca 1-1 nằm trong phí bán trú, tính theo ngày bán trú</span>':'';
 if(!canMoney())return'';
 const o=feeOf(k,s.kind,d,s.sid,cur,d.slice(0,7));
 return`<span class="sm">${esc(o.note)}${o.ls||o.rf?'. Mất <b>'+fnum(o.ls)+' ₫</b>, hoàn <b>'+fnum(o.rf)+' ₫</b>':''}</span>`};
const mkBtn=(d,s,k)=>{const cur=DB.att[attKey(d,s.sid,k.id)];if(s.kind!=='11'||s.inc||!['p','kp','tt'].includes(cur)||!canEditAtt(d))return'';
 const r=mkFor(k.id,d,s.sid),fill=!DB.lich.some(l=>l.type==='bu'&&l.date===d&&l.slot===(DB.lich.find(x=>x.id===s.sid)||{}).slot&&l.gv===(DB.lich.find(x=>x.id===s.sid)||{}).gv)?`<button class="btn s" data-a="mkfill" data-v="${d}|${s.sid}|${k.id}" title="Xếp bé khác học bù vào đúng ngày và khung giờ bé này vắng">Xếp bé khác vào giờ này</button>`:'<span class="sm mu">Đã có bé học bù vào giờ này</span>';
 return(r?`<button class="btn s" data-a="nav" data-v="hb">Học bù: ${esc(MKS[r.s]?MKS[r.s][0]:'')}</button>`:`<button class="btn s" data-a="mkfrom" data-v="${d}|${s.sid}|${k.id}">Tạo yêu cầu học bù</button>`)+' '+fill};
ACT.att=v=>{const [d,sid,h,c]=v.split('|');if(!canKidOn(h,d,sid)||!canEditAtt(d)){toast(attLocked(d)&&attBlocked()?'Chấm công '+mLow(d.slice(0,7))+' đã khóa, hãy gửi đề nghị mở khóa':'Bạn chưa thể sửa điểm danh này');return false}
 const lk=attLock(d,sid,h);if(lk){toast('Ca này đã được '+given(sn(lk))+' chấm công, bạn không chấm đè được. Bạn chỉ chấm các ca ngày khác hoặc giờ khác của mình.');return false}
 const key=attKey(d,sid,h),old=DB.att[key];DB.atb=DB.atb||{};if(old===c){delete DB.att[key];delete DB.atb[key]}else{DB.att[key]=c;DB.atb[key]=U.id;if(c==='cm'&&mkPrune())toast('Đã xóa đề xuất học bù không còn cần (bé đã đi học)')}};   /* Học bán trú và học 1-1 (ca 1-1 trong gói) điểm danh riêng: ghi bán trú không tự đổi ca 1-1 */
ACT.attall=v=>{const [d,sid]=v.split('|'),s=dayList(d).find(x=>x.sid===sid);if(!s||!canEditAtt(d)){toast('Bạn chưa thể sửa điểm danh này');return false}
 let n=0;DB.atb=DB.atb||{};s.kids.forEach(k=>{const key=attKey(d,sid,k.id);if(!DB.att[key]){DB.att[key]='cm';DB.atb[key]=U.id;n++}});if(n)mkPrune();toast(n?'Đã ghi có mặt cho '+n+' trẻ':'Mọi trẻ đã được điểm danh')};
/* Bé bán trú có ca 1-1 trong gói: hai mục điểm danh riêng, "Học bán trú" và "Học 1-1" (bé có thể nghỉ 1-1 nhưng vẫn học bán trú) */
const b2=(d,s,k,can)=>{const li=incSession(k,d),l=li&&DB.lich.find(x=>x.id===li);
 if(!l)return stb(d,s,k,can);
 return`<div class="sm mu" style="margin-bottom:2px">Học bán trú</div>${stb(d,s,k,can)}<div class="sm mu" style="margin:8px 0 2px">Học 1-1 · ${slotLb(effSlot(l,d))}${subOf(d,l.id)?' · '+tg('Dạy thay','y'):''}</div>${stb(d,{sid:li,kind:'11',inc:true},k,can&&canKidOn(k.id,d,li))}`};
function ddRoll(){const t=S.dd,d=t.date,can=canEditAtt(d);
 let ds=dayList(d).filter(s=>seesAll()?(!t.gv||rowHas(s,t.gv)):rowHas(s,U.id));
 const pend=s=>s.kids.some(k=>!DB.att[attKey(d,s.sid,k.id)]);if(t.un)ds=ds.filter(pend);
 const one=ds.filter(s=>s.kind!=='bt'),grp=ds.filter(s=>s.kind==='bt');let tot=0,rec=0,cm=0;
 ds.forEach(s=>s.kids.forEach(k=>{tot++;const c=DB.att[attKey(d,s.sid,k.id)];if(c){rec++;if(c==='cm')cm++}}));
 const ctl=`<div class="card"><div class="f2"><div><label for="dd-d">Ngày</label><input id="dd-d" type="date" data-c="dddate" value="${d}"></div>${seesAll()?`<div><label for="dd-g">Giáo viên</label><select id="dd-g" data-c="ddgv"><option value="">Tất cả</option>${opts(DB.staff.filter(isTeacher).map(s=>[s.id,tName(s)]),t.gv)}</select></div>`:''}<div style="display:flex;align-items:end"><label class="chk" style="margin:0 0 8px"><input type="checkbox" data-c="ddun" ${t.un?'checked':''}> Chỉ hiện lượt chưa điểm danh</label></div></div>
 <div class="acts" style="margin-top:10px"><button class="btn s" data-a="ddday" data-v="-1">Ngày trước</button><button class="btn s" data-a="ddday" data-v="1">Ngày sau</button><button class="btn s" data-a="ddsun" title="Nhảy tới Chủ nhật gần nhất có ca 1-1 hoặc học bù">Chủ nhật có ca</button>${can&&dow(d)!==0&&!isClosed(d)?`<button class="btn s p" data-a="bxopen" title="Bé bán trú xin học thêm một ngày ngoài lịch, ví dụ thứ Bảy">Thêm bé học đột xuất</button>`:''}<b>${DAYN[dow(d)]}, ${vd(d)}</b>${d===WD&&WD!==TODAY?'<span class="mu sm">(ngày làm việc gần nhất)</span>':''}</div>
 ${!can?`<p class="note sm" style="margin-top:10px">${isVP()?'Văn phòng chỉ xem điểm danh. Việc ghi và sửa do giáo viên, Quản lý hoặc Trưởng Trung tâm thực hiện.':(attLocked(d)&&attBlocked()?'Chấm công '+mLow(d.slice(0,7))+' đã được chốt và khóa nên không sửa được. Bấm "Đề nghị mở khóa" ở trên nếu cần sửa.':'Bạn không có quyền sửa điểm danh này.')}</p>`:''}</div>`;
 const kp=`<div class="grid">${kpi('Lượt học',tot,'trong ngày')}${kpi('Đã điểm danh',rec+'/'+tot,tot?Math.round(rec*100/tot)+'%':'',rec<tot?'er':'ok')}${kpi('Có mặt',cm,rec?Math.round(cm*100/rec)+'% số đã ghi':'')}${kpi('Nghỉ',rec-cm,'P, KP, TT/GV nghỉ, nhập viện')}</div>`;
 if(!ds.length)return alkBar(d.slice(0,7))+ctl+`<div class="card"><p class="empty">${dow(d)===0?'Chủ nhật không có buổi 1-1 hay học bù nào (bán trú nghỉ).':isClosed(d)?'Trung tâm nghỉ ngày này: '+esc(holOf(d).n)+'. Ngày nghỉ không tính học phí và không cần điểm danh.':'Không có buổi học nào phù hợp trong ngày này.'}</p></div>`;
 const hint=`<p class="note sm" style="margin-bottom:12px"><b>Bé bán trú có ca 1-1:</b> điểm danh riêng hai mục, Học bán trú và Học 1-1 (bé có thể nghỉ 1-1 nhưng vẫn học bán trú). <b>Ca 1-1 nhiều giáo viên dạy chung:</b> ca đã được giáo viên chấm thì giáo viên khác không chấm đè, kèm tên người chấm. <b>Cách ghi P và KP:</b> Nghỉ P khi phụ huynh báo trong nhóm chung trước 7g sáng cùng ngày với ca sáng, trước 12g với ca chiều và tối (bán trú: báo trước 1 ngày hoặc trước 7g sáng). Báo sau mốc này hoặc không báo thì ghi KP. Bấm lại vào trạng thái đang chọn để xóa.</p>`;
 const t1=one.length?`<div class="card"><h2>Can thiệp 1-1 và học bù</h2>`+tbl(['Ca','Bé','GV phụ trách','Trạng thái','Ghi chú'],one.map(s=>{const k=s.kids[0];return`<tr><td class="nw">${slotLb(s.slot)}${s.kind==='bu'?'<br>'+tg('Học bù','y'):''}${s.inc?'<br>'+tg('1-1 của bán trú','in'):''}</td><td><b>${esc(k.n)}</b></td><td>${esc(given(sn(s.gv)))}${s.sub?'<br>'+tg('Dạy thay','y')+(s.sub.slot?' '+tg('Đổi giờ','wa'):''):''}</td><td>${stb(d,s,k,can)} ${dtBtn(d,s)}</td><td>${feeNote(d,s,k)} ${mkBtn(d,s,k)}${anBox(d,s,k,can&&canKidOn(k.id,d,s.sid))}</td></tr>`}).join(''))+`</div>`:'';
 const t2=grp.map(s=>`<div class="card"><div class="top"><div><h2>${esc(s.label)}</h2><p class="mu sm">Giáo viên ${esc(s.ts.map(sn).join(', ')||'Chưa phân công')} · ${s.kids.length} trẻ${s.xk&&Object.keys(s.xk).length?' (có '+Object.keys(s.xk).length+' bé học đột xuất)':''}</p></div><button class="btn s" data-a="attall" data-v="${d}|${s.sid}" ${can?'':'disabled'}>Ghi mọi trẻ có mặt</button></div>`+tbl(['Bé','GV phụ trách','Trạng thái','Ghi chú'],s.kids.map(k=>`<tr><td><b>${esc(k.n)}</b>${s.xk&&s.xk[k.id]?'<br>'+tg('Học đột xuất','y'):''}</td><td class="sm">${esc(gvBt(s.ts)||'Chưa phân công')}</td><td>${s.xk&&s.xk[k.id]?stb(d,s,k,can):b2(d,s,k,can)}</td><td>${feeNote(d,s,k)}${anBox(d,s,k,can&&canKidOn(k.id,d,s.sid))}</td></tr>`).join(''))+`</div>`).join('');
 return alkBar(d.slice(0,7))+ctl+kp+hint+t1+t2}
/* Nút DT (dạy thay) ở mỗi buổi 1-1 hoặc học bù: sáng màu khi buổi đó có giáo viên dạy thay; bấm để xem tên giáo viên dạy thay và giờ dạy thay (dữ liệu collection sub, xem subOf/effSlot ở p04-domain.js) */
const dtBtn=(d,s)=>{if(!s||s.kind==='bt'||!DB.lich.some(l=>l.id===s.sid))return'';const sb=subOf(d,s.sid);
 return`<button type="button" class="btn s dt ${sb?'y':''}" data-a="dtopen" data-v="${d}|${s.sid}" title="${sb?'Có giáo viên dạy thay: bấm để xem tên và giờ dạy':'Không có dạy thay: bấm để xem'}" aria-label="Dạy thay ${vd(d)}">DT</button>`};
ACT.dtopen=v=>{const [d,sid]=v.split('|');S.modal={t:'dt',d,sid}};
MODALS.dt=()=>{const m=S.modal,l=DB.lich.find(x=>x.id===m.sid),k=l&&kidBy(l.hs);if(!l||!k){S.modal=null;return''}
 const sb=subOf(m.d,l.id),eff=effSlot(l,m.d),base=l.slot;
 const row=(a,b)=>`<div style="display:flex;gap:10px;padding:7px 0;border-bottom:1px solid var(--bd)"><div class="mu" style="width:150px;flex:none">${a}</div><div><b>${b}</b></div></div>`;
 return mdl('Dạy thay · '+k.n+' · '+DAYN[dow(m.d)]+' '+vd(m.d),sb?`<p style="margin-bottom:8px">${tg('Có giáo viên dạy thay','y')}</p>${row('Giáo viên dạy thay',esc(sn(sb.gv)))}${row('Giờ dạy thay',esc(slotLb(eff)))}${sb.slot&&sb.slot!==base?row('Giờ học thường lệ',esc(slotLb(base))):''}${row('Thay cho giáo viên',esc(sn(sb.og||l.gv)))}`
  :`<p style="margin-bottom:8px">${tg('Không có dạy thay','gy')}</p><p class="mu sm" style="margin-bottom:8px">Buổi này do giáo viên thường lệ dạy.</p>${row('Giáo viên',esc(sn(l.gv)))}${row('Giờ học',esc(slotLb(base)))}${typeof canSub==='function'&&canSub()?'<div class="acts" style="margin-top:12px;justify-content:flex-end"><button class="btn p" data-a="nav" data-v="ds">Phân giáo viên dạy thay</button></div>':''}`)};
/* --- sửa nhanh một ô trong bảng chấm công --- */
ACT.scopen=v=>{const [h,d]=v.split('|');if(!canKidOn(h,d)){toast('Bạn chỉ xem được ngày mình được phân dạy thay');return false}S.modal={t:'sc',id:h,d}};
MODALS.sc=()=>{const m=S.modal,k=kidBy(m.id),xs=sched(k,m.d.slice(0,7)).filter(x=>x.d===m.d),can=canEditAtt(m.d);
 return mdl(k.n+' · '+DAYN[dow(m.d)]+' '+vd(m.d),(can?'':'<p class="note sm" style="margin-bottom:10px">Bạn chưa sửa được ngày này.</p>')+(xs.map(x=>{const s={sid:x.sid,kind:x.kind,inc:x.inc,xk:x.xtra?{[k.id]:bxOn(k,m.d)}:null};return`<div class="card"><b>${x.kind==='bt'?(x.xtra?'Học đột xuất · ':'Bán trú · ')+esc((grBy(x.sid)||{}).n||''):x.kind==='bu'?'Học bù · '+slotLb(x.slot):(x.inc?'Ca 1-1 của bán trú · ':'Can thiệp 1-1 · ')+slotLb(x.slot)}</b><div style="margin:8px 0">${stb(m.d,s,k,can)} ${dtBtn(m.d,s)}</div>${feeNote(m.d,s,k)} ${mkBtn(m.d,s,k)}${anBox(m.d,s,k,can&&canKidOn(k.id,m.d,s.sid))}</div>`}).join('')||'<p class="empty">Bé không có lịch học ngày này.</p>'))};

/* --- thêm bé bán trú học đột xuất vào ngày đang xem (ví dụ thứ Bảy) --- */
ACT.bxopen=()=>{const d=S.dd.date;if(!canEditAtt(d)||dow(d)===0||isClosed(d)){toast('Không thêm được học đột xuất vào ngày này');return false}S.modal={t:'bxa',d}};
const bxPool=d=>myKids().filter(k=>k.st==='dang'&&k.gr&&!btHasOn(k,d)&&!bxOn(k,d)).sort((a,b)=>a.n<b.n?-1:1);
MODALS.bxa=()=>{const d=S.modal.d,ks=bxPool(d),nm=mLow(sm(d.slice(0,7),1));
 return mdl('Thêm bé học đột xuất · '+DAYN[dow(d)]+' '+vd(d),ks.length?`<form id="bxf" class="f"><p class="mu sm" style="margin-bottom:8px">Dành cho bé bán trú xin học thêm một ngày ngoài lịch của bé. Sau khi thêm, bé xuất hiện ở bảng điểm danh ngày này để ghi có mặt hoặc nghỉ. ${canMoney()?'Học phí ngày học đột xuất được cộng vào học phí '+nm+' (bé nghỉ có phép, Trung tâm nghỉ hoặc nhập viện thì không tính).':'Học phí ngày học đột xuất do Văn phòng tính vào tháng sau.'}</p>
 <div><label for="bx-k">Bé</label><select id="bx-k" name="k">${ks.map(k=>`<option value="${esc(k.id)}">${esc(k.n)} · ${esc(kcode(k))}</option>`).join('')}</select></div>
 ${canMoney()?`<div><label for="bx-a">Học phí ngày này (₫), để trống = giá bán trú một ngày của bé</label><input id="bx-a" name="a" type="number" min="0" step="1000" inputmode="numeric" placeholder="${fnum(kidBt(kidBy(ks[0].id)))}"></div>`:''}
 <div><label for="bx-n">Ghi chú (tùy chọn)</label><input id="bx-n" name="n" maxlength="120" placeholder="Ví dụ: phụ huynh xin học thêm thứ Bảy"></div>
 <div class="acts" style="justify-content:flex-end"><button class="btn" type="button" data-a="mx">Hủy</button><button class="btn p" type="submit">Thêm vào điểm danh</button></div></form>`:'<p class="empty">Không còn bé bán trú nào để thêm vào ngày này (bé đã có lịch học ngày này hoặc không thuộc nhóm của bạn).</p>')};
FORM.bxf=f=>{const d=S.modal&&S.modal.d,e=f.elements,k=kidBy(e.k.value);
 if(!d||!k||!canEditAtt(d)||!canKid(k.id)||dow(d)===0||isClosed(d)||!k.gr||k.st!=='dang'||btHasOn(k,d)||bxOn(k,d)){toast('Không thêm được bé này vào ngày học đột xuất');return false}
 const raw=e.a&&String(e.a.value).trim()!==''?+e.a.value:null;if(raw!==null&&!(isFinite(raw)&&raw>=0)){toast('Học phí không hợp lệ');return false}
 const r={id:'bx'+uid(),hs:k.id,d,gr:k.gr,n:e.n.value.trim().slice(0,120),by:U.id,at:TODAY};if(raw!==null)r.a=Math.round(raw);
 (DB.bx=DB.bx||[]).push(r);S.modal=null;toast('Đã thêm '+given(k.n)+' học đột xuất '+vd(d)+(canMoney()?'. Học phí '+fmt(bxAmt(k,r))+' cộng vào học phí '+mLow(sm(d.slice(0,7),1)):''))};
ACT.bxdel=v=>{const x=(DB.bx||[]).find(y=>y.id===v),k=x&&kidBy(x.hs);if(!x||!k||!canKid(k.id)||!canEditAtt(x.d))return false;
 ask('Hủy ngày học đột xuất '+vd(x.d)+' của '+k.n+'? Điểm danh ngày này của bé cũng được xóa và không tính học phí.',()=>{DB.bx=DB.bx.filter(y=>y.id!==v);delete DB.att[attKey(x.d,x.gr||k.gr,k.id)];toast('Đã hủy ngày học đột xuất')},'Hủy học đột xuất')};

/* --- Khóa chấm công tháng: thanh trạng thái, khóa, mở khóa, đề nghị mở khóa --- */
function alNote(to,t,b){to=[...new Set(to.filter(Boolean))];if(!to.length)return;DB.nt.push({id:'n'+uid(),aud:'nb',tg:'all',to,t,b,by:U.id,at:TODAY,pin:false})}
const alApprovers=()=>DB.staff.filter(x=>(x.role==='tt'||x.role==='vp')&&x.st!=='nghi').map(x=>x.id);
function alkBar(m){const lk=alkOf(m),reqs=(DB.alr||[]).filter(x=>x.m===m&&x.s==='cho'),mine=reqs.find(x=>x.by===U.id);let h;
 if(lk){h=tg('Đã khóa chấm công','er')+` <span class="sm mu">chốt ngày ${vd(lk.at)} bởi ${esc(sn(lk.by))}</span>`;
  if(canLockAtt())h+=` <button class="btn s" data-a="alkoff" data-v="${m}">Mở khóa ${mLow(m)}</button>`;
  else if(attBlocked())h+=mine?' '+tg('Đã gửi đề nghị mở khóa','wa'):` <button class="btn s" data-a="alkreq" data-v="${m}">Đề nghị mở khóa</button>`;
  else h+=' <span class="sm mu">Giáo viên và Quản lý không sửa được tháng này.</span>'}
 else{h=tg('Đang mở','ok');if(canLockAtt())h+=` <button class="btn s" data-a="alkon" data-v="${m}">Chốt và khóa chấm công ${mLow(m)}</button>`}
 const list=canLockAtt()&&reqs.length?`<div style="margin-top:8px">${reqs.map(x=>`<div class="sm" style="padding:6px 0;border-top:1px solid var(--bd)"><b>${esc(sn(x.by))}</b> đề nghị mở khóa ngày ${vd(x.at)}${x.n?': '+esc(x.n):''} <button class="btn s" data-a="alkgrant" data-v="${esc(x.id)}">Mở khóa</button> <button class="btn s" data-a="alkdeny" data-v="${esc(x.id)}">Từ chối</button></div>`).join('')}</div>`:'';
 return`<div class="card alk"><div class="acts" style="gap:8px;flex-wrap:wrap"><b>Chốt chấm công ${mLow(m)}</b> ${h}</div>${list}</div>`}
ACT.alkon=m=>{if(!canLockAtt()||alkOf(m))return false;ask('Chốt và khóa chấm công '+mLow(m)+'? Sau khi khóa, giáo viên và Quản lý không sửa được điểm danh của tháng này nữa (Trưởng Trung tâm vẫn sửa được). Muốn sửa họ phải gửi đề nghị mở khóa.',()=>{(DB.alk=DB.alk||[]).push({id:m,by:U.id,at:TODAY});toast('Đã khóa chấm công '+mLow(m))},'Khóa tháng')};
function alkOpen(m,st,note){DB.alk=(DB.alk||[]).filter(x=>x.id!==m);(DB.alr||[]).filter(x=>x.m===m&&x.s==='cho').forEach(x=>{x.s='duyet';x.dby=U.id;x.dat=TODAY;alNote([x.by],'Đã mở khóa chấm công '+mLow(m),'Chấm công '+mLow(m)+' đã được mở khóa, bạn có thể sửa điểm danh. Sau khi sửa xong, nhờ Trưởng Trung tâm hoặc Văn phòng khóa lại.')})}
ACT.alkoff=m=>{if(!canLockAtt()||!alkOf(m))return false;ask('Mở khóa chấm công '+mLow(m)+'? Giáo viên và Quản lý sẽ sửa được điểm danh của tháng này cho đến khi khóa lại.',()=>{alkOpen(m);toast('Đã mở khóa '+mLow(m))},'Mở khóa')};
ACT.alkgrant=id=>{const r=(DB.alr||[]).find(x=>x.id===id);if(!canLockAtt()||!r||r.s!=='cho')return false;alkOpen(r.m);toast('Đã mở khóa '+mLow(r.m))};
ACT.alkdeny=id=>{const r=(DB.alr||[]).find(x=>x.id===id);if(!canLockAtt()||!r||r.s!=='cho')return false;r.s='tu';r.dby=U.id;r.dat=TODAY;alNote([r.by],'Từ chối mở khóa chấm công '+mLow(r.m),'Đề nghị mở khóa chấm công '+mLow(r.m)+' của bạn chưa được chấp nhận.');toast('Đã từ chối đề nghị')};
ACT.alkreq=m=>{if(!attBlocked()||!alkOf(m))return false;S.modal={t:'alr',m}};
MODALS.alr=()=>{const m=S.modal.m;return mdl('Đề nghị mở khóa chấm công '+mLow(m),`<form id="alrf" class="f"><p class="mu sm" style="margin-bottom:8px">Chấm công ${mLow(m)} đã được Trưởng Trung tâm hoặc Văn phòng chốt. Đề nghị sẽ gửi đến họ; chỉ khi họ mở khóa bạn mới sửa được.</p><div><label for="alr-n">Lý do cần sửa</label><textarea id="alr-n" name="n" maxlength="200" rows="3" required placeholder="Ví dụ: Ghi nhầm trạng thái ngày 12 của bé A"></textarea></div><div class="acts" style="justify-content:flex-end"><button class="btn" type="button" data-a="mx">Hủy</button><button class="btn p" type="submit">Gửi đề nghị</button></div></form>`)};
FORM.alrf=f=>{const m=S.modal&&S.modal.m,n=f.elements.n.value.trim().slice(0,200);if(!m||!attBlocked()||!alkOf(m))return false;if(!n){toast('Nhập lý do cần sửa');return false}
 if((DB.alr||[]).some(x=>x.m===m&&x.s==='cho'&&x.by===U.id)){toast('Bạn đã gửi đề nghị cho tháng này');return false}
 (DB.alr=DB.alr||[]).push({id:'al'+uid(),m,by:U.id,at:TODAY,n,s:'cho'});alNote(alApprovers(),'Đề nghị mở khóa chấm công '+mLow(m),sn(U.id)+' đề nghị mở khóa chấm công '+mLow(m)+'. Lý do: '+n+'\nMở mục Điểm danh → Bảng chấm công học sinh để mở khóa hoặc từ chối.');S.modal=null;toast('Đã gửi đề nghị mở khóa')};
