/* ===== 8. Học bù ===== */
const MKS={dk:['Chờ đề xuất giờ','wa'],tt:['Chờ phụ huynh chọn','in'],xn:['Đã xác nhận lịch','ok'],xong:['Đã học bù','ok'],huy:['Không học bù','gy']};
const MKW=['dk','tt','xn','xong'];
const who={ph:'Phụ huynh',gv:'Giáo viên',tt:'Trung tâm'};
function syncMk(){DB.mk.forEach(r=>{if(r.s==='xn'){const l=DB.lich.find(x=>x.mk===r.id);if(l&&DB.att[l.date+'|'+l.id+'|'+r.hs]==='cm')r.s='xong'}})}
const mkSteps=r=>`<div class="steps">${[['dk','1. Đăng ký'],['tt','2. Đề xuất giờ'],['xn','3. Xác nhận'],['xong','Đã học']].map(([k,l],i)=>{const cur=MKW.indexOf(r.s);return`<span class="stp ${r.s==='huy'?'':i<cur?'ok':i===cur?'on':''}">${l}</span>`}).join('')}</div>`;
const mkOrigin=r=>{const l=DB.lich.find(x=>x.id===r.from.sid),c=DB.att[r.from.d+'|'+r.from.sid+'|'+r.hs];return DAYS[dow(r.from.d)]+' '+vdm(r.from.d)+' · '+slotLb(r.from.slot)+(c?' · '+AC[c]:'')};
VIEWS.hb=()=>{syncMk();const h=S.hb=Object.assign({f:''},S.hb),all=DB.mk.filter(r=>canKid(r.hs)).sort((a,b)=>a.from.d<b.from.d?1:-1),dueIds=new Set(mkDue().map(x=>x.id)),list=all.filter(r=>!h.f||(h.f==='qua'?dueIds.has(r.id):r.s===h.f)),p=pg('hb',list,12);
 const cnt=k=>all.filter(r=>r.s===k).length;
 return head('Học bù',isPH()?'Đăng ký và chọn giờ học bù cho bé':'Quy trình học bù 3 bước: đăng ký, đề xuất giờ, xác nhận','<button class="btn p" data-a="mknew">Đăng ký học bù</button>')
 +`<div class="grid">${kpi('Chờ đề xuất giờ',cnt('dk'),'cần giáo viên hoặc Trung tâm xếp',cnt('dk')&&!isPH()?'er':'')}${kpi('Chờ phụ huynh chọn',cnt('tt'),'đã có giờ đề xuất')}${kpi('Đã xác nhận',cnt('xn'),'sắp học bù')}${kpi('Đã học bù',cnt('xong'),'hoàn tất','ok')}${canMoney()?kpi('Quá hạn, chờ xử lý',dueIds.size,'quyết định gia hạn hoặc hoàn phí',dueIds.size?'er':''):''}</div>`+mkDueCard()
 +`<div class="card"><div class="f2" style="margin-bottom:12px"><div><label for="hbf">Trạng thái</label><select id="hbf" data-c="hbf"><option value="">Tất cả</option>${opts(Object.entries(MKS).map(([k,v])=>[k,v[0]]),h.f)}${canMoney()?'<option value="qua"'+(h.f==='qua'?' selected':'')+'>Quá hạn, chờ xử lý</option>':''}</select></div></div>`
 +tbl(['Bé','Buổi nghỉ gốc','Người đăng ký','Lý do','Tiến độ',''],p.rows.map(r=>{const l=DB.lich.find(x=>x.mk===r.id);return`<tr class="k" data-a="mkopen" data-v="${r.id}"><td><b>${esc(kn(r.hs))}</b></td><td class="nw">${mkOrigin(r)}</td><td>${who[r.by]}</td><td>${esc(r.why)}</td><td>${r.s==='huy'?tg(r.res?'Không bù được':MKS.huy[0],'gy'):mkSteps(r)}${l&&(r.s==='xn'||r.s==='xong')?`<div class="sm mu" style="margin-top:4px">Học bù ${vdm(l.date)} · ${slotLb(l.slot)}</div>`:''}${mkRowNote(r)}</td><td class="nw">${dueIds.has(r.id)&&canMoney()?`<button class="btn s p" data-a="mkresopen" data-v="${r.id}">Xử lý</button>`:''}${r.s==='dk'&&!isPH()?`<button class="btn s p" data-a="mkprop" data-v="${r.id}">Đề xuất giờ</button>`:r.s==='tt'?`<button class="btn s" data-a="mkopen" data-v="${r.id}">${isPH()?'Chọn giờ':'Xem'}</button>`:''}</td></tr>`}).join(''),'Chưa có yêu cầu học bù nào.')+p.html
 +`<p class="note sm" style="margin-top:10px">Trung tâm chỉ giải quyết học bù khi hai bên cùng thỏa thuận.${feeTx(' Nếu không học bù, phí nghỉ được tính theo quy định ở mục Điểm danh.')}</p></div>`};
CHG.hbf=v=>{S.hb.f=v;S.pg.hb=1};
function mkCands(h){const out=[];for(const key in DB.att){const [d,sid,hs]=key.split('|');if(hs!==h||(isPH()&&d<addD(TODAY,-45)))continue;   /* nhân viên chọn được cả buổi nghỉ cũ hơn 45 ngày để nhập lại dữ liệu bù cũ */const c=DB.att[key];if(!['p','kp','tt'].includes(c))continue;const l=DB.lich.find(x=>x.id===sid&&x.type==='11');if(!l||mkFor(h,d,sid))continue;
  /* ca 1-1 trong gói bán trú: nếu cả ngày bán trú đã ghi nghỉ thì khoản hoàn xử lý theo ngày bán trú, không xếp học bù thêm */
  const k=kidBy(h),b=k&&k.gr?DB.att[d+'|'+k.gr+'|'+h]:'';if(b&&b!=='cm'&&incSession(k,d)===sid)continue;
  out.push({d,sid,slot:l.slot,c})}return out.sort((a,b)=>a.d<b.d?1:-1)}
const mkMake=(h,d,sid,why)=>{const l=DB.lich.find(x=>x.id===sid),mid='mk'+uid();DB.mk.push({id:mid,hs:h,from:{d,sid,kind:'11',slot:l?l.slot:''},by:isPH()?'ph':isLead()?'tt':'gv',why,s:'dk',props:[],pick:null,log:[{at:TODAY,by:isPH()?'ph':'gv',tx:'Đăng ký học bù'}]});return mid};
ACT.mkfrom=v=>{const [d,sid,h]=v.split('|');if(!canKid(h))return false;mkMake(h,d,sid,AC[DB.att[attKey(d,sid,h)]]||'Nghỉ');toast('Đã tạo yêu cầu học bù. Mở mục Học bù để đề xuất giờ.')};
ACT.mknew=()=>{const ks=myKids().filter(k=>k.st==='dang'&&wk11(k.id));S.modal={t:'mkn',k:ks.length?ks[0].id:''}};
CHG.mknk=v=>{S.modal.k=v};
MODALS.mkn=()=>{const m=S.modal,ks=myKids().filter(k=>k.st==='dang'&&wk11(k.id)),cs=m.k?mkCands(m.k):[];
 return mdl('Đăng ký học bù',`<form id="mknf" class="f"><div><label for="mk-k">Bé</label><select id="mk-k" data-c="mknk">${opts(ks.map(k=>[k.id,k.n]),m.k)}</select></div>
 <div><label for="mk-s">Buổi đã nghỉ cần học bù</label><select id="mk-s" name="s">${cs.length?opts(cs.map(c=>[c.d+'|'+c.sid,DAYS[dow(c.d)]+' '+vd(c.d)+' · '+slotLb(c.slot)+' · '+AC[c.c]]),''):'<option value="">Không có buổi nghỉ nào cần học bù</option>'}</select></div>
 <div><label for="mk-w">Ghi chú</label><input id="mk-w" name="w" placeholder="Ví dụ: gia đình đi công tác"></div>
 <p class="note sm">${isPH()?'Chỉ các buổi 1-1 đã được điểm danh nghỉ trong 45 ngày gần đây mới hiện ở đây.':'Hiện mọi buổi 1-1 đã điểm danh nghỉ chưa có yêu cầu học bù (kể cả buổi nghỉ cũ), để nhập lại dữ liệu bù.'}</p>
 <div class="acts" style="justify-content:flex-end"><button class="btn" type="button" data-a="mx">Hủy</button><button class="btn p" type="submit" ${cs.length?'':'disabled'}>Gửi yêu cầu</button></div></form>`)};
FORM.mknf=f=>{const v=f.elements.s.value;if(!v)return false;const [d,sid]=v.split('|');mkMake(S.modal.k,d,sid,f.elements.w.value.trim()||'Xin học bù');S.modal=null;toast('Đã gửi yêu cầu học bù')};
ACT.mkopen=v=>{S.modal={t:'mkd',id:v}};
function mkGV(r){const l=DB.lich.find(x=>x.id===r.from.sid);return(l&&l.gv)||(kidBy(r.hs)||{}).gv||(pool11()[0]||{}).id||''}
MODALS.mkd=()=>{const r=DB.mk.find(x=>x.id===S.modal.id);if(!r||!canKid(r.hs)){S.modal=null;return''}
 const open=r.s==='dk'||r.s==='tt',staff=!isPH();
 const props=r.props.map(p=>`<div class="rw"><span><b>${DAYN[dow(p.d)]} ${vd(p.d)}</b> · ${slotLb(p.slot)} · ${esc(sn(p.gv))}</span>${r.s==='tt'&&(isPH()||isLead())?`<button class="btn s p" data-a="mkpick" data-v="${r.id}|${p.id}">${isPH()?'Chọn giờ này':'Xác nhận thay phụ huynh'}</button>`:r.pick===p.id?tg('Đã chọn','ok'):''}</div>`).join('');
 return mdl('Học bù của bé '+kn(r.hs),`<p class="mu sm" style="margin-bottom:8px">Buổi nghỉ gốc: ${mkOrigin(r)}</p>${r.s==='huy'?tg(r.res?'Không bù được':MKS.huy[0],'gy'):mkSteps(r)}${mkInfo(r)}
 <h3 style="margin-top:14px">Giờ đề xuất</h3>${props||'<p class="empty">Chưa có giờ đề xuất.</p>'}
 ${(r.s==='dk'||r.s==='tt')&&staff?`<div style="margin-top:10px"><button class="btn p" data-a="mkprop" data-v="${r.id}">${r.s==='tt'?'Đề xuất lại hoặc xếp lịch luôn':'Đề xuất hoặc xếp lịch luôn'}</button></div>`:''}
 <h3 style="margin-top:14px">Nhật ký</h3>${r.log.map(x=>`<div class="rw sm"><span>${vd(x.at)} · ${who[x.by]||x.by}</span><span>${esc(x.tx)}</span></div>`).join('')}
 ${mkActs(r,open)}`)};
ACT.mkno=v=>{const r=DB.mk.find(x=>x.id===v);if(!r)return;
 if(r.s==='xn'&&!r.res){   /* buổi bù đã xác nhận lịch: học phí đang được giữ cho buổi bù nên chỉ Trưởng Trung tâm hoặc Văn phòng quyết định, người khác gửi đề nghị */
  if(canMoney()){S.modal={t:'mkres',id:v,fault:r.rq&&r.rq.by==='ph'?'ph':'tt',amt:null,err:'',ext:{d:'',t:'',g:mkGV(r)}};return}
  if(r.rq){toast('Đã gửi đề nghị này rồi, chờ Trưởng Trung tâm hoặc Văn phòng xử lý');return false}
  ask('Gửi đề nghị hủy lịch học bù? Buổi bù đã xác nhận nên Trưởng Trung tâm hoặc Văn phòng sẽ xem xét và xử lý học phí.',()=>{r.rq={by:isPH()?'ph':isLead()?'tt':'gv',at:TODAY};r.log.push({at:TODAY,by:isPH()?'ph':isLead()?'tt':'gv',tx:'Đề nghị hủy lịch học bù, chờ Trưởng Trung tâm hoặc Văn phòng xử lý'});toast('Đã gửi đề nghị, chờ Trưởng Trung tâm hoặc Văn phòng xử lý')},'Gửi đề nghị');return}
 ask('Đóng yêu cầu học bù này?'+feeTx(' Phí nghỉ sẽ được tính theo quy định.'),()=>{DB.lich=DB.lich.filter(x=>x.mk!==v);r.s='huy';r.pick=null;r.log.push({at:TODAY,by:isPH()?'ph':'gv',tx:'Không học bù'});S.modal=null;toast('Đã đóng yêu cầu học bù')},'Đóng yêu cầu')};
ACT.mkpick=v=>{const [id,pid]=v.split('|'),r=DB.mk.find(x=>x.id===id),p=r&&r.props.find(x=>x.id===pid);if(!p)return false;
 const x={id:'lb'+uid(),type:'bu',date:p.d,slot:p.slot,gv:p.gv,hs:r.hs,mk:r.id},c=conflict(x);
 if(c){toast('Giờ này không còn trống: '+c);r.props=r.props.filter(y=>y.id!==pid);return}
 DB.lich=DB.lich.filter(l=>l.mk!==r.id);DB.lich.push(x);r.pick=pid;r.s='xn';r.log.push({at:TODAY,by:isPH()?'ph':'tt',tx:isPH()?'Phụ huynh đồng ý lịch bù':'Trung tâm xác nhận thay phụ huynh'});toast('Đã xác nhận lịch học bù')};
/* --- đề xuất giờ --- */
ACT.mkprop=v=>{const r=DB.mk.find(x=>x.id===v);if(!r)return false;S.modal={t:'mkp',id:v,gv:mkGV(r)}};
CHG.mkpgv=v=>{S.modal.gv=v};
MODALS.mkp=()=>{const m=S.modal,r=DB.mk.find(x=>x.id===m.id),from=addD(TODAY>r.from.d?TODAY:r.from.d,1),fs=freeSlots(m.gv,r.hs,from,8);
 return mdl('Đề xuất giờ học bù cho '+kn(r.hs),`<form id="mkpf" class="f"><div><label for="mp-g">Giáo viên dạy bù</label><select id="mp-g" data-c="mkpgv">${opts(pool11().map(s=>[s.id,tName(s)]),m.gv)}</select></div>
 <fieldset style="border:1px solid var(--bd);border-radius:10px;padding:10px"><legend class="sm mu">Khung giờ còn trống (chọn tối đa 3)</legend>${fs.length?fs.map((s,i)=>`<label class="chk" style="padding:4px 0"><input type="checkbox" name="s" value="${s.date}|${s.slot}"> ${DAYN[dow(s.date)]} ${vd(s.date)} · ${slotLb(s.slot)}</label>`).join(''):'<p class="empty">Giáo viên không còn khung giờ trống trong 4 tuần tới.</p>'}</fieldset>
 <fieldset style="border:1px solid var(--bd);border-radius:10px;padding:10px"><legend class="sm mu">Hoặc tự nhập ngày, giờ học bù: chọn bất kỳ ngày nào, trước hay sau hôm nay (giờ bắt đầu từ ${DAY_OPEN} đến ${SLOT_LAST}, mỗi ca ${SLOT_MIN} phút)</legend>
  ${[0,1,2].map(i=>{const x=(m.man||[])[i]||{};return`<div class="f2 mk-man" style="margin-bottom:6px"><div><label class="sm" for="mk-md${i}">Ngày ${i+1}</label><input id="mk-md${i}" name="md" type="date" value="${esc(x.d||'')}"></div><div><label class="sm" for="mk-mt${i}">Giờ bắt đầu</label><input id="mk-mt${i}" name="mt" type="time" step="60" list="mkdl" value="${esc(x.t||'')}"></div></div>`}).join('')}<datalist id="mkdl">${SLOTS.map(t=>`<option value="${t}"></option>`).join('')}</datalist>
  <p class="sm mu" style="margin:4px 0 0">Tổng số khung giờ chọn và tự nhập tối đa 3. Giáo viên, bé hoặc ngày nghỉ bị trùng thì hệ thống báo ngay.</p></fieldset>
 <div class="err" role="alert">${esc(m.err||'')}</div><div class="acts" style="justify-content:flex-end"><button class="btn" type="button" data-a="mx">Hủy</button>${isLead()||isGV()?'<button class="btn" type="button" data-a="mkdirect" title="Dùng khi phụ huynh đã đồng ý giờ này, hoặc để nhập lại buổi học bù đã diễn ra">Xếp lịch luôn (1 khung giờ)</button>':''}<button class="btn p" type="submit">Gửi đề xuất cho phụ huynh</button></div></form>`)};
/* gom khung giờ đã tick và các dòng tự nhập; kiểm tra giờ hợp lệ, ngày không ở quá khứ, không trùng lịch */
function mkpCollect(f,m){const r=DB.mk.find(x=>x.id===m.id),out=Array.from(f.querySelectorAll('input[name=s]:checked')).map(x=>{const [d,slot]=x.value.split('|');return{d,slot}});
 m.man=Array.from(f.querySelectorAll('.mk-man')).map(e=>({d:e.querySelector('[name=md]').value,t:e.querySelector('[name=mt]').value}));
 for(const x of m.man){if(!x.d&&!x.t)continue;
  if(!x.d||!x.t)return{err:'Mỗi dòng tự nhập cần đủ cả ngày và giờ.'};
  if(!slotValid(x.t))return{err:slotMsg+'.'};
  out.push({d:x.d,slot:x.t})}
 const seen=new Set(),list=out.filter(x=>{const k=x.d+'|'+x.slot;if(seen.has(k))return false;seen.add(k);return true});
 for(const x of list){const c=conflict({date:x.d,slot:x.slot,gv:m.gv,hs:r.hs});if(c)return{err:DAYN[dow(x.d)]+' '+vd(x.d)+' '+x.slot+': '+c}}
 return{list}}
FORM.mkpf=f=>{const m=S.modal,c=mkpCollect(f,m);if(c.err){m.err=c.err;return}if(!c.list.length||c.list.length>3){m.err='Hãy chọn hoặc nhập từ 1 đến 3 khung giờ';return}
 const r=DB.mk.find(x=>x.id===m.id);r.props=c.list.map((x,i)=>({id:'p'+i,d:x.d,slot:x.slot,gv:m.gv,by:'gv'}));r.s='tt';r.log.push({at:TODAY,by:isLead()?'tt':'gv',tx:'Đề xuất '+c.list.length+' khung giờ học bù'});S.modal=null;toast('Đã gửi đề xuất cho phụ huynh')};
/* Trung tâm xếp luôn một khung giờ (phụ huynh đã đồng ý): tạo lịch học bù và chuyển sang "Đã xác nhận" */
ACT.mkdirect=()=>{const f=$q('#mkpf'),m=S.modal;if(!f||!(isLead()||isGV())||!m||m.t!=='mkp')return false;const c=mkpCollect(f,m);
 if(c.err){m.err=c.err;return}if(c.list.length!==1){m.err='Để xếp lịch luôn, hãy chọn hoặc nhập đúng 1 khung giờ.';return}
 const r=DB.mk.find(x=>x.id===m.id),p=c.list[0],x={id:'lb'+uid(),type:'bu',date:p.d,slot:p.slot,gv:m.gv,hs:r.hs,mk:r.id};
 DB.lich=DB.lich.filter(l=>l.mk!==r.id);DB.lich.push(x);r.props=[{id:'p0',d:p.d,slot:p.slot,gv:m.gv,by:'tt'}];r.pick='p0';r.s='xn';
 r.log.push({at:TODAY,by:isLead()?'tt':'gv',tx:(isLead()?'Trung tâm':'Giáo viên')+' xếp lịch học bù theo thỏa thuận với phụ huynh'});S.modal=null;toast('Đã xếp lịch học bù')};

/* --- Bé vắng: xếp bé khác (đang chờ học bù, hoặc có buổi nghỉ chưa bù) vào đúng ngày và khung giờ của bé vắng --- */
ACT.mkfill=v=>{const [d,sid,h]=v.split('|');if(!canEditAtt(d)||!canKid(h)||!DB.lich.find(x=>x.id===sid))return false;S.modal={t:'mkfill',d,sid,h,err:''}};
function mkFillOpts(h){const o=[];
 DB.mk.filter(r=>(r.s==='dk'||r.s==='tt')&&r.hs!==h&&canKid(r.hs)).forEach(r=>o.push({v:'r|'+r.id,t:kn(r.hs)+' · đang chờ học bù (nghỉ '+vdm(r.from.d)+')'}));
 myKids().filter(k=>k.st==='dang'&&k.id!==h&&wk11(k.id)).forEach(k=>mkCands(k.id).forEach(c=>o.push({v:'c|'+c.d+'|'+c.sid+'|'+k.id,t:k.n+' · nghỉ '+vdm(c.d)+' ('+AC[c.c]+'), chưa có yêu cầu bù'})));
 return o}
MODALS.mkfill=()=>{const m=S.modal,l0=DB.lich.find(x=>x.id===m.sid),k=kidBy(m.h);if(!l0||!k){S.modal=null;return''}
 const o=mkFillOpts(m.h);
 return mdl('Xếp bé khác vào giờ của '+k.n,`<p class="sm" style="margin-bottom:8px"><b>${DAYN[dow(m.d)]} ${vd(m.d)} · ${slotLb(l0.slot)}</b> · Giáo viên ${esc(sn(l0.gv))}<br><span class="mu">Bé vắng: ${esc(k.n)} (${esc(AC[DB.att[attKey(m.d,m.sid,m.h)]]||'')})</span></p>
 <form id="mkfillf" class="f"><div><label for="mf-o">Chọn bé học bù vào khung giờ này</label><select id="mf-o" name="o">${o.length?opts(o.map(x=>[x.v,x.t]),''):'<option value="">Không có bé nào đang cần học bù</option>'}</select></div>
 <p class="sm mu" style="margin:0">Hiện các bé đang chờ học bù và các bé có buổi nghỉ chưa được bù. Buổi học bù được xếp luôn vào đúng ngày, giờ, giáo viên của buổi bé vắng.</p>
 <div class="err" role="alert">${esc(m.err||'')}</div><div class="acts" style="justify-content:flex-end"><button class="btn" type="button" data-a="mx">Hủy</button><button class="btn p" type="submit" ${o.length?'':'disabled'}>Xếp vào giờ này</button></div></form>`)};
FORM.mkfillf=f=>{const m=S.modal,l0=DB.lich.find(x=>x.id===m.sid),v=f.elements.o.value;if(!l0||!(isLead()||isGV())||!canEditAtt(m.d))return false;
 if(!v){m.err='Hãy chọn bé.';return}
 let rid;
 if(v.startsWith('r|')){const r=DB.mk.find(x=>x.id===v.slice(2));if(!r||!canKid(r.hs)){m.err='Không còn yêu cầu học bù này.';return}rid=r.id}
 else{const [,d0,sid0,h0]=v.split('|');if(!canKid(h0)){m.err='Bạn chưa phụ trách bé này.';return}rid=mkMake(h0,d0,sid0,AC[DB.att[attKey(d0,sid0,h0)]]||'Nghỉ')}
 const r=DB.mk.find(x=>x.id===rid),x={id:'lb'+uid(),type:'bu',date:m.d,slot:effSlot(l0,m.d),gv:effGv(l0,m.d),hs:r.hs,mk:rid},
  c=conflict(Object.assign({},x,{id:l0.id}));   /* khung giờ của bé vắng được trống ra nên bỏ buổi gốc khỏi kiểm tra trùng */
 if(c){m.err=c+'.';if(!v.startsWith('r|'))DB.mk=DB.mk.filter(y=>y.id!==rid);return}
 DB.lich=DB.lich.filter(l=>l.mk!==rid);DB.lich.push(x);r.props=[{id:'p0',d:m.d,slot:x.slot,gv:x.gv,by:'gv'}];r.pick='p0';r.s='xn';
 r.log.push({at:TODAY,by:isLead()?'tt':'gv',tx:'Xếp vào khung giờ của '+kn(m.h)+' vắng ngày '+vdm(m.d)});S.modal=null;toast('Đã xếp '+kn(r.hs)+' học bù vào '+slotLb(x.slot)+' ngày '+vdm(m.d))};

/* ===== Học bù có hạn: hạn bù, quá hạn, quyết định gia hạn hoặc hoàn muộn (Trưởng Trung tâm và Văn phòng) =====
   Buổi nghỉ đã xác nhận lịch bù thì học phí đang được giữ cho buổi bù (phí dư không hoàn). Nếu quá hạn hoặc bù không được thì vào hàng đợi "quá hạn, chờ xử lý":
   gia hạn một lần (r.dl, r.ext) hoặc đóng lại (r.s='huy', r.res={t,amt,f,m,by,at,lg}). Tiền hoàn ghi riêng ở sổ học phí (kind hoan, late:1, m = tháng kế tiếp)
   nên không đụng phí dư tháng nghỉ đã chốt và không bị tính hai lần (feeOf bỏ qua buổi có r.res). Hoàn tác được (mkresundo). */
const mkLich=r=>DB.lich.find(x=>x.mk===r.id);
const mkOrigCode=r=>DB.att[attKey(r.from.d,r.from.sid,r.hs)]||'';
/* trạng thái hạn của yêu cầu đã xác nhận lịch: qua = cần Trưởng Trung tâm hoặc Văn phòng quyết định */
function mkWait(r){const l=mkLich(r),dl=mkDl(r),code=l?(DB.att[l.date+'|'+l.id+'|'+r.hs]||''):'',done=!!l&&code==='cm',
  qua=!done&&(!!r.rq||dl<TODAY||(!!l&&l.date<TODAY&&!!code)||(!!l&&l.date<addD(TODAY,-7)));
 return{l,dl,code,done,qua,soon:!done&&!qua&&dl<=addD(TODAY,7)}}
const mkDue=()=>DB.mk.filter(r=>r.s==='xn'&&!r.res&&kidBy(r.hs)&&mkWait(r).qua).sort((a,b)=>mkDl(a)<mkDl(b)?-1:1);
const mkRowNote=r=>{
 if(r.res)return`<div class="sm" style="margin-top:4px">${r.res.t==='hoan'?tg('Đã hoàn '+fmt(r.res.amt),'in'):tg('Không hoàn','gy')} <span class="mu">vào học phí ${mLow(r.res.m)}</span></div>`;
 if(r.s!=='xn')return'';const w=mkWait(r);
 return`<div class="sm mu" style="margin-top:4px">Hạn bù ${vd(w.dl)}${w.qua?' '+tg('Quá hạn','er'):w.soon?' '+tg('Sắp tới hạn','wa'):''}${r.ext?' · đã gia hạn':''}${r.rq?' · có đề nghị hủy':''}</div>`};
/* câu mô tả trạng thái cho phiếu thu và thông báo */
function mkStatusText(r){
 if(r.res)return r.res.t==='hoan'?'Không bù được: đã hoàn '+fmt(r.res.amt)+' vào học phí '+mLow(r.res.m)+' ('+(r.res.f==='ph'?'phía phụ huynh':'phía Trung tâm hoặc giáo viên')+')':'Không bù được: không hoàn ('+(r.res.f==='ph'?'phía phụ huynh':'phía Trung tâm hoặc giáo viên')+')';
 const w=mkWait(r),l=w.l;
 if(r.s==='xong'||w.done)return'Đã học bù'+(l?' ngày '+vdm(l.date):'');
 if(r.s==='xn')return w.qua?'Quá hạn bù, Trung tâm đang xem xét':'Đang chờ học bù'+(l?' ngày '+vdm(l.date):'')+', hạn đến '+vd(w.dl);
 return MKS[r.s]?MKS[r.s][0]:''}
/* tính tiền hoàn khi không bù được: phía Trung tâm hoặc giáo viên = ttRefund%; phía phụ huynh = như nghỉ ban đầu (P hoàn 70%, KP không hoàn); bé ngưng thì không hoàn */
function mkResCalc(r,fault){const k=kidBy(r.hs),R=DB.cfg.rule,code=mkOrigCode(r),from=r.from;
 if(!k)return{amt:0,base:0,why:'Không tìm thấy bé'};
 const x=schedF(k,from.d.slice(0,7)).find(y=>y.d===from.d&&y.sid===from.sid&&y.kind==='11');
 if(!x)return{amt:0,base:0,why:'Buổi này không tính học phí riêng (ngoài thời gian tính phí): không có gì để hoàn'};
 if(x.inc)return{amt:0,base:0,why:'Ca 1-1 này nằm trong gói bán trú: không hoàn riêng'};
 const f=feeSlot(k,from.sid);
 if(k.st!=='dang')return{amt:0,base:f,why:'Bé đã ngưng can thiệp: không hoàn phí theo quy định'};
 if(fault==='tt')return{amt:Math.round(f*R.ttRefund/100),base:f,why:'Phía Trung tâm hoặc giáo viên: hoàn '+R.ttRefund+'% phí buổi'};
 if(code==='kp')return{amt:0,base:f,why:'Phía phụ huynh, buổi nghỉ ban đầu không phép: không hoàn'};
 return{amt:Math.round(f*(100-R.pLoss)/100),base:f,why:'Phía phụ huynh: tính như nghỉ có phép, hoàn '+(100-R.pLoss)+'% phí buổi'}}
const mkInfo=r=>{
 if(r.res)return`<div class="note sm" style="margin-top:10px"><b>${esc(mkStatusText(r))}</b><br><span class="mu">Quyết định ngày ${vd(r.res.at)}. Khoản hoàn (nếu có) nằm trong học phí ${mLow(r.res.m)}.</span></div>`;
 if(r.s!=='xn')return'';const w=mkWait(r);
 return`<div class="note ${w.qua?'er ':''}sm" style="margin-top:10px">Hạn học bù: <b>${vd(w.dl)}</b>${r.ext?' (đã gia hạn)':' (mặc định hết tháng sau tháng nghỉ)'}.${w.qua?' <b>Quá hạn hoặc chưa học được:</b> Trưởng Trung tâm hoặc Văn phòng sẽ gia hạn hoặc quyết định hoàn phí.':' Trong thời gian này học phí của buổi nghỉ được giữ lại cho buổi bù.'}${r.rq?'<br>Có đề nghị hủy lịch bù ('+(who[r.rq.by]||'')+', '+vd(r.rq.at)+').':''}</div>`};
const mkActs=(r,open)=>{
 if(r.res)return canMoney()?`<div class="acts" style="margin-top:14px;justify-content:flex-end"><button class="btn" data-a="mkresundo" data-v="${r.id}">Hoàn tác quyết định</button></div>`:'';
 if(r.s==='xn'&&canMoney())return`<div class="acts" style="margin-top:14px;justify-content:flex-end"><button class="btn p" data-a="mkresopen" data-v="${r.id}">Xử lý: gia hạn hoặc không bù được</button></div>`;
 return open||r.s==='xn'?`<div class="acts" style="margin-top:14px;justify-content:flex-end"><button class="btn no" data-a="mkno" data-v="${r.id}">${r.s==='xn'?'Đề nghị hủy lịch bù':'Không học bù'}</button></div>${r.s==='xn'?'<p class="sm mu" style="margin-top:6px">Buổi bù đã xác nhận nên Trưởng Trung tâm hoặc Văn phòng sẽ xem xét và xử lý học phí.</p>':feeTx('<p class="sm mu" style="margin-top:6px">Chọn “Không học bù” thì phí nghỉ được tính theo quy định, không còn được miễn vì học bù.</p>')}`:''};
/* thẻ hàng đợi (Học bù của Trưởng Trung tâm, Học phí của Trưởng Trung tâm và Văn phòng) */
function mkDueCard(){if(!canMoney())return'';const L=mkDue();if(!L.length)return'';
 return`<div class="card"><h2>Buổi học bù quá hạn, chờ xử lý (${L.length})</h2><p class="sm mu" style="margin-bottom:8px">Buổi nghỉ đã hẹn học bù nhưng chưa học được: học phí buổi đó đang được giữ lại cho buổi bù. Hãy gia hạn một lần hoặc quyết định hoàn hay không hoàn (khoản hoàn vào học phí tháng kế tiếp).</p>`
 +tbl(['Bé','Buổi nghỉ gốc','Lịch bù','Hạn bù','Ghi chú',''],L.map(r=>{const w=mkWait(r);return`<tr><td><b>${esc(kn(r.hs))}</b></td><td class="nw">${mkOrigin(r)}</td><td class="nw">${w.l?vdm(w.l.date)+' · '+slotLb(w.l.slot)+(w.code&&w.code!=='cm'?' ('+AC[w.code]+')':''):'Chưa có'}</td><td class="nw">${vd(w.dl)}</td><td class="sm">${r.rq?'Đề nghị hủy ('+(who[r.rq.by]||'')+')':''}${r.ext?' Đã gia hạn 1 lần':''}</td><td><button class="btn s p" data-a="mkresopen" data-v="${r.id}">Xử lý</button></td></tr>`}).join(''),'')+`</div>`}
ACT.mkresopen=v=>{const r=DB.mk.find(x=>x.id===v);if(!r||!canMoney()||r.s!=='xn'||r.res)return false;S.modal={t:'mkres',id:v,fault:r.rq&&r.rq.by==='ph'?'ph':'tt',amt:null,err:'',ext:{d:'',t:'',g:mkGV(r)}}};
CHG.mrf=v=>{if(!S.modal||S.modal.t!=='mkres')return false;S.modal.fault=v==='ph'?'ph':'tt';S.modal.amt=null;S.modal.err=''};
CHG.mra=(v,t)=>{if(!S.modal||S.modal.t!=='mkres')return false;const n=String(v).replace(/[^\d]/g,'');S.modal.amt=n===''?0:+n;return false};
CHG.mrext=(v,t)=>{if(!S.modal||S.modal.t!=='mkres')return false;S.modal.ext[t.name]=v;return false};
MODALS.mkres=()=>{const m=S.modal,r=DB.mk.find(x=>x.id===m.id),k=r&&kidBy(r.hs);if(!r||!k||!canMoney()||r.res||r.s!=='xn'){S.modal=null;return''}
 const w=mkWait(r),code=mkOrigCode(r),calc=mkResCalc(r,m.fault),amt=m.amt==null?calc.amt:m.amt,mm=sm(TODAY.slice(0,7),1),canExt=(r.ext||0)<1,needExt=m.fault==='ph'&&code==='tt'&&canExt,e=m.ext||{};
 return mdl('Xử lý buổi học bù · '+k.n,`<p class="sm" style="margin-bottom:6px">Buổi nghỉ gốc: <b>${mkOrigin(r)}</b><br>Lịch bù: ${w.l?'<b>'+vdm(w.l.date)+' · '+slotLb(w.l.slot)+'</b>'+(w.code?' ('+(AC[w.code]||'')+')':' (chưa điểm danh)'):'chưa có'} · Hạn bù: <b>${vd(w.dl)}</b>${r.rq?'<br>Có đề nghị hủy từ '+(who[r.rq.by]||'')+' ngày '+vd(r.rq.at):''}</p>
 <h3 style="margin-top:12px">1. Gia hạn (hẹn ngày bù mới)</h3>
 ${canExt?`<div class="f2"><div><label class="sm" for="mr-d">Ngày bù mới</label><input id="mr-d" name="d" type="date" min="${TODAY}" value="${esc(e.d||'')}" data-c="mrext"></div><div><label class="sm" for="mr-t">Giờ bắt đầu</label><input id="mr-t" name="t" type="time" value="${esc(e.t||'')}" data-c="mrext"></div></div>
 <div><label class="sm" for="mr-g">Giáo viên dạy bù</label><select id="mr-g" name="g" data-c="mrext">${opts(pool11().map(s=>[s.id,tName(s)]),e.g||mkGV(r))}</select></div>
 <div class="acts" style="margin-top:8px"><button class="btn p" data-a="mkresext" data-v="${r.id}">Gia hạn và xếp lịch bù mới</button></div>`:'<p class="sm mu">Đã gia hạn một lần, không gia hạn thêm.</p>'}
 <h3 style="margin-top:14px">2. Không bù được</h3>
 <div><label class="sm" for="mr-f">Lý do không bù được thuộc về</label><select id="mr-f" data-c="mrf">${opts([['tt','Phía Trung tâm hoặc giáo viên (GV nghỉ, không xếp được lịch)'],['ph','Phía phụ huynh (hẹn rồi không đến, không sắp xếp được)']],m.fault)}</select></div>
 <p class="sm mu" style="margin:6px 0">${esc(calc.why)}${calc.base?' · Phí buổi: '+fmt(calc.base):''}</p>
 ${needExt?'<div class="note sm">Buổi này do giáo viên hoặc Trung tâm nghỉ: hãy <b>gia hạn một lần</b> trước, nếu vẫn không bù được do phụ huynh thì mới tính theo quy tắc nghỉ có phép.</div>':`<div><label class="sm" for="mr-a">Số tiền hoàn (₫), sửa được</label><input id="mr-a" type="text" inputmode="numeric" value="${amt?fnum(amt):''}" placeholder="0" data-c="mra" style="max-width:200px;text-align:right"></div>`}
 <div class="err" role="alert">${esc(m.err||'')}</div>
 <div class="acts" style="justify-content:flex-end;margin-top:8px"><button class="btn" data-a="mx">Đóng</button><button class="btn no" data-a="mkreskhong" data-v="${r.id}" ${needExt?'disabled':''}>Không hoàn</button><button class="btn p" data-a="mkreshoan" data-v="${r.id}" ${needExt||amt<=0?'disabled':''}>Hoàn ${fmt(amt)} vào học phí ${mLow(mm)}</button></div>
 <p class="sm mu" style="margin-top:6px">Khoản hoàn được ghi riêng vào học phí ${mLow(mm)} của bé và hiện rõ trên phiếu thu. Có thể hoàn tác quyết định ở hộp Học bù của bé.</p>`)};
function mkNotifyParent(r,t,b){const k=kidBy(r.hs);if(!k||!pkeyOf(k))return;DB.nt.push({id:'n'+uid(),aud:'ph',tg:k.id,t,b,by:U.id,at:TODAY,pin:false})}
ACT.mkresext=v=>{const m=S.modal,r=DB.mk.find(x=>x.id===v),k=r&&kidBy(r.hs);if(!r||!k||!canMoney()||r.res||r.s!=='xn'||(r.ext||0)>=1)return false;
 const e=m.ext||{},d=String(e.d||''),t=String(e.t||''),g=e.g||mkGV(r);
 if(!/^\d{4}-\d{2}-\d{2}$/.test(d)||!t){m.err='Hãy nhập đủ ngày và giờ bù mới.';return}
 if(d<TODAY){m.err='Ngày bù mới không được ở quá khứ.';return}
 if(!slotValid(t)){m.err=slotMsg+'.';return}
 let l=mkLich(r);const x=Object.assign({},l||{id:'lb'+uid(),type:'bu',hs:r.hs,mk:r.id},{date:d,slot:t,gv:g}),c=conflict(x);
 if(c){m.err=DAYN[dow(d)]+' '+vd(d)+' '+t+': '+c;return}
 DB.lich=DB.lich.filter(y=>y.mk!==r.id);DB.lich.push(x);r.props=[{id:'p0',d,slot:t,gv:g,by:'tt'}];r.pick='p0';r.dl=addD(sm(d.slice(0,7),1)+'-01',-1);r.ext=(r.ext||0)+1;delete r.rq;r.s='xn';
 r.log.push({at:TODAY,by:'tt',tx:'Gia hạn học bù một lần: hẹn ngày '+vdm(d)+' '+t+' (hạn đến '+vd(r.dl)+')'});
 mkNotifyParent(r,'Gia hạn học bù cho bé '+k.n,'Trung tâm gia hạn buổi học bù cho buổi nghỉ ngày '+vd(r.from.d)+': lịch bù mới '+DAYN[dow(d)]+' '+vd(d)+' lúc '+slotLb(t)+'. Hạn học bù đến '+vd(r.dl)+'.');
 S.modal=null;toast('Đã gia hạn và xếp lịch bù mới')};
function mkResolve(id,hoan){const m=S.modal,r=DB.mk.find(x=>x.id===id),k=r&&kidBy(r.hs);if(!r||!k||!canMoney()||r.res||r.s!=='xn')return;
 const calc=mkResCalc(r,m.fault),code=mkOrigCode(r);
 if(m.fault==='ph'&&code==='tt'&&(r.ext||0)<1){m.err='Hãy gia hạn một lần trước khi tính theo quy tắc nghỉ có phép.';return}
 let amt=hoan?(m.amt==null?calc.amt:m.amt):0;amt=Math.max(0,Math.round(+amt)||0);
 if(hoan&&amt<=0){m.err='Hãy nhập số tiền hoàn lớn hơn 0, hoặc chọn Không hoàn.';return}
 if(hoan&&amt>(calc.base||0)){m.err='Số tiền hoàn không được vượt phí của buổi ('+fmt(calc.base||0)+').';return}
 const mm=sm(TODAY.slice(0,7),1),fault=m.fault;
 ask(hoan?'Hoàn '+fmt(amt)+' cho buổi nghỉ '+vdm(r.from.d)+' của '+k.n+' vào học phí '+mLow(mm)+'?':'Xác nhận KHÔNG hoàn cho buổi nghỉ '+vdm(r.from.d)+' của '+k.n+'?',()=>{
  let lg='';if(amt>0){const e={id:'e'+uid(),hs:r.hs,date:TODAY,kind:'hoan',amt,m:mm,note:'Hoàn buổi nghỉ '+vdm(r.from.d)+' ('+(AC[code]||'nghỉ')+') do chưa học bù được, trừ vào học phí '+mLow(mm),late:1,mk:r.id};DB.lg.push(e);lg=e.id}
  DB.lich=DB.lich.filter(y=>y.mk!==r.id);r.res={t:amt>0?'hoan':'khong',amt,f:fault,m:mm,by:U.id,at:TODAY,lg};r.s='huy';r.pick=null;delete r.rq;
  r.log.push({at:TODAY,by:'tt',tx:'Không bù được ('+(fault==='ph'?'phía phụ huynh':'phía Trung tâm hoặc giáo viên')+'): '+(amt>0?'hoàn '+fmt(amt)+' vào học phí '+mLow(mm):'không hoàn')});
  mkNotifyParent(r,'Buổi học bù không thực hiện được',amt>0?'Buổi nghỉ ngày '+vd(r.from.d)+' của bé '+k.n+' không học bù được. Trung tâm hoàn '+fmt(amt)+' vào học phí '+mLow(mm)+'. Phụ huynh xem chi tiết ở phiếu thu học phí.':'Buổi nghỉ ngày '+vd(r.from.d)+' của bé '+k.n+' không học bù được và không có khoản hoàn theo quy định. Phụ huynh cần hỏi thêm xin liên hệ Trung tâm.');
  S.modal=null;toast(amt>0?'Đã hoàn '+fmt(amt)+' vào học phí '+mLow(mm):'Đã đóng buổi bù, không hoàn')},'Xác nhận')}
ACT.mkreshoan=v=>{mkResolve(v,true)};
ACT.mkreskhong=v=>{mkResolve(v,false)};
ACT.mkresundo=v=>{const r=DB.mk.find(x=>x.id===v);if(!r||!r.res||!canMoney())return false;
 ask('Hoàn tác quyết định này?'+(r.res.amt>0?' Khoản hoàn '+fmt(r.res.amt)+' trong học phí '+mLow(r.res.m)+' sẽ bị gỡ.':'')+' Yêu cầu học bù quay về “Chờ đề xuất giờ” để xếp lại.',()=>{
  if(r.res.lg)DB.lg=DB.lg.filter(e=>e.id!==r.res.lg);
  delete r.res;r.s='dk';r.pick=null;r.log.push({at:TODAY,by:'tt',tx:'Hoàn tác quyết định không bù được'});toast('Đã hoàn tác')},'Hoàn tác')};
