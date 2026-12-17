/* ===== 9. Học phí ===== */
/* Giáo viên phụ trách của bé: giáo viên 1-1, và giáo viên lớp bán trú nếu bé học bán trú */
const hpGv=k=>{const a=kTs(k).map(sn),b=k.bt?grTs(grBy(k.gr)).map(sn):[];return(a.length?'<div>'+esc(a.join(', '))+'</div>':'')+(b.length?'<div class="sm mu">Bán trú: '+esc(b.join(', '))+'</div>':'')||'<span class="mu">Chưa phân</span>'};
const paidM=(h,m)=>DB.lg.filter(e=>e.hs===h&&e.kind==='thu'&&e.m===m).reduce((s,e)=>s+e.amt,0);
const ledgerRows=h=>{let b=0;return DB.lg.filter(e=>e.hs===h).sort((a,c)=>a.date===c.date?(a.id<c.id?-1:1):a.date<c.date?-1:1).map(e=>{b+=LGK[e.kind][2]*e.amt;return{e,b}})};
/* Học phí từng tháng (không còn cột công nợ cộng dồn): học phí tháng m (hóa đơn đã lập hoặc nhập tay, chưa lập thì tính theo lịch), trừ phí dư tháng trước, số phải đóng và số đã thu của riêng tháng đó */
/* Phí nợ: khoản nợ nhập tay (số tiền + nội dung) của bé theo tháng, dòng sổ kind 'no'; cộng thẳng vào số phải đóng của tháng đó */
const noOf=(h,m)=>{const items=DB.lg.filter(e=>e.hs===h&&e.kind==='no'&&e.m===m);return{items,total:items.reduce((s,e)=>s+e.amt,0)}};
const monthFee=(k,m)=>{const fee=billed(k.id,m),sur=surplusPrev(k,m).amt,xc=bxCharge(k,sm(m,-1)),no=noOf(k.id,m);return{fee,xtra:xc.total,xitems:xc.items.filter(i=>i.on),sur,no:no.total,nitems:no.items,due:Math.max(0,fee+xc.total+no.total-sur),paid:paidM(k.id,m)}};
/* ===== Học phí phát sinh: lịch học đổi sau khi đã lập hóa đơn =====
   Hóa đơn tự tạo (không nhập tay) ghi kèm sq = danh sách buổi tính phí lúc lập. Khi lịch đổi (thêm buổi, đổi từ ngày…), học phí theo lịch hiện tại lớn hơn số đã lập thì phần chênh là học phí phát sinh: liệt kê buổi thêm và số tiền để đề nghị phụ huynh đóng thêm.
   "Lập hóa đơn bổ sung" ghi thêm một dòng hp (px:1) để học phí tháng, phải đóng và phần phụ huynh thấy đều tăng đúng số đó. Chỉ tính phần tăng; buổi bỏ bớt chỉ hiện làm thông tin. Hóa đơn cũ chưa có sq vẫn so được số tiền, danh sách buổi lấy từ các ca bắt đầu từ ngày mới. */
const pxKey=x=>x.d+'|'+x.sid+'|'+x.kind,pxFee=(k,x)=>x.kind==='11'&&!x.inc?feeSlot(k,x.sid):x.kind==='bt'&&!x.xtra?kidBt(k):0;
function pxOf(k,m){if(!k||k.st!=='dang')return null;const es=DB.lg.filter(e=>e.hs===k.id&&e.kind==='hp'&&e.m===m);if(!es.length||es.some(e=>e.man))return null;
 const base=es.reduce((a,e)=>a+e.amt,0),diff=invoice(k,m)-base;if(diff<=0)return null;if(k.pxd&&k.pxd[m]===diff)return null;
 const sq=new Set();es.forEach(e=>(e.sq||[]).forEach(q=>sq.add(q)));const has=es.some(e=>Array.isArray(e.sq)),rows=schedF(k,m).filter(x=>pxFee(k,x)>0);
 const items=rows.filter(x=>has?!sq.has(pxKey(x)):(()=>{const l=DB.lich.find(y=>y.id===x.sid);return l&&l.from&&l.from>(es[0].date||'')&&l.from<=sm(m,1)+'-01'||l&&l.from&&l.from>m+'-01'})()).map(x=>({d:x.d,slot:x.slot,kind:x.kind,a:pxFee(k,x)}));
 const cut=has?[...sq].filter(q=>!rows.some(x=>pxKey(x)===q)).length:0;
 return{amt:diff,base,items,cut,n:items.length}}
const pxTxt=(k,m,x)=>'Kính gửi quý phụ huynh bé '+k.n+': lịch học '+mLow(m)+' của bé có thay đổi nên phát sinh thêm '+(x.n?x.n+' buổi ':'')+'học phí. '+(x.items.length?'Các buổi thêm: '+x.items.map(i=>vd(i.d)+' '+slotLb(i.slot)+(i.kind==='bt'?' (bán trú)':' (1-1)')).join('; ')+'. ':'')+'Số tiền phát sinh: '+fmt(x.amt)+'. Trân trọng cảm ơn quý phụ huynh.';
const pxAll=m=>DB.kids.map(k=>({k,x:pxOf(k,m)})).filter(r=>r.x);
ACT.pxopen=v=>{if(!canMoney())return false;const [id,m]=String(v).split('|');if(!kidBy(id))return false;S.modal={t:'px',id,m}};
MODALS.px=()=>{const k=kidBy(S.modal.id),m=S.modal.m,x=pxOf(k,m);if(!x)return mdl('Học phí phát sinh','<p>Không còn khoản phát sinh nào của '+esc(k?k.n:'')+' trong '+mLow(m)+'.</p><div class="acts"><button class="btn" data-a="mx">Đóng</button></div>');
 return mdl('Học phí phát sinh: '+esc(k.n),`<p><b>${esc(mLow(m))}</b>: đã lập hóa đơn ${fmt(x.base)}, theo lịch hiện tại ${fmt(x.base+x.amt)}.</p><p style="font-size:1.1em"><b>Phát sinh thêm: ${x.n?x.n+' buổi, ':''}${fmt(x.amt)}</b></p>${x.items.length?tbl(['Ngày','Giờ','Loại','Số tiền'],x.items.map(i=>`<tr><td class="nw">${esc(DAYS[dow(i.d)])} ${vd(i.d)}</td><td class="nw">${slotLb(i.slot)}</td><td>${i.kind==='bt'?'Bán trú':'1-1'}</td><td class="r">${fmt(i.a)}</td></tr>`).join('')):''}${x.cut?`<p class="sm mu">Có ${x.cut} buổi đã bỏ bớt so với lúc lập hóa đơn (đã trừ vào số chênh).</p>`:''}<label for="px-t" class="sm" style="margin-top:8px;display:block">Nội dung đề nghị phụ huynh đóng thêm (có thể chép gửi Zalo)</label><textarea id="px-t" rows="5" readonly style="width:100%">${esc(pxTxt(k,m,x))}</textarea><div class="acts" style="margin-top:10px;justify-content:space-between"><span><button class="btn" data-a="pxdis" data-v="${esc(k.id+'|'+m)}">Bỏ qua khoản này</button></span><span class="acts"><button class="btn" data-a="mx">Đóng</button><button class="btn p" data-a="pxpost" data-v="${esc(k.id+'|'+m)}">Lập hóa đơn bổ sung ${fmt(x.amt)}</button></span></div>`)};
ACT.pxpost=v=>{if(!canMoney())return false;const [id,m]=String(v).split('|'),k=kidBy(id),x=pxOf(k,m);if(!x)return false;
 DB.lg.push({id:'e'+uid(),hs:k.id,date:TODAY,kind:'hp',amt:x.amt,m,px:1,sq:schedF(k,m).map(pxKey),note:'Học phí phát sinh '+mLow(m)+(x.n?' ('+x.n+' buổi thêm do đổi lịch)':' (đổi lịch)')});if(k.pxd)delete k.pxd[m];S.modal=null;toast('Đã lập hóa đơn bổ sung '+fmt(x.amt)+' cho '+given(k.n))};
ACT.pxdis=v=>{if(!canMoney())return false;const [id,m]=String(v).split('|'),k=kidBy(id),x=pxOf(k,m);if(!x)return false;k.pxd=Object.assign({},k.pxd);k.pxd[m]=x.amt;S.modal=null;toast('Đã bỏ qua khoản phát sinh (hiện lại nếu lịch đổi tiếp)')};
function pxNote(k,m){const x=pxOf(k,m);return x?`<button class="btn s" type="button" data-a="pxopen" data-v="${esc(k.id+'|'+m)}" style="background:var(--wa,#fff3cd)">Phát sinh +${fmt(x.amt)}${x.n?' · '+x.n+' buổi':''}</button>`:''}
/* học phí học đột xuất của tháng trước, cộng vào tháng m: dòng ghi chú ngắn */
const xtraTxt=f=>f.xtra?'+ '+fnum(f.xtra)+' học đột xuất '+f.xitems.map(i=>vdm(i.d)).join(', '):'';
/* Nhập tay học phí tháng m (ví dụ tháng 11 đã thu trước khi biết ngày nghỉ lễ): thay mọi hóa đơn của tháng đó bằng một dòng nhập tay; để trống hoặc 0 thì bỏ, tính lại theo lịch */
function hpManual(k,m,amt){DB.lg=DB.lg.filter(e=>!(e.hs===k.id&&e.kind==='hp'&&e.m===m));
 if(amt&&amt>0)DB.lg.push({id:'e'+uid(),hs:k.id,date:m+'-01',kind:'hp',amt:Math.round(amt),m,note:'Học phí '+mLow(m)+' (nhập tay)',man:1})}
function feeCell(k,m){const id=k.id+'|'+m,st=DB.lg.filter(e=>e.hs===k.id&&e.kind==='hp'&&e.m===m),man=st.length&&st.every(e=>e.man);
 return`<div style="display:flex;flex-direction:column;align-items:flex-end;gap:3px"><b>${fnum(billed(k.id,m))}</b><span class="sm mu">${man?tg('Nhập tay','in'):st.length?'Đã lập hóa đơn':'Tính theo lịch'}</span>${(x=>x.xtra?'<span class="sm" style="color:var(--ac)">'+esc(xtraTxt(x))+'</span>':'')(monthFee(k,m))}${canMoney()?pxNote(k,m):''}</div>`}
/* Phí nợ: ô trong bảng Học phí học sinh + hộp nhập (số tiền, nội dung); chỉ tt, vp */
function noCell(k,m){const n=noOf(k.id,m);return`<div style="display:flex;flex-direction:column;align-items:flex-end;gap:3px"><b>${n.total?'+'+fnum(n.total):'0'}</b>${n.items.map(e=>'<span class="sm mu" style="max-width:150px;white-space:normal;text-align:right">'+esc(e.note||'')+'</span>').join('')}${canMoney()?`<button class="btn s" type="button" data-a="noopen" data-v="${esc(k.id+'|'+m)}">${n.items.length?'Sửa phí nợ':'+ Phí nợ'}</button>`:''}</div>`}
ACT.noopen=v=>{if(!canMoney())return false;const [id,m]=String(v).split('|');if(!kidBy(id)||!/^\d{4}-\d{2}$/.test(m||''))return false;S.modal={t:'no',id,m,err:''}};
MODALS.no=()=>{const k=kidBy(S.modal.id),m=S.modal.m;if(!k||!canMoney()){S.modal=null;return''}const n=noOf(k.id,m);
 return mdl('Phí nợ: '+esc(k.n)+' · '+esc(mLow(m)),`<p class="sm mu">Khoản nợ được cộng vào số phải đóng của ${esc(mLow(m))} và hiện trên phiếu thu kèm nội dung.</p>${n.items.length?tbl(['Nội dung','>Số tiền',''],n.items.map(e=>`<tr><td>${esc(e.note||'')}</td><td class="r nw">${fmt(e.amt)}</td><td><button class="btn s no" type="button" data-a="nodel" data-v="${esc(e.id)}">Xóa</button></td></tr>`).join(''),'')+`<p class="r"><b>Tổng phí nợ: ${fmt(n.total)}</b></p>`:''}${S.modal.err?'<div class="note er">'+esc(S.modal.err)+'</div>':''}<form id="nof" class="f"><div class="f2"><div><label for="no-a">Số tiền nợ (₫)</label><input id="no-a" name="a" inputmode="numeric" autocomplete="off"></div><div><label for="no-n">Nội dung nợ</label><input id="no-n" name="n" maxlength="200" autocomplete="off" placeholder="Ví dụ: nợ học phí tháng 10"></div></div><div class="acts"><button class="btn p" type="submit">Thêm phí nợ</button><button class="btn" type="button" data-a="mx">Đóng</button></div></form>`)};
FORM.nof=f=>{if(!canMoney())return false;const k=kidBy(S.modal.id),m=S.modal.m;if(!k)return false;const a=Math.round(+String(f.elements.a.value||'').replace(/[^\d]/g,'')),n=String(f.elements.n.value||'').trim().slice(0,200);
 if(!(a>0)){S.modal.err='Nhập số tiền nợ lớn hơn 0.';return}if(!n){S.modal.err='Nhập nội dung nợ.';return}
 DB.lg.push({id:'e'+uid(),hs:k.id,date:TODAY,kind:'no',amt:a,m,note:n});S.modal.err='';toast('Đã thêm phí nợ '+fmt(a)+' cho '+given(k.n))};
ACT.nodel=v=>{if(!canMoney())return false;const e=DB.lg.find(x=>x.id===v&&x.kind==='no');if(!e)return false;DB.lg=DB.lg.filter(x=>x!==e);toast('Đã xóa phí nợ')};
function hlpBox(k,m){if(!canMoney())return'';return`<label class="sm" style="display:flex;gap:4px;align-items:center;cursor:pointer" title="Tích nếu học phí ${mLow(m)} phụ huynh đã đóng có gồm học phí các ngày nghỉ lễ: phần này sẽ được ghi rõ là phí dư trừ vào học phí tháng sau"><input type="checkbox" data-c="hlpf" data-v="${esc(k.id+'|'+m)}" ${hlpOn(k,m)?'checked':''}> HP đóng đã gồm ngày lễ</label>`}
CHG.hlpf=(v,t)=>{if(!canMoney())return false;const [id,m]=String(t.dataset.v||'').split('|'),k=kidBy(id);if(!k||!/^\d{4}-\d{2}$/.test(m||''))return false;
 k.hlp=Object.assign({},k.hlp);if(t.checked)k.hlp[m]=1;else delete k.hlp[m];toast(t.checked?'Đã tích: học phí '+mLow(m)+' gồm ngày lễ, phần này tính vào phí dư':'Đã bỏ tích: không có phí dư ngày lễ')};
CHG.hpv=(v,t)=>{if(!canMoney())return false;const [id,m]=String(t.dataset.v||'').split('|'),k=kidBy(id);if(!k||!/^\d{4}-\d{2}$/.test(m||''))return false;
 const s=String(v||'').trim(),n=s.replace(/[^\d]/g,'');if(s!==''&&n==='')return false;
 hpManual(k,m,s===''?0:+n);toast(+n>0?'Đã đặt học phí '+mLow(m)+' của '+given(k.n)+': '+fmt(+n):'Đã bỏ học phí nhập tay của '+given(k.n)+', tính lại theo lịch học');setTimeout(render,0);return false};
/* phí dư của tháng trước đã trừ vào học phí tháng m (khoản hoàn ghi vào sổ học phí tháng m) */
const surM=(h,m)=>DB.lg.filter(e=>e.hs===h&&e.kind==='hoan'&&e.m===m).reduce((s,e)=>s+e.amt,0);
/* Trừ phí dư tháng trước: tự tính từ điểm danh tháng trước (tạm tính, hoặc đã ghi vào sổ học phí), hoặc nhập tay. Nhập tay ghi đè số tự tính, kể cả nhập 0, và dùng được cho tháng chưa có điểm danh (ví dụ tháng 10 trước khi dùng hệ thống). Số nhập tay lưu ở DB.set[bé|tháng trước] = {ref,amt,at,man:1} kèm một khoản "hoan" trong sổ (ref) để công nợ đúng; ô để trống = về tự động. */
function surManual(k,m,amt){const pm=sm(m,-1),key=k.id+'|'+pm,old=DB.set[key];
 DB.lg=DB.lg.filter(x=>!((old&&old.ref&&x.id===old.ref)||(x.hs===k.id&&x.kind==='hoan'&&x.m===m&&x.src===key)));
 if(amt==null){delete DB.set[key];return}
 amt=Math.max(0,Math.round(+amt)||0);let ref='';
 if(amt>0){const e={id:uid(),hs:k.id,date:m+'-01',kind:'hoan',amt,m,note:'Trừ phí dư '+mLow(pm)+' (nhập tay), trừ vào học phí '+mLow(m),src:key,man:1};DB.lg.push(e);ref=e.id}
 DB.set[key]={ref,amt,at:TODAY,man:1}}
function surCell(k,m){const sp=surplusPrev(k,m),id=k.id+'|'+m;
 return`<div style="display:flex;flex-direction:column;align-items:flex-end;gap:3px"><input type="text" inputmode="numeric" value="${sp.amt?fnum(sp.amt):''}" placeholder="0" data-c="surv" data-v="${esc(id)}" aria-label="Trừ phí dư tháng trước của ${esc(k.n)}" style="width:110px;text-align:right"><span class="sm mu">${sp.man?tg('Nhập tay','in')+' <button type="button" class="btn s" data-a="surauto" data-v="'+esc(id)+'" title="Bỏ số nhập tay, tính tự động theo điểm danh">Về tự động</button>':(sp.posted?'Đã ghi vào sổ':sp.amt?'Tạm tính':'Tự động')+(sp.hol?'<br>gồm '+fnum(sp.hol)+' nghỉ lễ':'')}</span></div>`}
CHG.surv=(v,t)=>{if(!canMoney())return false;const [id,m]=String(t.dataset.v||'').split('|'),k=kidBy(id);if(!k||!/^\d{4}-\d{2}$/.test(m||''))return false;
 const s=String(v||'').trim(),n=s.replace(/[^\d]/g,'');if(s!==''&&n==='')return false;
 surManual(k,m,s===''?null:+n);toast(s===''?'Đã về tự động cho '+given(k.n):'Đã đặt trừ phí dư '+mLow(sm(m,-1))+' của '+given(k.n)+': '+fmt(+n));setTimeout(render,0);return false};
ACT.surauto=v=>{if(!canMoney())return false;const [id,m]=v.split('|'),k=kidBy(id);if(!k)return false;surManual(k,m,null);toast('Đã về tự động cho '+given(k.n))};
VIEWS.hp=()=>isPH()?hpParent():canMoney()?hpStaff():head('Học phí','')+'<div class="card"><p class="empty">Mục này chỉ dành cho Trưởng Trung tâm, Văn phòng và phụ huynh.</p></div>';
CHG.hpm=v=>{S.hp.m=v;S.pg.hp=1};CHG.hps=v=>{S.hp.st=v;S.pg.hp=1};INP.hpq=v=>{S.hp.q=v;S.pg.hp=1};
ACT.hptab=v=>{S.hp.tab=v};
function hpStaff(){const h=S.hp=Object.assign({tab:'tq',m:CM,st:'',q:''},S.hp),m=h.m,fs=feeStats(m),W=canMoney();
 const refunds=refundM(m);
 const tabs=[['tq','Học phí học sinh'],['dd','Đã đóng / Thiếu / Chưa đóng'],['sao','Sổ thu chi']].concat(W?[['hd','Tạo hóa đơn'],['hol','Ngày nghỉ lễ']]:[]);if(!tabs.some(t=>t[0]===h.tab))h.tab='tq';
 return head('Học phí','Học phí từng tháng, khoản đã thu và phí dư trừ vào tháng sau','<button class="btn s" data-a="hpxl">Xuất Excel</button>')
 +`<div class="grid">${kpi('Phải thu '+mLow(m),fmt(fs.due),'theo hóa đơn tháng')}${kpi('Đã thu',fmt(fs.paid),fs.due?Math.round(fs.paid*100/fs.due)+'% hóa đơn':'','ok')}${kpi('Hoàn phí nghỉ',fmt(refunds),'trừ vào học phí '+mLow(m))}</div>`
 +(()=>{const px=canMoney()?pxAll(m):[];return px.length?`<div class="note" style="margin:10px 0"><b>Học phí phát sinh ${esc(mLow(m))}: ${px.length} bé, tổng ${fmt(px.reduce((a,r)=>a+r.x.amt,0))}.</b> Lịch học đổi sau khi đã lập hóa đơn: ${px.slice(0,6).map(r=>esc(given(r.k.n))+' +'+fmt(r.x.amt)).join('; ')}${px.length>6?'…':''}. Bấm nút Phát sinh ở cột học phí của từng bé để xem các buổi thêm và đề nghị phụ huynh đóng thêm.</div>`:''})()+tabsH(tabs,h.tab,'hptab')+(h.tab==='tq'?hpDebt(h):h.tab==='dd'?hpPaid(h):h.tab==='sao'?hpBook(h):h.tab==='hol'?holTab():hpGen())}
/* --- Phí cọc: một số bé đặt cọc khi vào học. Chỉ hoàn sau khi bé ngưng học và đã đóng đủ học phí. Dữ liệu tiền (money_records, collection dep, khóa = mã bé,
   {a: số tiền cọc, r: ngày hoàn 'yyyy-mm-dd' hoặc bỏ trống}); không cộng vào sổ học phí học phí --- */
const depOf=k=>{const o=(DB.dep||{})[k.id]||{};return{a:isFinite(+o.a)&&+o.a>0?+o.a:0,r:o.r||''}};
const depWhy=k=>k.st!=='nghi'?'Bé chưa ngưng học':'';
const depCell=k=>{const d=depOf(k);
 return`<div class="dep" style="display:flex;gap:4px;align-items:center;flex-wrap:wrap;min-width:110px;max-width:150px"><input type="number" min="0" step="1000" inputmode="numeric" style="width:104px" value="${d.a||''}" placeholder="0" data-c="depamt" data-v="${esc(k.id)}" aria-label="Phí cọc của ${esc(k.n)}" ${d.r?'disabled':''}>`
  +(d.a>0?(d.r?`<button class="btn s" data-a="depview" data-v="${esc(k.id)}" title="Đã hoàn ngày ${vd(d.r)}. Bấm để xem hoặc hủy">${tg('Đã hoàn tiền cọc','ok')}</button>`:`<button class="btn s ${depWhy(k)?'':'p'}" data-a="deprf" data-v="${esc(k.id)}" ${depWhy(k)?'aria-disabled="true" title="'+esc(depWhy(k))+'"':''}>Hoàn cọc</button>`):'')+`</div>`};
CHG.depamt=(v,t)=>{const k=kidBy(t.dataset.v);if(!k||!canMoney()||!canKid(k.id))return false;if(depOf(k).r){toast('Cọc đã hoàn, muốn sửa hãy hủy hoàn trước');return}
 const n=String(v).trim()===''?0:+v;if(!isFinite(n)||n<0){toast('Số tiền cọc không hợp lệ');return}
 if(!DB.dep)DB.dep={};if(n>0||DB.dep[k.id])DB.dep[k.id]=Object.assign({},DB.dep[k.id],{a:Math.round(n)});
 setTimeout(render,0);return false};   /* vẽ lại sau khi ô nhập mất tiêu điểm: tránh vẽ lồng trong sự kiện blur */
ACT.deprf=v=>{const k=kidBy(v);if(!k||!canMoney()||!canKid(v))return false;const d=depOf(k);if(!(d.a>0)||d.r)return false;
 const why=depWhy(k);if(why){toast('Chưa hoàn được cọc: '+why+'. Chỉ hoàn cọc khi bé đã ngưng học.');return false}
 ask('Hoàn tiền cọc '+fmt(d.a)+' cho bé '+k.n+'? Hãy chắc chắn bé đã đóng đủ học phí. Hệ thống ghi ngày hoàn là hôm nay ('+vd(TODAY)+') và đánh dấu “Đã hoàn tiền cọc”.',()=>{DB.dep[k.id]=Object.assign({},DB.dep[k.id],{a:d.a,r:TODAY});toast('Đã ghi hoàn tiền cọc của '+k.n);render()},'Hoàn cọc')};
ACT.depview=v=>{const k=kidBy(v);if(!k||!canMoney()||!canKid(v))return false;const d=depOf(k);if(!d.r)return false;
 ask('Bé '+k.n+' đã được hoàn tiền cọc '+fmt(d.a)+' vào ngày '+vd(d.r)+'. Nếu ghi nhầm, bấm “Hủy hoàn cọc” để đánh dấu lại là chưa hoàn.',()=>{DB.dep[k.id]=Object.assign({},DB.dep[k.id],{a:d.a,r:''});toast('Đã hủy đánh dấu hoàn cọc của '+k.n);render()},'Hủy hoàn cọc')};
const depSum=()=>{const ks=DB.kids.filter(k=>depOf(k).a>0),held=ks.filter(k=>!depOf(k).r),ret=ks.filter(k=>depOf(k).r);
 return ks.length?`<p class="sm mu" style="margin-top:8px">Phí cọc: đang giữ <b>${fmt(held.reduce((a,k)=>a+depOf(k).a,0))}</b> (${held.length} bé) · đã hoàn <b>${fmt(ret.reduce((a,k)=>a+depOf(k).a,0))}</b> (${ret.length} bé). Cọc chỉ hoàn khi bé đã ngưng học (nên kiểm tra bé đã đóng đủ học phí trước khi hoàn); không tính vào học phí.</p>`:''};
/* Đã đóng / Chưa đóng của một tháng: so "Phải đóng" (học phí tháng trừ phí dư, cộng học đột xuất) với số đã thu của riêng tháng đó */
function hpPaidSplit(m,q){q=(q||'').toLowerCase();
 const all=DB.kids.filter(k=>(k.st==='dang'||paidM(k.id,m)>0||DB.lg.some(e=>e.hs===k.id&&e.kind==='hp'&&e.m===m))&&(!q||(k.n+' '+k.pn).toLowerCase().includes(q))).map(k=>({k,f:monthFee(k,m)})).filter(x=>x.f.due>0||x.f.paid>0).sort((a,c)=>kNo(a.k)-kNo(c.k));
 const done=all.filter(x=>x.f.paid>=x.f.due),todo=all.filter(x=>x.f.paid<x.f.due).map(x=>Object.assign(x,{left:x.f.due-x.f.paid}));
 const part=todo.filter(x=>x.f.paid>0),none=todo.filter(x=>!(x.f.paid>0)),sm=(a,f)=>a.reduce((s,x)=>s+f(x),0);
 return{done,todo,part,none,doneSum:sm(done,x=>x.f.paid),todoSum:sm(todo,x=>x.left),todoDue:sm(todo,x=>x.f.due),partSum:sm(part,x=>x.left),partPaid:sm(part,x=>x.f.paid),noneSum:sm(none,x=>x.left)}}
function hpPaid(h){const m=h.m,P=hpPaidSplit(m,h.q),pr=x=>esc(x.k.pn)+'<br><span class="sm mu">'+esc(x.k.pp)+'</span>',nm=x=>`<b style="white-space:nowrap">${esc(x.k.n)}</b><br><span class="sm mu">${esc(kcode(x.k))}</span>`;
 const d=tbl(['STT','Bé','Phụ huynh','>Phải đóng','>Đã đóng'],P.done.map((x,i)=>`<tr><td>${i+1}</td><td style="min-width:180px">${nm(x)}</td><td>${pr(x)}</td><td class="r nw">${fnum(x.f.due)}</td><td class="r nw"><b>${fnum(x.f.paid)}</b></td></tr>`).join('')+(P.done.length?`<tr><td colspan="4"><b>Tổng đã đóng (${P.done.length} bé)</b></td><td class="r nw"><b>${fnum(P.doneSum)}</b></td></tr>`:''),'Chưa có bé nào đã đóng đủ học phí tháng này.');
 const t=tbl(['STT','Bé','Phụ huynh','>Phải đóng','>Đã đóng','>Còn thiếu'],P.part.map((x,i)=>`<tr><td>${i+1}</td><td style="min-width:180px">${nm(x)}</td><td>${pr(x)}</td><td class="r nw">${fnum(x.f.due)}</td><td class="r nw">${fnum(x.f.paid)}</td><td class="r nw"><b>${fnum(x.left)}</b></td></tr>`).join('')+(P.part.length?`<tr><td colspan="4"><b>Tổng đóng còn thiếu (${P.part.length} bé)</b></td><td class="r nw"><b>${fnum(P.partPaid)}</b></td><td class="r nw"><b>${fnum(P.partSum)}</b></td></tr>`:''),'Không có bé nào đóng thiếu học phí tháng này.');
 const n=tbl(['STT','Bé','Phụ huynh','>Phải đóng'],P.none.map((x,i)=>`<tr><td>${i+1}</td><td style="min-width:180px">${nm(x)}</td><td>${pr(x)}</td><td class="r nw"><b>${fnum(x.left)}</b></td></tr>`).join('')+(P.none.length?`<tr><td colspan="3"><b>Tổng chưa đóng (${P.none.length} bé)</b></td><td class="r nw"><b>${fnum(P.noneSum)}</b></td></tr>`:''),'Tất cả các bé đã đóng học phí tháng này.');
 return`<div class="card"><div class="f2" style="margin-bottom:12px"><div><label for="hpq">Tìm theo tên bé hoặc phụ huynh</label><input id="hpq" data-i="hpq" value="${esc(h.q)}"></div><div><label for="hpm">Tháng</label><select id="hpm" data-c="hpm">${opts([sm(CM,-2),sm(CM,-1),CM,sm(CM,1)].map(x=>[x,mLabel(x)]),m)}</select></div></div>
 <div class="grid">${kpi('Đã đóng '+mLow(m),fmt(P.doneSum),P.done.length+' bé đã đóng đủ','ok')}${kpi('Đóng còn thiếu '+mLow(m),fmt(P.partSum),P.part.length+' bé đã nhập số tiền đóng nhưng chưa đủ')}${kpi('Chưa đóng '+mLow(m),fmt(P.noneSum),P.none.length+' bé hoàn toàn chưa đóng')}</div>
 <p class="sm mu" style="margin:8px 0">So sánh số <b>Phải đóng</b> của tháng (học phí tháng trừ phí dư tháng trước, cộng học đột xuất) với số đã thu của riêng tháng đó. Chia ba nhóm: <b>đã đóng</b> (đủ), <b>đóng còn thiếu</b> (đã nhập số tiền đóng nhưng chưa đủ, kèm số còn thiếu) và <b>chưa đóng</b> (chưa nhập khoản đóng nào).</p>
 <div class="acts" style="justify-content:flex-start;margin-bottom:8px"><button class="btn s" data-a="hpdxl">Xuất Excel</button></div>
 <h2 style="margin:12px 0 6px">Trẻ đã đóng học phí (${P.done.length})</h2>${d}<h2 style="margin:18px 0 6px">Trẻ đóng còn thiếu học phí (${P.part.length})</h2>${t}<h2 style="margin:18px 0 6px">Trẻ chưa đóng học phí (${P.none.length})</h2>${n}</div>`}
ACT.hpdxl=()=>{if(!canMoney())return false;const m=S.hp.m||CM,P=hpPaidSplit(m,'');exportXLSX('hoc-phi-da-dong-chua-dong-'+m+'.xlsx',[
 {n:'Đã đóng',rows:[['STT','Mã','Họ tên','Phụ huynh','Điện thoại','Phải đóng','Đã đóng']].concat(P.done.map((x,i)=>[i+1,kcode(x.k),x.k.n,x.k.pn,x.k.pp,x.f.due,x.f.paid]),[['','','Tổng','','','',P.doneSum]])},
 {n:'Đóng còn thiếu',rows:[['STT','Mã','Họ tên','Phụ huynh','Điện thoại','Phải đóng','Đã đóng','Còn thiếu']].concat(P.part.map((x,i)=>[i+1,kcode(x.k),x.k.n,x.k.pn,x.k.pp,x.f.due,x.f.paid,x.left]),[['','','Tổng','','','',P.partPaid,P.partSum]])},
 {n:'Chưa đóng',rows:[['STT','Mã','Họ tên','Phụ huynh','Điện thoại','Phải đóng']].concat(P.none.map((x,i)=>[i+1,kcode(x.k),x.k.n,x.k.pn,x.k.pp,x.left]),[['','','Tổng','','',P.noneSum]])}]);return false};
function hpDebt(h){const m=h.m,q=h.q.toLowerCase();
 const rows=DB.kids.filter(k=>(k.st==='dang'||depOf(k).a>0||paidM(k.id,m)>0||DB.lg.some(e=>e.hs===k.id&&e.kind==='hp'&&e.m===m))&&(!q||(k.n+' '+k.pn).toLowerCase().includes(q))).map(k=>({k,f:monthFee(k,m)})).sort((a,c)=>kNo(a.k)-kNo(c.k)),p=pg('hp',rows,15);
 return plockCard(true)+`<div class="card"><div class="f2" style="margin-bottom:12px"><div><label for="hpq">Tìm theo tên bé hoặc phụ huynh</label><input id="hpq" data-i="hpq" value="${esc(h.q)}"></div><div><label for="hpm">Tháng</label><select id="hpm" data-c="hpm">${opts([sm(CM,-2),sm(CM,-1),CM,sm(CM,1)].map(x=>[x,mLabel(x)]),m)}</select></div></div>
 <div class="note sm" style="margin-bottom:10px"><b>Cách tính:</b> cột <b>Phí tính theo lịch ${m.slice(5)}/${m.slice(0,4)}</b> là số của riêng tháng này, cố định (hóa đơn đã lập, chưa lập thì tính theo ngày học trong tháng). <b>Trừ phí dư tháng trước</b> là phần đã thu dư của tháng ${sm(m,-1).slice(5)} (bé nghỉ có phép, Trung tâm nghỉ, học phí đã thu cho ngày nghỉ lễ), tự tính và gõ sửa được. <b>Phải đóng</b> = học phí tháng này trừ phí dư tháng trước. Hệ thống không cộng dồn nợ các tháng.</div>`
 +tbl(['Bé','GV phụ trách','Phụ huynh','>Phí tính theo lịch '+m.slice(5)+'/'+m.slice(0,4),'>Trừ phí dư tháng trước','>Phí nợ','>Phải đóng','>Đã thu','Phí cọc',''],p.rows.map(({k,f})=>`<tr><td style="min-width:220px"><b style="white-space:nowrap">${esc(k.n)}</b>${canMoney()&&hasKpr(k)?' '+tg('Giá riêng','in'):''}${canMoney()&&hasFeeWin(k)?' '+tg('Tính phí riêng','wa'):''}${s11NoLt(k)?' '+tg(s11NoLt(k)+' ca 1-1 chưa chọn loại','wa'):''}<br><span class="sm mu">${esc(progShort(k))}</span></td><td style="min-width:130px">${hpGv(k)}</td><td>${esc(k.pn)}<br><span class="sm mu">${esc(k.pp)}</span></td><td class="r nw">${feeCell(k,m)}</td><td class="r nw">${surCell(k,m)}</td><td class="r nw">${noCell(k,m)}</td><td class="r nw"><b>${fnum(f.due)}</b></td><td class="r nw"><div style="display:flex;flex-direction:column;align-items:flex-end;gap:3px">${fnum(f.paid)}${hlpBox(k,m)}</div></td><td>${depCell(k)}</td><td><div style="display:flex;flex-wrap:wrap;gap:4px;min-width:150px;max-width:190px"><button class="btn s" data-a="slopen" data-v="${k.id}">Sổ</button>${canMoney()?`<button class="btn s" data-a="hdopen" data-v="${k.id}" aria-label="Xuất phiếu thu PDF của ${esc(k.n)}">Phiếu thu PDF</button>`:''}${canMoney()?`<button class="btn s p" data-a="thuopen" data-v="${k.id}">Ghi thu</button><button class="btn s" data-a="kpropen" data-v="${k.id}" aria-label="Giá riêng của ${esc(k.n)}">Giá riêng</button><button class="btn s" data-a="kfwopen" data-v="${k.id}" aria-label="Thời gian tính phí của ${esc(k.n)}">Thời gian tính phí</button>`:''}${canDelKid()&&k.st==='dang'?`<button class="btn s no" data-a="hsstop" data-v="${k.id}" aria-label="Ngưng học ${esc(k.n)}">Ngưng học</button>`:''}</div></td></tr>`).join(''),'Không có học sinh phù hợp.')+p.html+depSum()+`</div>`}
function hpBook(h){const es=DB.lg.slice().sort((a,c)=>a.date===c.date?(a.id<c.id?1:-1):a.date<c.date?1:-1),p=pg('hpb',es,20);
 return`<div class="card">`+tbl(['Ngày','Bé','Loại','Nội dung','>Số tiền'],p.rows.map(e=>`<tr><td class="nw">${vd(e.date)}</td><td>${esc(kn(e.hs))}</td><td>${tg(LGK[e.kind][0],LGK[e.kind][1])}</td><td>${esc(e.note)}</td><td class="r nw">${LGK[e.kind][2]>0?'':'-'}${fnum(e.amt)}</td></tr>`).join(''),'Chưa có giao dịch.')+p.html+`</div>`}
/* --- sổ học phí từng bé --- */
ACT.slopen=v=>{if(!canMoney())return false;S.modal={t:'sl',id:v}};
MODALS.sl=()=>{const id=S.modal.id,k=kidBy(id),rs=ledgerRows(id);if(!k||!canKid(id)){S.modal=null;return''}
 return mdl('Sổ học phí · '+k.n,`<p class="sm mu" style="margin-bottom:10px">Các dòng học phí, khoản đã thu và phí dư của bé. Số phải đóng của từng tháng xem ở bảng Học phí học sinh.</p>`
 +(depOf(k).a>0?`<p class="sm" style="margin:10px 0">Phí cọc: <b>${fmt(depOf(k).a)}</b> · ${depOf(k).r?tg('Đã hoàn tiền cọc ngày '+vd(depOf(k).r),'ok'):tg('Đang giữ','wa')}</p>`:'')
 +tbl(['Ngày','Loại','Nội dung','>Số tiền',''],rs.slice().reverse().map(({e})=>`<tr><td class="nw">${vd(e.date)}</td><td>${tg(LGK[e.kind][0],LGK[e.kind][1])}</td><td>${esc(e.note)}</td><td class="r nw">${LGK[e.kind][2]>0?'':'-'}${fnum(e.amt)}</td><td>${canMoney()?`<button class="btn s no" data-a="lgdel" data-v="${e.id}" aria-label="Xóa dòng">Xóa</button>`:''}</td></tr>`).join(''),'Chưa có giao dịch.')
 +(canMoney()?`<div class="acts" style="margin-top:12px"><button class="btn p" data-a="thuopen" data-v="${id}">Ghi thu hoặc giảm giá</button><button class="btn" data-a="cfopen" data-v="${id}">Chuyển phí cho anh chị em</button><button class="btn" data-a="kpropen" data-v="${id}">Giá riêng</button><button class="btn" data-a="kfwopen" data-v="${id}">Thời gian tính phí</button><button class="btn" data-a="hdopen" data-v="${id}">Phiếu thu PDF</button></div>`:''),1)};
ACT.lgdel=v=>{if(!canMoney())return false;const e=DB.lg.find(x=>x.id===v);if(!e)return;ask('Xóa dòng “'+e.note+'” ('+fmt(e.amt)+')?',()=>{DB.lg=DB.lg.filter(x=>x.id!==v);Object.keys(DB.set).forEach(k=>{if(DB.set[k].ref===v)delete DB.set[k]});toast('Đã xóa dòng')},'Xóa')};
ACT.thuopen=v=>{if(!canMoney())return false;S.modal={t:'thu',id:v,back:S.modal&&S.modal.t==='sl'}};
MODALS.thu=()=>{const id=S.modal.id,k=kidBy(id),f=k?monthFee(k,CM):{due:0,paid:0},b=Math.max(0,f.due-f.paid);
 return mdl('Ghi thu · '+kn(id),`<form id="thuf" class="f"><div class="f2"><div><label for="th-k">Loại</label><select id="th-k" name="kind">${opts([['thu','Thu tiền học phí'],['gg','Giảm giá, miễn phí']],'thu')}</select></div><div><label for="th-a">Số tiền (₫)</label><input id="th-a" name="amt" type="number" min="0" step="any" value="${b>0?b:''}" required></div><div><label for="th-d">Ngày</label><input id="th-d" name="date" type="date" value="${TODAY}" max="${TODAY}" required></div><div><label for="th-m">Cho tháng</label><select id="th-m" name="m">${opts([sm(CM,-2),sm(CM,-1),CM,sm(CM,1)].map(x=>[x,mLabel(x)]),CM)}</select></div></div><div><label for="th-n">Ghi chú (hình thức, lý do giảm)</label><input id="th-n" name="note" placeholder="Chuyển khoản, tiền mặt..."></div><div class="acts" style="justify-content:flex-end"><button class="btn" type="button" data-a="mx">Hủy</button><button class="btn p" type="submit">Ghi nhận</button></div></form>`)};
FORM.thuf=f=>{if(!canMoney())return false;const e=f.elements,amt=+e.amt.value;if(!(amt>0))return false;const kind=e.kind.value;
 DB.lg.push({id:'e'+uid(),hs:S.modal.id,date:e.date.value,kind,amt,m:e.m.value,note:e.note.value.trim()||(kind==='thu'?'Thu học phí':'Giảm giá')});S.modal={t:'sl',id:S.modal.id};toast('Đã ghi nhận')};
ACT.cfopen=v=>{if(!canMoney())return false;S.modal={t:'cf',id:v}};
MODALS.cf=()=>{const id=S.modal.id,k=kidBy(id),sib=DB.kids.filter(x=>x.id!==id&&pkeyOf(k)&&pkeyOf(x)===pkeyOf(k));
 return mdl('Chuyển phí · '+k.n,sib.length?`<form id="cff" class="f"><p class="mu sm">Số dư có hiện tại: <b>${fmt(Math.max(0,-balance(id)))}</b>. Chỉ chuyển giữa anh chị em cùng phụ huynh.</p><div class="f2"><div><label for="cf-t">Chuyển cho</label><select id="cf-t" name="to">${opts(sib.map(x=>[x.id,x.n]),'')}</select></div><div><label for="cf-a">Số tiền (₫)</label><input id="cf-a" name="amt" type="number" min="0" step="any" required></div></div><div class="acts" style="justify-content:flex-end"><button class="btn" type="button" data-a="mx">Hủy</button><button class="btn p" type="submit">Chuyển phí</button></div></form>`:'<p class="empty">Bé không có anh chị em cùng phụ huynh trong hệ thống.</p>')};
FORM.cff=f=>{if(!canMoney())return false;const amt=+f.elements.amt.value,to=f.elements.to.value,from=S.modal.id;if(!(amt>0)||!to)return false;if(amt>Math.max(0,-balance(from))){toast('Số tiền vượt quá số dư có của bé');return false}
 DB.lg.push({id:'e'+uid(),hs:from,date:TODAY,kind:'cfo',amt,m:CM,note:'Chuyển phí cho '+kn(to)},{id:'e'+uid(),hs:to,date:TODAY,kind:'cfi',amt,m:CM,note:'Nhận chuyển phí từ '+kn(from)});S.modal={t:'sl',id:from};toast('Đã chuyển phí')};
/* --- tạo hóa đơn tháng --- */
CHG.hgm=v=>{S.hp.gm=v};
INP.hpgq=v=>{S.hp.gq=v;S.pg.hpg=1};
CHG.hpauto=(v,t)=>{S.hp.auto=t.checked?1:0;return false};
function hpGen(){const m=S.hp.gm||sm(CM,1),pm=sm(m,-1),q=ascii(S.hp.gq||''),auto=S.hp.auto!==0,all=DB.kids.filter(k=>k.st==='dang').map(k=>({k,f:feeBreak(k,m)})).filter(x=>x.f.gross>0),todo=all.filter(x=>!x.f.has),cl=holIn(m),
  rows=all.filter(x=>!q||ascii(x.k.n+' '+kcode(x.k)).includes(q)),p=pg('hpg',rows,15),unposted=all.filter(x=>!x.f.posted&&x.f.sur>0).length;
 return`<div class="card"><div class="f2" style="margin-bottom:12px"><div><label for="hgm">Tháng cần tạo hóa đơn</label><select id="hgm" data-c="hgm">${opts([sm(CM,-1),CM,sm(CM,1)].map(x=>[x,mLabel(x)]),m)}</select></div><div><label for="hgq">Tìm theo tên hoặc mã bé</label><input id="hgq" data-i="hpgq" value="${esc(S.hp.gq||'')}" autocomplete="off"></div></div>
 <p class="mu sm" style="margin-bottom:10px">Học phí đóng trước đầu tháng. Hóa đơn = số ngày bán trú theo lịch của bé × ${fmt(DB.cfg.pbtDay)} (giá chung, đã gồm một ca 1-1 mỗi ngày), cộng số buổi 1-1 tính riêng × ${fmt(DB.cfg.p11)}, đã trừ các ngày nghỉ lễ. Bé có nhãn <b>Giá riêng</b> tính theo giá riêng đã đặt cho bé (nút Giá riêng ở Học phí học sinh). Phụ huynh đóng: <b>học phí tháng này trừ phí dư của tháng trước</b> (khoản hoàn do bé nghỉ có phép, Trung tâm nghỉ, nhập viện, và học phí đã lập trước nhưng sau đó mới đặt ngày nghỉ lễ). Bé ngưng đột ngột thì không hoàn phí dư.</p>
 <div class="note sm" style="margin-bottom:10px"><b>Cột “Trừ phí dư ${mLow(pm)}”:</b> hệ thống tự điền số tính từ điểm danh ${mLow(pm)}; bạn có thể <b>gõ số tiền khác</b> vào ô (kể cả nhập 0, hoặc nhập cho tháng chưa có điểm danh), số này được ghi vào sổ học phí và ghi đè số tự tính. Xóa trống ô hoặc bấm “Về tự động” để dùng lại số tự tính.</div>
 <div class="${cl.length?'note':'note er'} sm" style="margin-bottom:10px">${cl.length?'<b>'+cl.length+' ngày nghỉ không tính học phí trong '+mLow(m)+':</b> '+cl.map(x=>vdm(x.d)+' ('+esc(x.n)+')').join(', ')+'.':'<b>Chưa đặt ngày nghỉ nào cho '+mLow(m)+'.</b> Hãy kiểm tra các ngày nghỉ lễ và ngày Trung tâm cho nghỉ trước khi tạo hóa đơn.'} <button class="btn s" data-a="holgo">Xem và thêm ngày nghỉ</button></div>`
 +tbl(['Bé','GV phụ trách','Chương trình','>Ngày bán trú','>Buổi 1-1 riêng','>Học phí tháng','>Trừ phí dư tháng trước ('+pm.slice(5)+'/'+pm.slice(0,4)+')','>Phải đóng','Tình trạng'],p.rows.map(({k,f})=>`<tr><td style="min-width:220px"><b style="white-space:nowrap">${esc(k.n)}</b>${hasKpr(k)?' '+tg('Giá riêng','in'):''}</td><td style="min-width:130px">${hpGv(k)}</td><td>${esc(progShort(k))}</td><td class="r">${f.bt}</td><td class="r">${f.s11}</td><td class="r nw">${fnum(f.gross)}${f.xtra?'<br><span class="sm mu">+ '+fnum(f.xtra)+' học đột xuất</span>':''}</td><td class="r nw">${surCell(k,m)}</td><td class="r nw"><b>${fnum(f.due)}</b></td><td>${f.has?(f.stored===f.gross?tg('Đã tạo','ok'):tg('Đã tạo, lệch '+fmt(f.gross-f.stored),'wa')):tg('Chưa tạo','wa')}</td></tr>`).join(''),'Chưa có trẻ nào có lịch trong tháng này.')+p.html
 +`<p class="sm mu" style="margin-top:6px">Chưa tạo: ${todo.length} hóa đơn, tổng ${fmt(todo.reduce((s,x)=>s+x.f.gross,0))} (sau khi trừ phí dư còn phải đóng ${fmt(todo.reduce((s,x)=>s+x.f.due,0))}). Phí dư tạm tính (chưa ghi) của ${unposted} bé được ghi vào sổ học phí khi bấm “Ghi phí dư tạm tính”, khi tạo hóa đơn (nếu bật ô bên dưới) hoặc ở mục Điểm danh, nút “Ghi khoản hoàn vào sổ học phí”.</p>
 <label style="display:flex;gap:8px;align-items:center;margin-top:8px"><input type="checkbox" data-c="hpauto" ${auto?'checked':''}> Tự động ghi phí dư ${mLow(pm)} (tạm tính) vào sổ học phí khi tạo hóa đơn</label>
 <div class="acts" style="margin-top:10px"><button class="btn" data-a="surpost" data-v="${m}" ${unposted?'':'disabled'}>Ghi phí dư tạm tính (${unposted} bé)</button><button class="btn p" data-a="hpgen" data-v="${m}" ${todo.length?'':'disabled'}>Tạo ${todo.length} hóa đơn ${mLabel(m)}</button></div></div>`}
/* ghi phí dư tạm tính của tháng trước vào sổ học phí cho các bé chưa ghi (không đụng số đã nhập tay) */
function surPostAll(m){const pm=sm(m,-1);let n=0;DB.kids.forEach(k=>{if(k.st!=='dang')return;const key=k.id+'|'+pm;if(DB.set[key])return;postSettle(k,pm);if(DB.set[key])n++});return n}
ACT.surpost=m=>{if(!canMoney())return false;const n=surPostAll(m);toast(n?'Đã ghi phí dư '+mLow(sm(m,-1))+' vào sổ học phí cho '+n+' bé':'Không có phí dư tạm tính cần ghi')};
ACT.holgo=()=>{S.hp=Object.assign({tab:'tq',m:CM,st:'',q:''},S.hp,{tab:'hol'})};
ACT.hpgen=m=>{if(!canMoney())return false;let n=0,pn=0;const auto=(S.hp||{}).auto!==0,pm=sm(m,-1);DB.kids.forEach(k=>{if(k.st!=='dang'||DB.lg.some(e=>e.hs===k.id&&e.kind==='hp'&&e.m===m))return;
  if(auto&&!DB.set[k.id+'|'+pm]){postSettle(k,pm);if(DB.set[k.id+'|'+pm])pn++}   /* tự động trừ phí dư tháng trước (số nhập tay được giữ nguyên) */
  const a=invoice(k,m);if(a>0){const nh=holIn(m).length;DB.lg.push({id:'e'+uid(),hs:k.id,date:m+'-01',kind:'hp',amt:a,m,sq:schedF(k,m).map(pxKey),note:'Học phí '+mLow(m)+(nh?' (đã trừ '+nh+' ngày nghỉ lễ)':'')});n++}});toast('Đã tạo '+n+' hóa đơn'+(pn?', đã ghi phí dư '+mLow(pm)+' của '+pn+' bé vào sổ học phí':''))};
ACT.hpxl=()=>{if(!canMoney())return false;const m=S.hp.m||CM;exportXLSX('hoc-phi-'+m+'.xlsx',[{n:'Học phí',rows:[['Mã','Họ tên','GV phụ trách','Phụ huynh','Điện thoại','Học phí '+m,'Học đột xuất tháng trước','Trừ phí dư tháng trước','Phí nợ','Nội dung phí nợ','Phải đóng','Đã thu','Phí cọc','Tình trạng cọc']].concat(DB.kids.filter(k=>k.st==='dang'||depOf(k).a>0||paidM(k.id,m)>0).map(k=>{const f=monthFee(k,m);return[kcode(k),k.n,kTs(k).map(sn).concat(k.bt?grTs(grBy(k.gr)).map(sn).filter(x=>!kTs(k).map(sn).includes(x)):[]).join(', '),k.pn,k.pp,f.fee,f.xtra,f.sur,f.no||'',f.nitems.map(e=>e.note).join('; '),f.due,f.paid,depOf(k).a||'',depOf(k).a?(depOf(k).r?'Đã hoàn '+vd(depOf(k).r):'Đang giữ'):'']}))},{n:'Sổ thu chi',rows:[['Ngày','Mã bé','Họ tên','Loại','Nội dung','Số tiền']].concat(DB.lg.slice().sort((a,c)=>a.date<c.date?-1:1).map(e=>[vd(e.date),kcodeOf(e.hs),kn(e.hs),LGK[e.kind][0],e.note,LGK[e.kind][2]*e.amt]))}])};
/* --- Phiếu thu học phí dạng PDF (gửi Zalo cho phụ huynh): học phí tháng có cột thời gian, chi tiết phí dư tháng trước (P, KP, bù, số công), lịch học cả tháng, mã QR thanh toán ---
   Dùng chung exportPDF; số liệu lấy từ monthFee, feeBreak, settle, sched như màn hình, không ghi dữ liệu. tt, vp và phụ huynh (bé của mình). */
const hdCan=id=>{const k=kidBy(id);return!!k&&(canMoney()||(isPH()&&canKid(id)))};
const hdMonths=()=>[sm(CM,-1),CM,sm(CM,1)];
/* phiếu thu theo thời gian tính phí riêng: bé có cả k.fs và k.fe trải qua nhiều tháng (tối đa 12) thì gom các tháng đó vào một phiếu (m='win') */
const hdWinMs=k=>{if(!k||!k.fs||!k.fe||k.fe<k.fs)return[];const a=k.fs.slice(0,7),z=k.fe.slice(0,7),r=[];for(let x=a;x<=z&&r.length<13;x=sm(x,1))r.push(x);return r.length>1&&r.length<=12?r:[]};
const hdMs=(k,m)=>{if(m==='win'){const w=hdWinMs(k);if(w.length)return w}return[m==='win'?CM:m]};
const hdOpts=k=>hdMonths().map(x=>[x,mLabel(x)]).concat(hdWinMs(k).length?[['win','Theo thời gian tính phí riêng: '+vd(k.fs)+' – '+vd(k.fe)]]:[]);
/* tài khoản nhận học phí của Trung tâm (không phải bí mật: in trên phiếu thu); QR theo chuẩn VietQR/Napas 247 */
const PAY={bin:'970415',acc:'114003040919',name:'CT TNHH AM NGU TRI LIEU QUOC TE ONG VANG',bank:'Ngân hàng TMCP Công Thương Việt Nam (VietinBank) · CN Đà Nẵng – PGD Cẩm Lệ'};
/* hai tài khoản nhận tiền để chọn khi xuất phiếu thu: cu = tài khoản cũ (mặc định), moi = tài khoản mới (PVcomBank, BIN Napas 970412) */
const PAYS={cu:Object.assign({lb:'Tài khoản cũ (VietinBank)'},PAY),moi:{lb:'Tài khoản mới (PVcomBank)',bin:'970412',acc:'109000626904',name:'NGUYEN TRAN THI Y NHI',bank:'Ngân hàng TMCP Đại chúng Việt Nam (PVcomBank)'}};
const payOf=k=>PAYS[k]||PAYS.cu;
const crc16=s=>{let c=0xFFFF;for(let i=0;i<s.length;i++){c^=s.charCodeAt(i)<<8;for(let j=0;j<8;j++)c=c&0x8000?((c<<1)^0x1021)&0xFFFF:(c<<1)&0xFFFF}return c.toString(16).toUpperCase().padStart(4,'0')};
/* chuỗi VietQR: amount>0 thì là mã động có sẵn số tiền, memo là nội dung chuyển khoản (chữ không dấu, số, dấu cách) */
function vietqr(amount,memo,pay){const PY=pay||PAY,tl=(t,v)=>t+String(v.length).padStart(2,'0')+v,
 acc=tl('00','A000000727')+tl('01',tl('00',PY.bin)+tl('01',PY.acc))+tl('02','QRIBFTTA'),a=Math.round(+amount||0),
 p=tl('00','01')+tl('01',a>0?'12':'11')+tl('38',acc)+tl('53','704')+(a>0?tl('54',String(a)):'')+tl('58','VN')+(memo?tl('62',tl('08',memo)):'')+'6304';
 return p+crc16(p)}
async function hdQrImg(amount,memo,pay){await loadLib(typeof window.GB_QR==='string'?window.GB_QR:new URL('vendor/qrcode-generator/qrcode.js',document.baseURI).href);   /* window.GB_QR đổi đường dẫn khi thử */
 const q=qrcode(0,'M');q.addData(vietqr(amount,memo,pay));q.make();return q.createDataURL(5,2)}
const hdSlug=s=>s.normalize('NFD').replace(/[̀-ͯ]/g,'').replace(/đ/g,'d').replace(/Đ/g,'D').replace(/[^A-Za-z0-9]+/g,'-').replace(/^-|-$/g,'');
ACT.hdopen=v=>{if(!hdCan(v))return false;S.modal={t:'hd',id:v,m:CM,pv:'pdf',pay:'cu',o:{f:true,l:true,q:true}}};
CHG.hdp=v=>{if(S.modal&&S.modal.t==='hd'&&PAYS[v]){S.modal.pay=v;S.modal.qr='';S.modal.qrk=null}};
CHG.hdm=v=>{if(S.modal&&S.modal.t==='hd'&&(hdMonths().includes(v)||(v==='win'&&hdWinMs(kidBy(S.modal.id)).length))){S.modal.m=v;S.modal.qr='';S.modal.qrk=null}};
/* Cảnh báo cho người lập phiếu (chỉ tt, vp; không nằm trong phiếu, PDF, ảnh hay màn hình phụ huynh): phí dư đang trừ lệch số tính theo điểm danh tháng trước */
const hdWarn=(k,m)=>{if(!canMoney())return'';const pm=sm(m,-1),sp=surplusPrev(k,m);if(k.st!=='dang'&&!sp.posted)return'';const live=Math.round(settle(k,pm).refund||0),cur=Math.round(sp.amt||0);if(cur===live)return'';
 const why=sp.man?'do Trung tâm nhập tay':(sp.posted?'đã ghi vào công nợ trước đó':'');
 return`<div role="alert" id="hd-warn" style="margin-bottom:12px;padding:9px 12px;border:1px solid #d33;border-radius:8px;background:#fdecea;color:#b3261e;font-size:13px;font-weight:600">⚠ Phí dư ${mLow(pm)} trên phiếu đang là ${fmt(cur)}${why?' ('+why+')':''}, nhưng theo điểm danh ${mLow(pm)} phải là ${fmt(live)} (chênh ${fmt(Math.abs(live-cur))}). Hãy kiểm tra cột "Trừ phí dư tháng trước" ở Học phí học sinh${sp.man?' (bấm "Về tự động" nếu muốn dùng số tính theo điểm danh)':''}${sp.posted&&!sp.man?', ghi lại khoản hoàn (Điểm danh → Ghi khoản hoàn) rồi lập phiếu':''} trước khi gửi phụ huynh. Dòng này chỉ hiện ở đây, không in trên phiếu.</div>`};
MODALS.hd=()=>{const id=S.modal.id,k=kidBy(id);if(!k||!hdCan(id)){S.modal=null;return''}
 const md=S.modal;if(!md.o)md.o={f:true,l:true,q:true};if(!md.pv)md.pv='pdf';if(!PAYS[md.pay])md.pay='cu';const o=md.o;
 const ck=(c,t)=>`<label style="display:flex;gap:8px;align-items:center;margin:4px 0"><input type="checkbox" id="hd-${c}" data-c="hdo" data-v="${c}" ${o[c]?'checked':''}> ${t}</label>`;
 const img=md.pv==='img',none=!o.f&&!o.l&&!o.q;
 if(o.q&&md.qrk!==md.m+'|'+md.pay){md.qrk=md.m+'|'+md.pay;const m0=md.m,p0=md.pay;hdQrImg(hdLeft(k,m0),hdMemo(k,m0),payOf(p0)).then(u=>{if(S.modal===md&&md.m===m0&&md.pay===p0){md.qr=u;render()}}).catch(()=>{if(S.modal===md){md.qr='';md.qrk=null;toast('Không tạo được mã QR, hãy kiểm tra kết nối mạng')}})}
 const body=none?'<div class="mu sm" style="padding:30px;text-align:center">Hãy chọn ít nhất một phần để xem trước.</div>':`<div id="hd-pi" style="${PDF_BOX_CSS.replace(/"/g,"'")};transform-origin:0 0;position:absolute;left:0;top:0;box-sizing:content-box">${pdfHead()}${hdHtml(k,md.m,{f:o.f,l:o.l,qr:o.q?(md.qr||''):'',pay:md.pay,compact:img})}</div>`;
 setTimeout(hdFit,0);
 return mdl('Phiếu thu học phí · '+k.n,`<p class="sm mu" style="margin-bottom:10px">Xem trước nội dung phiếu thu ngay bên dưới. Khi đúng ý, bấm Xuất PDF hoặc Xuất ảnh (PNG) để tải về gửi phụ huynh qua Zalo. Cần có mạng khi tạo tệp.</p>
 ${hdWarn(k,hdMs(k,md.m)[0])}<div style="display:flex;gap:16px;flex-wrap:wrap;align-items:flex-start">
 <div style="flex:1 1 250px;min-width:230px">
 <div><label for="hd-m">Tháng</label><select id="hd-m" data-c="hdm">${opts(hdOpts(k),md.m)}</select></div>
 ${canMoney()?`<div><label for="hd-p">Tài khoản nhận tiền (in trên phiếu và mã QR)</label><select id="hd-p" data-c="hdp">${opts(Object.keys(PAYS).map(x=>[x,PAYS[x].lb+' · '+PAYS[x].acc]),md.pay)}</select></div>`:''}<div style="margin:10px 0">${ck('f','Học phí của tháng (thời gian, chi tiết phí dư, đã đóng, còn phải đóng)')}${ck('q','Mã QR chuyển khoản (có sẵn số tiền còn phải đóng)')}${ck('l','Lịch học cả tháng (dạng lịch, mỗi ô một ngày)')}</div>
 <div class="seg" style="display:flex;gap:6px;margin-bottom:10px"><button class="btn s ${img?'':'p'}" type="button" data-a="hdpv" data-v="pdf" aria-pressed="${!img}">Xem dạng PDF</button><button class="btn s ${img?'p':''}" type="button" data-a="hdpv" data-v="img" aria-pressed="${img}">Xem dạng ảnh (1 trang)</button></div>
 <div class="acts" style="justify-content:flex-start;flex-wrap:wrap"><button class="btn p" type="button" data-a="hdpdf">Xuất PDF</button><button class="btn p" type="button" data-a="hdimg">Xuất ảnh (PNG)</button><button class="btn" type="button" data-a="mx">Đóng</button></div></div>
 <div style="flex:2 1 340px;min-width:280px"><div id="hd-pv" aria-label="Xem trước phiếu thu" style="position:relative;overflow:hidden;border:1px solid var(--bd);border-radius:8px;background:#fff;box-shadow:0 1px 6px rgba(0,0,0,.12);width:100%;height:300px">${body}</div>
 <div class="sm mu" style="margin-top:6px">${img?'Dạng ảnh: gói trong đúng một trang tỉ lệ A4, nội dung dài sẽ thu nhỏ vừa khung.':'Dạng PDF: nội dung dài sẽ tự chia sang các trang tiếp theo khi tải về.'}</div></div></div>`,true)};
/* thu phóng khung xem trước vừa chiều rộng; dạng ảnh thì khung đúng tỉ lệ A4 và nội dung thu nhỏ vừa một trang */
function hdFit(){const f=$q('#hd-pv'),i=$q('#hd-pi');if(!f||!i||!S.modal||S.modal.t!=='hd')return;
 const fw=f.clientWidth,iw=i.offsetWidth,sc=fw/iw,ih=i.offsetHeight;
 if(S.modal.pv==='img'){const fh=Math.round(fw*841.89/595.28),k=Math.min(sc,fh/ih);f.style.height=fh+'px';i.style.transform='translateX('+Math.round((fw-iw*k)/2)+'px) scale('+k+')'}
 else{f.style.height=Math.round(ih*sc)+'px';i.style.transform='scale('+sc+')'}}
ACT.hdpv=v=>{if(S.modal&&S.modal.t==='hd')S.modal.pv=v==='img'?'img':'pdf'};
CHG.hdo=(v,t)=>{const md=S.modal,c=t.dataset.v;if(md&&md.t==='hd'&&md.o&&'flq'.includes(c))md.o[c]=!!t.checked};
/* các số của phiếu thu tháng m (dùng cả cho mã QR) */
const hdLeft=(k,m)=>hdMs(k,m).reduce((a,x)=>{const f=monthFee(k,x);return a+Math.max(0,f.due-f.paid)},0);
const hdMemo=(k,m)=>kcode(k).split('-')[0]+' HP '+hdMs(k,m).map(x=>'T'+x.slice(5)+' '+x.slice(0,4)).join(' ');
/* khối HTML của phiếu thu; opt={f,l,qr} chọn phần cần in, qr là ảnh mã QR (data URL) hoặc '' */
function hdHtml(k,m,opt){
 const mo=m,ms=hdMs(k,mo),multi=ms.length>1,fl=ms.map(x=>monthFee(k,x)),sumF=c=>fl.reduce((a,x)=>a+(x[c]||0),0);m=ms[0];
 const f=multi?{fee:sumF('fee'),xtra:sumF('xtra'),xitems:[].concat(...fl.map(x=>x.xitems)),no:sumF('no'),nitems:[].concat(...fl.map(x=>x.nitems)),sur:sumF('sur'),due:sumF('due'),paid:sumF('paid')}:fl[0],
  b=multi?{closed:[].concat(...ms.map(x=>feeBreak(k,x).closed))}:feeBreak(k,m),xs=[].concat(...ms.map(x=>schedF(k,x))),pm=sm(m,-1),first=m+'-01',last=addD(sm(ms[ms.length-1],1)+'-01',-1),
  from=k.fs&&k.fs>first?k.fs:first,to=k.fe&&k.fe<last?k.fe:last,left=multi?hdLeft(k,mo):Math.max(0,f.due-f.paid),
  th='style="text-align:left;padding:5px 8px;border-bottom:2px solid #e2d8c5;background:#faf6ea;font-size:12px"',thr='style="text-align:right;padding:5px 8px;border-bottom:2px solid #e2d8c5;background:#faf6ea;font-size:12px"',
  td='style="padding:5px 8px;border-bottom:1px solid #eee6d3;font-size:12px"',tr='style="padding:5px 8px;border-bottom:1px solid #eee6d3;text-align:right;white-space:nowrap;font-size:12px"',
  rng=(a,c)=>a&&c?(a===c?vdm(a):vdm(a)+' – '+vdm(c)):'',h2=t=>`<h3 style="margin:16px 0 6px;font:700 14px 'Baloo 2','Be Vietnam Pro',sans-serif;color:#c8372b">${t}</h3>`;
 let o=`<h2 style="margin:0 0 6px;font:700 18px 'Baloo 2','Be Vietnam Pro',sans-serif;text-align:center">PHIẾU THU HỌC PHÍ ${multi?'TỪ '+vd(from)+' ĐẾN '+vd(to):mLabel(m).toUpperCase()}</h2>
 <table style="width:100%;border-collapse:collapse;margin-bottom:4px"><tbody><tr><td ${td}>Học sinh: <b>${esc(k.n)}</b> · Mã ${esc(kcode(k))}</td><td ${td}>Chương trình: ${esc(progShort(k))}</td></tr><tr><td ${td}>Phụ huynh: ${esc(k.pn||'')}</td><td ${td}>Thời gian: từ <b>${vd(from)}</b> đến <b>${vd(to)}</b></td></tr><tr><td ${td} colspan="2">Ngày lập phiếu: ${vd(TODAY)}</td></tr></tbody></table>`;
 if(opt.f){
  const bx=xs.filter(x=>x.kind==='bt'&&!x.xtra),s1=xs.filter(x=>x.kind==='11'&&!x.inc),bt=bx.length*kidBt(k),s11=s1.reduce((a,x)=>a+feeSlot(k,x.sid),0),adj=f.fee-bt-s11,
   gr=s11Groups(k,xs),ds=a=>a.map(x=>x.d).sort(),
   row=(l,t,n,u,v,c)=>`<tr><td ${td}>${l}</td><td ${td}>${t||''}</td><td ${tr}>${n||''}</td><td ${tr}>${u||''}</td><td ${tr}${c?` class="${c}"`:''}>${v}</td></tr>`;
  o+=h2('Học phí')+`<table style="width:100%;border-collapse:collapse"><thead><tr><th ${th}>Khoản</th><th ${th}>Thời gian (từ … đến …)</th><th ${thr}>Số lượng</th><th ${thr}>Đơn giá</th><th ${thr}>Thành tiền</th></tr></thead><tbody>
  ${bx.length?row('Bán trú (đã gồm 1 ca 1-1 mỗi ngày)',rng(ds(bx)[0],ds(bx).pop()),bx.length+' ngày',fmt(kidBt(k)),fmt(bt)):''}
  ${gr.map(g=>row(esc(g.name)+(g.days?' ('+g.days+')':''),rng(g.dates[0],g.dates[g.dates.length-1]),g.n+' buổi',fmt(g.unit),fmt(g.amt))).join('')}
  ${adj?row('Điều chỉnh theo thỏa thuận',rng(from,to),'','',(adj<0?'-':'+')+fmt(Math.abs(adj))):''}
  <tr><td ${td} colspan="4"><b>Học phí ${multi?vd(from)+' – '+vd(to):mLow(m)}</b></td><td ${tr}><b>${fmt(f.fee)}</b></td></tr>
  ${f.xtra?row('Học đột xuất'+(multi?'':' '+mLow(pm)),f.xitems.map(i=>vdm(i.d)).join(', '),f.xitems.length+' ngày','','+'+fmt(f.xtra)):''}
  ${f.nitems.map(e=>row('Phí nợ',esc(e.note||''),'','','+'+fmt(e.amt))).join('')}
  ${f.sur?row('Trừ phí dư'+(multi?'':' '+mLow(pm))+' (chi tiết ở dưới)',multi?'':rng(pm+'-01',addD(m+'-01',-1)),'','','-'+fmt(f.sur),'ok'):''}
  <tr><td ${td} colspan="4"><b>Phải đóng</b></td><td ${tr}><b>${fmt(f.due)}</b></td></tr>
  ${f.paid?row('Đã đóng','','','','-'+fmt(f.paid)):''}
  <tr><td ${td} colspan="4" style="padding:7px 8px;background:#fdf3c4;font-size:12px"><b>CÒN PHẢI ĐÓNG</b></td><td ${tr} style="padding:7px 8px;text-align:right;background:#fdf3c4"><b style="font-size:15px">${fmt(left)}</b></td></tr></tbody></table>
  ${b.closed.length?`<p style="margin:6px 0 0;font-size:12px;color:#6b5f50">Đã trừ ${b.closed.length} ngày Trung tâm nghỉ: ${b.closed.map(x=>vdm(x.d)+' ('+esc(x.n)+')').join(', ')}.</p>`:''}
`;
  /* chi tiết phí dư tháng trước: từng ngày nghỉ P, KP, nhập viện, Trung tâm nghỉ, học bù và số công tính phí */
  const surH=(m,f)=>{const pm=sm(m,-1);let o='';if(f.sur>0||(k.st==='dang'&&sched(k,pm).length)){
   const sp=surplusPrev(k,m),S1=settle(k,pm),LB={p:'Nghỉ có phép',kp:'Nghỉ không phép',tt:'Trung tâm / giáo viên nghỉ',bv:'Nhập viện có giấy',hol:'Trừ ngày lễ / Trung tâm nghỉ, học phí đã đóng gồm các ngày này'},
    bus=DB.lich.filter(l=>l.type==='bu'&&l.hs===k.id&&l.date.slice(0,7)===pm&&DB.att[attKey(l.date,l.id,k.id)]==='cm').sort((a,c)=>a.date<c.date?-1:1),
    cong=r=>{const t=r.rf+r.ls;return r.kind==='hol'?'':(t>0?Math.round(r.rf/t*100)+'% / buổi':'0% / buổi')},
    mkTx=r=>{const mk=r.sid&&makeupFor(k.id,r.d,r.sid);return mk?' · đã thỏa thuận học bù'+(mk.pick&&(mk.pick.date||mk.pick.d)?' ngày '+vdm(mk.pick.date||mk.pick.d):''):''},
    /* gom các hàng giống nhau chỉ khác ngày (cùng buổi/giờ, tình trạng, tỉ lệ, số tiền một buổi, thỏa thuận bù) thành một hàng: ngày liệt kê cách nhau dấu phẩy, số tiền là tổng */
    gomR=rows=>{const out=[],ix={};rows.forEach(r=>{if(r.kind==='hol'){out.push({r,ds:[],sum:r.rf||0});return}const key=[r.kind,r.slot||'',r.code,cong(r),r.rf||0,mkTx(r)].join('|');if(ix[key]!=null){const g=out[ix[key]];g.ds.push(r.d);g.sum+=r.rf||0}else{ix[key]=out.length;out.push({r,ds:[r.d],sum:r.rf||0})}});return out},
    sum=[S1.cm?S1.cm+' buổi có mặt':'',S1.p?S1.p+' nghỉ P':'',S1.kp?S1.kp+' nghỉ KP':'',S1.tt?S1.tt+' Trung tâm/GV nghỉ':'',S1.bv?S1.bv+' nhập viện':'',bus.length?bus.length+' buổi học bù':''].filter(Boolean).join(' · ');
   o+=h2('Chi tiết phí dư '+mLow(pm)+' (trừ vào học phí '+mLow(m)+')');
   if(sp.man)o+=`<p style="margin:0;font-size:12px">Trung tâm đã điều chỉnh số trừ phí dư: <b>${fmt(sp.amt)}</b>.</p>`;
   else{
    o+=(sum?`<p style="margin:0 0 6px;font-size:12px;color:#6b5f50">Tháng ${pm.slice(5)}: ${sum}.</p>`:'')
    +(S1.rows.length?`<table style="width:100%;border-collapse:collapse"><thead><tr><th ${th}>Ngày</th><th ${th}>Buổi</th><th ${th}>Tình trạng</th><th ${thr}>Phí hoàn lại</th><th ${thr}>Số tiền hoàn</th></tr></thead><tbody>${gomR(S1.rows).map(g=>{const r=g.r;return r.kind==='hol'&&r.items&&r.items.length?r.items.map(it=>`<tr><td ${td}>${vdm(it.d)}</td><td ${td}>Cả ngày</td><td ${td}><b>${esc(HOLK[it.k]||HOLK.le)}${it.n?': '+esc(it.n):''}</b></td><td ${tr}></td><td ${tr}>${fmt(it.amt)}</td></tr>`).join(''):`<tr><td ${td}>${r.kind==='hol'?'—':g.ds.map(vdm).join(', ')}</td><td ${td}>${r.kind==='hol'?'':(r.kind==='bt'?'Bán trú':'1-1 '+esc(slotLb(r.slot||'')))}</td><td ${td}>${r.kind==='hol'?LB.hol:(LB[r.code]||'')}${mkTx(r)}${g.ds.length>1?' · <b>'+g.ds.length+' buổi</b>':''}</td><td ${tr}>${cong(r)}</td><td ${tr}>${g.sum?fmt(g.sum):'0 ₫'}</td></tr>`}).join('')}${sp.amt-S1.refund>0&&!S1.stop?`<tr><td ${td} colspan="4">Điều chỉnh khác do Trung tâm ghi</td><td ${tr}>${fmt(sp.amt-S1.refund)}</td></tr>`:''}<tr><td ${td} colspan="4"><b>Tổng phí dư trừ vào học phí ${mLow(m)}</b></td><td ${tr}><b>${fmt(sp.amt)}</b></td></tr></tbody></table>`:`<p style="margin:0;font-size:12px">Tháng ${pm.slice(5)} bé không có buổi nghỉ phát sinh phí dư.</p>`)
    +(bus.length?`<p style="margin:6px 0 0;font-size:12px;color:#6b5f50">Học bù đã học: ${bus.map(l=>vdm(l.date)+' '+esc(slotLb(l.slot))).join(', ')}.</p>`:'')}}return o};
  o+=ms.map((x,i)=>surH(x,fl[i])).join('')}
 if(opt.qr){
  const memo=hdMemo(k,mo),PY=payOf(opt.pay);
  o+=`<div class="nb" style="display:flex;gap:14px;align-items:center;margin-top:14px;padding:10px 12px;border:1px solid #e2d8c5;border-radius:8px;background:#fffdf6"><img src="${opt.qr}" style="width:150px;height:150px;flex:none" alt="Mã QR chuyển khoản">
  <div style="font-size:12px;line-height:1.6"><div style="font:700 13px 'Baloo 2','Be Vietnam Pro',sans-serif;color:#c8372b">THANH TOÁN BẰNG CHUYỂN KHOẢN</div><div>Quét mã QR bằng ứng dụng ngân hàng (có sẵn số tiền và nội dung).</div><div>Chủ tài khoản: <b>${esc(PY.name)}</b></div><div>Số tài khoản: <b>${PY.acc}</b></div><div>${esc(PY.bank)}</div>${left>0?`<div>Số tiền: <b>${fmt(left)}</b></div>`:''}<div>Nội dung chuyển khoản: <b>${esc(memo)}</b></div></div></div>`}
 if(opt.l){
  /* lịch tháng dạng lưới tuần (T2 đến CN), mỗi ô một ngày: chỉ dùng kiểu trực tiếp để html2canvas vẽ đúng */
  const closed={};ms.forEach(x=>holIn(x).forEach(x=>{closed[x.d]=x.n||'Nghỉ'}));const by={};xs.forEach(x=>{(by[x.d]=by[x.d]||[]).push(x)});
  const cn=['T2','T3','T4','T5','T6','T7','CN'],
   chip=(t,s,bg,fg)=>opt.compact?`<div style="margin-top:2px;padding:1px 3px;border-radius:4px;background:${bg};color:${fg};font-size:9px;line-height:1.2"><b>${t}</b></div>`:`<div style="margin-top:3px;padding:2px 4px;border-radius:5px;background:${bg};color:${fg};font-size:10px;line-height:1.25"><b>${t}</b>${s?`<div style="font-size:9px;opacity:.85">${s}</div>`:''}</div>`,
   cell=d=>{if(d<first||d>last)return`<td style="border:1px solid #e2d8c5;background:#faf8f2"></td>`;
    const w=dow(d),cl=closed[d],it=(by[d]||[]).slice().sort((a,c)=>a.kind==='bt'?-1:c.kind==='bt'?1:tmin(a.slot)-tmin(c.slot));
    const inner=cl?chip('Nghỉ',esc(cl),'#fff1cc','#8a5a00'):it.map(x=>{const l=DB.lich.find(y=>y.id===x.sid);
     if(x.kind==='bt')return chip('Bán trú',BTLB+(x.xtra?' · đột xuất':''),'#d9f0f2','#03464c');
     const g=l?effGv(l,x.d):'',sl=effSlot(l||{slot:x.slot},x.d);
     return chip((x.kind==='bu'?'Học bù ':'1-1 ')+slotLb(sl),g?esc(given(sn(g))):'','#e5f4e9','#1e5a37')}).join('');
    return`<td style="border:1px solid #e2d8c5;vertical-align:top;padding:3px;height:${opt.compact?40:64}px;${w===0?'background:#fdf6f4;':''}"><div style="font-size:11px;font-weight:700;color:${w===0?'#c8372b':'#6b5f50'}">${+d.slice(8)}</div>${inner}</td>`},
   weeks=[];for(let d=monOf(first);d<=last;d=addD(d,7))weeks.push(d);
  const nBt=xs.filter(x=>x.kind==='bt').length,n11=xs.filter(x=>x.kind!=='bt').length;
  o+=h2('Lịch học '+(multi?vd(from)+' – '+vd(to):mLow(m)))+`<table style="width:100%;border-collapse:collapse;table-layout:fixed"><thead><tr>${cn.map(c=>`<th style="border:1px solid #e2d8c5;background:#faf6ea;padding:4px;font-size:11px">${c}</th>`).join('')}</tr></thead><tbody>${weeks.map(w=>`<tr>${[0,1,2,3,4,5,6].map(i=>cell(addD(w,i))).join('')}</tr>`).join('')}</tbody></table>
  <p style="margin:6px 0 0;font-size:12px;color:#6b5f50"><span style="display:inline-block;width:10px;height:10px;background:#d9f0f2;border-radius:2px"></span> Bán trú <span style="display:inline-block;width:10px;height:10px;background:#e5f4e9;border-radius:2px;margin-left:6px"></span> Can thiệp 1-1 <span style="display:inline-block;width:10px;height:10px;background:#fff1cc;border-radius:2px;margin-left:6px"></span> Trung tâm nghỉ</p>`}
 return o+`<p style="margin-top:14px;font-size:11px;color:#6b5f50">Mọi thắc mắc xin liên hệ Trung tâm. Phiếu thu tạo từ hệ thống quản lý, số liệu theo lịch học và điểm danh tại ngày lập.</p>`}
/* đọc các ô chọn ngay (đồng bộ) rồi tạo PDF ở nền: trả false để không vẽ lại hộp làm mất lựa chọn */
async function hdRun(id,m,o,img){const k=kidBy(id);if(!k)return;
 try{if(o.q){const left=hdLeft(k,m);o.qr=await hdQrImg(left,hdMemo(k,m),payOf(o.pay))}}catch(e){toast('Không tạo được mã QR, hãy kiểm tra kết nối mạng');return}
 const ms=hdMs(k,m),nm='phieu-thu-hoc-phi-'+hdSlug(k.n)+'-'+(ms.length>1?ms[0]+'-den-'+ms[ms.length-1]:m);await(img?exportImage(nm+'.png',hdHtml(k,m,Object.assign({},o,{compact:true}))):exportPDF(nm+'.pdf',hdHtml(k,m,o)))}
const hdGo=img=>{const md=S.modal;if(!md||md.t!=='hd'||!hdCan(md.id))return false;const o={f:md.o.f,l:md.o.l,q:md.o.q,pay:md.pay};
 if(!o.f&&!o.l&&!o.q){toast('Hãy chọn ít nhất một phần để xuất');return false}
 hdRun(md.id,md.m,o,img);return false};
ACT.hdpdf=()=>hdGo(false);ACT.hdimg=()=>hdGo(true);
/* --- góc nhìn phụ huynh --- */
/* thẻ phí cọc cho phụ huynh: chỉ số tiền cọc của bé mình và trạng thái (đang giữ hay đã hoàn) */
const depParent=k=>{const d=depOf(k);if(!(d.a>0))return'';
 return`<div class="card kpi" style="grid-column:1/-1"><div class="mu sm">Phí cọc</div><div class="big">${fmt(d.a)}</div><div class="sm">${d.r?tg('Đã hoàn tiền cọc ngày '+vd(d.r),'ok'):tg('Trung tâm đang giữ','wa')}</div>${d.r?'':'<div class="sm mu" style="margin-top:4px">Cọc được hoàn sau khi bé ngưng học và đã đóng đủ học phí.</div>'}</div>`};
function hpParent(){const ks=myKids();
 return head('Học phí của bé','Học phí từng tháng, khoản đã đóng và phí dư trừ vào tháng sau')+ks.map(k=>{const f=monthFee(k,CM),rs=ledgerRows(k.id).reverse().slice(0,12);
  return`<div class="card"><div class="top" style="align-items:center"><h2>${esc(k.n)}</h2><button class="btn s" data-a="hdopen" data-v="${k.id}">Xuất phiếu thu PDF</button></div><div class="grid"><div class="card kpi"><div class="mu sm">Học phí ${mLabel(CM)}</div><div class="big">${fmt(f.fee)}</div><div class="sm mu">${esc(progShort(k))}</div></div>${f.xtra?`<div class="card kpi"><div class="mu sm">Học đột xuất tháng trước</div><div class="big">+${fmt(f.xtra)}</div><div class="sm mu">${esc(f.xitems.map(i=>vdm(i.d)).join(', '))}</div></div>`:''}${f.sur?`<div class="card kpi"><div class="mu sm">Trừ phí dư tháng trước</div><div class="big ok">-${fmt(f.sur)}</div></div>`:''}<div class="card kpi"><div class="mu sm">Phải đóng ${mLow(CM)}</div><div class="big">${fmt(f.due)}</div><div class="sm mu">${f.paid?'Đã đóng '+fmt(f.paid):'Chưa ghi nhận khoản đóng'}</div></div>${depParent(k)}</div>`
  +tbl(['Ngày','Nội dung','>Số tiền'],rs.map(({e})=>`<tr><td class="nw">${vd(e.date)}</td><td>${tg(LGK[e.kind][0],LGK[e.kind][1])} ${esc(e.note)}</td><td class="r nw">${LGK[e.kind][2]>0?'':'-'}${fnum(e.amt)}</td></tr>`).join(''),'Chưa có giao dịch.')+`<p class="sm mu" style="margin-top:8px">Học phí đóng từ đầu tháng và đóng nguyên tháng. Phí dư (nghỉ có phép, Trung tâm nghỉ, học phí đã đóng cho ngày nghỉ lễ) được trừ vào học phí tháng sau. Xem chi tiết từng buổi nghỉ ở mục Cổng phụ huynh.</p></div>`+feeNextCard(k)}).join('')||'<div class="card"><p class="empty">Chưa có bé nào gắn với tài khoản này.</p></div>'}

/* --- Thời gian tính phí riêng của bé: bé vào học giữa tháng, hoặc ngừng tính phí giữa tháng ---
   Lưu ở hồ sơ bé: k.sd (ngày bắt đầu đi học), k.fs (tính từ ngày), k.fe (tính đến hết ngày); xem feeOn, schedF ở p04-domain.js */
ACT.kfwopen=v=>{if(!canMoney())return false;S.modal={t:'kfw',id:v,err:''}};
ACT.kfwsd=()=>{const sd=$q('#kf-sd'),fs=$q('#kf-fs');if(sd&&fs&&sd.value)fs.value=sd.value;return false};
ACT.kfwclr=v=>{const k=kidBy(v);if(!k||!canMoney())return false;delete k.fs;delete k.fe;S.modal=null;toast('Đã bỏ thời gian tính phí riêng: tính như cũ (từ đầu tháng nhập học)')};
MODALS.kfw=()=>{const id=S.modal.id,k=kidBy(id);if(!k||!canMoney()||!canKid(id)){S.modal=null;return''}
 const rows=[sm(CM,-1),CM,sm(CM,1)].map(m=>{const full=invoice(k,m,true),cur=invoice(k,m),st=DB.lg.filter(e=>e.hs===k.id&&e.kind==='hp'&&e.m===m);
  return`<tr><td class="nw">${mLabel(m)}</td><td class="r nw">${fnum(full)}</td><td class="r nw"><b>${fnum(cur)}</b></td><td class="r nw">${st.length?fnum(st.reduce((a,e)=>a+e.amt,0)):'<span class="mu">Chưa lập</span>'}</td></tr>`}).join('');
 return mdl('Thời gian tính phí · '+k.n,`<p class="sm mu" style="margin-bottom:10px">Dùng khi bé vào học giữa tháng hoặc nghỉ giữa tháng: chỉ các buổi trong khoảng này mới tính học phí. Để trống thì tính như cũ (từ đầu tháng nhập học, đến khi bé ngưng can thiệp). Lịch học và điểm danh không đổi.</p>
 <form id="kfwf" class="f"><div class="f2"><div><label for="kf-sd">Ngày bắt đầu đi học (nhập học)</label><input id="kf-sd" name="sd" type="date" value="${esc(k.sd||'')}" required></div><div></div></div>
 <div class="f2"><div><label for="kf-fs">Tính phí từ ngày</label><input id="kf-fs" name="fs" type="date" value="${esc(k.fs||'')}"></div><div><label for="kf-fe">Tính phí đến hết ngày</label><input id="kf-fe" name="fe" type="date" value="${esc(k.fe||'')}"></div></div>
 <div class="acts"><button class="btn s" type="button" data-a="kfwsd">Tính từ ngày bắt đầu đi học</button>${hasFeeWin(k)?`<button class="btn s no" type="button" data-a="kfwclr" data-v="${k.id}">Bỏ thời gian tính phí riêng</button>`:''}</div>
 ${tbl(['Tháng','>Trọn tháng','>Theo khoảng tính phí','>Đã lập'],rows)}
 <p class="sm mu">Hóa đơn đã lập không tự đổi; sau khi lưu, hệ thống hỏi có cập nhật các hóa đơn bị ảnh hưởng không.</p>
 <div class="err" role="alert">${esc(S.modal.err||'')}</div><div class="acts" style="justify-content:flex-end"><button class="btn" type="button" data-a="mx">Hủy</button><button class="btn p" type="submit">Lưu</button></div></form>`)};
FORM.kfwf=f=>{if(!canMoney())return false;const k=kidBy(S.modal.id);if(!k)return false;
 const e=f.elements,iso=d=>/^\d{4}-\d{2}-\d{2}$/.test(d),sd=e.sd.value,fs=e.fs.value,fe=e.fe.value,fail=m=>{S.modal.err=m};
 if(!iso(sd))return fail('Hãy nhập ngày bắt đầu đi học.');
 if((fs&&!iso(fs))||(fe&&!iso(fe)))return fail('Ngày không hợp lệ.');
 if(fs&&fe&&fe<fs)return fail('Ngày kết thúc tính phí phải cùng ngày hoặc sau ngày bắt đầu tính phí.');
 const hp=DB.lg.filter(x=>x.hs===k.id&&x.kind==='hp'),months=[...new Set(hp.map(x=>x.m))],before={};
 months.forEach(m=>{before[m]=invoice(k,m)});
 k.sd=sd;if(fs)k.fs=fs;else delete k.fs;if(fe)k.fe=fe;else delete k.fe;
 /* chỉ gợi ý cập nhật hóa đơn được lập tự động theo cách tính cũ (một dòng, đúng bằng số tính cũ) mà nay đổi số */
 const diffs=months.map(m=>({m,e:hp.filter(x=>x.m===m),old:before[m],now:invoice(k,m)})).filter(x=>x.now!==x.old&&x.e.length===1&&x.e[0].amt===x.old);
 S.modal=null;
 if(!diffs.length){toast('Đã lưu thời gian tính phí của '+k.n);return}
 ask('Đã lưu thời gian tính phí của '+k.n+'. Có '+diffs.length+' hóa đơn đã lập theo cách tính cũ: '+diffs.map(x=>mLow(x.m)+' '+fmt(x.old)+' → '+fmt(x.now)).join('; ')+'. Cập nhật các hóa đơn này theo thời gian tính phí mới?',()=>{
  diffs.forEach(x=>{const en=x.e[0];if(x.now>0){en.amt=x.now;en.note=(en.note||'Học phí '+mLow(x.m))+' (tính phí '+(k.fs?'từ '+vd(k.fs):'')+(k.fs&&k.fe?' ':'')+(k.fe?'đến '+vd(k.fe):'')+')'}else DB.lg=DB.lg.filter(y=>y.id!==en.id)});
  toast('Đã cập nhật '+diffs.length+' hóa đơn');render()},'Cập nhật hóa đơn')};
