/* ===== 3b. Can thiệp cá nhân: kế hoạch mục tiêu, buổi can thiệp, ngân hàng mục tiêu ===== */
const trunc=(s,n)=>s.length>n?s.slice(0,n-1)+'…':s;
const domTag=(d,g)=>g&&isPlay(g)?`<span class="tag gy" title="Chơi (thuộc lĩnh vực ${esc(DM[d].n)})">Chơi</span>`:`<span class="tag gy" title="${esc(DM[d].n)}">${esc(DM[d].s)}</span>`;
const supTag=s=>`<span class="sp sp-${s}" title="${esc(SUP[s].n+': '+SUP[s].h)}">${esc(SUP[s].n)}</span>`;
/* Một dòng mục tiêu buổi có thể dùng nhiều mức hỗ trợ cùng lúc (i.sups, theo thứ tự SUPK); i.sup là mức cần hỗ trợ nhiều nhất (hệ số thấp nhất) để điểm và biểu đồ vẫn tính một mức như cũ */
const supsOf=i=>{const a=(Array.isArray(i.sups)&&i.sups.length?i.sups:[i.sup]).filter(s=>SUP[s]);return SUPK.filter(s=>a.includes(s))};
const supMain=a=>a.slice().sort((x,y)=>SUP[x].w-SUP[y].w)[0];
const supTags=i=>supsOf(i).map(supTag).join(' ');
const strip=tr=>`<span class="trs" role="img" aria-label="${trOk(tr)} lượt đúng trên ${trN(tr)} lượt">${tr.split('').map(c=>`<i class="${c==='V'?'tv':c==='X'?'tx':'to'}"></i>`).join('')}</span>`;
/* người phụ trách bé: các giáo viên 1-1 của bé (nhiều người, ngang nhau), nếu không có thì mọi giáo viên của lớp bán trú (ngang nhau) */
const kidGVs=k=>kTs(k).length?kTs(k):grTs(grBy(k.gr));
const kidGV=k=>kidGVs(k)[0]||'';
/* giáo viên sửa, xóa được buổi của bé mình dạy ở mọi ngày (không còn giới hạn 14 ngày) */
const canEditSess=s=>!!U&&canKidOn(s.k,s.date)&&(isLead()||(isGV()&&(s.by===U.id||kidGVs(kidBy(s.k)||{}).includes(U.id))));
const planBy=id=>DB.plans.find(p=>p.id===id);
/* Chỉ còn mục tiêu ngắn hạn (h:'n'); kế hoạch cũ h:'d' vẫn đọc được và hiện như mục tiêu ngắn hạn. sm: nội dung mục tiêu buổi theo SMART (tùy chọn) */
function addPlanItem(k,g,h,sm,from){if(DB.plans.some(p=>p.k===k&&p.g===g&&p.s!=='dat'))return false;const f=/^\d{4}-\d{2}-\d{2}$/.test(from||'')&&from<=addD(TODAY,365)?from:TODAY,o={id:'p'+uid(),k,g,h:'n',s:'dang',from:f,due:addD(f,HZ.n[2]),by:U?U.id:''};   /* from: ngày bắt đầu mục tiêu, chọn được mọi ngày */if(sm&&String(sm).trim())o.sm=String(sm).trim().slice(0,400);DB.plans.push(o);return o.id}

/* ---------- Kế hoạch mục tiêu của từng bé ---------- */
function planRow(p){const g=goalOf(p.g),m=masteryOf(p.k,p.g),lr=m.last,ready=m.ready&&p.s==='dang';
 const spark=m.rs.slice(-8).map(r=>{const sc=recSc(r);return`<i style="height:${Math.max(8,sc)}%" title="${sc}/100"></i>`}).join('');
 return`<div class="pl ${p.s==='dat'?'dn':''}"><div class="pl-m"><b>${esc(g?g.n:'(mục tiêu đã xóa)')}</b><div class="sm mu">${g?esc(g.t)+' · '+esc(gSrc(g))+(g.a?' · '+esc(g.a):''):''}</div>
 <div class="pl-t">${g?domTag(g.d,g):''} ${tg(PST[p.s][0],PST[p.s][1])}${ready?' '+tg('Đủ điều kiện đạt','ok'):''} <span class="sm mu">Từ ${vdm(p.from)} · hạn ${vdm(p.due)}${p.dt?' · đạt '+vdm(p.dt):''}</span></div>${g?gxHtml(g,'s',{open:1}):''}
 <label class="sm" for="pf-${p.id}" style="display:block;margin-top:8px"><b>Ngày bắt đầu mục tiêu</b></label><input id="pf-${p.id}" type="date" value="${esc(p.from||'')}" max="${addD(TODAY,365)}" data-c="plfrom" data-v="${p.id}" style="width:auto">
 <label class="sm" for="ma-${p.id}" style="display:block;margin-top:8px"><b>Mốc tuổi phát triển</b> <span class="mu">· phụ huynh chỉ thấy khi đã có mốc</span></label><select id="ma-${p.id}" data-c="plma" data-v="${p.id}" style="width:auto"><option value="" ${p.ma===undefined||p.ma===''?'selected':''}>${maAuto(p)!=null?'Theo ngân hàng mục tiêu ('+esc(maText(maAuto(p)))+')':'Chưa định (để trống)'}</option>${AGEB.map((a,i)=>`<option value="${i}" ${String(p.ma)===String(i)?'selected':''}>${esc(a[1])}</option>`).join('')}<option value="x" ${p.ma==='x'?'selected':''}>Không định mốc phát triển</option></select>
 <label class="sm" for="sm-${p.id}" style="display:block;margin-top:8px"><b>Nội dung mục tiêu buổi trị liệu (SMART)</b></label><textarea id="sm-${p.id}" rows="2" maxlength="400" data-c="plsm" data-v="${p.id}" placeholder="Cụ thể, đo lường được, khả thi, phù hợp, có thời hạn. Ví dụ: Trong buổi này, bé gọi tên đúng 5/10 đồ vật khi cô chỉ tranh." style="width:100%">${esc(p.sm||'')}</textarea></div>
 <div class="pl-r">${lr?`${supTag(lr.sup)} <b>${trPct(lr.tr)}%</b><span class="spk" aria-hidden="true">${spark}</span><span class="sm mu">${m.cnt} buổi</span>`:'<span class="sm mu">Chưa có số liệu</span>'}</div>
 <div class="pl-a">${p.s==='dang'?`<button class="btn s" data-a="plok" data-v="${p.id}">Đánh dấu đạt</button><button class="btn s" data-a="pltam" data-v="${p.id}">Tạm dừng</button>`:`<button class="btn s" data-a="plre" data-v="${p.id}">${p.s==='dat'?'Mở lại':'Tiếp tục'}</button>`}<button class="btn s no" data-a="pldel" data-v="${p.id}">Bỏ</button></div></div>`}
function hsPlan(k){const ps=kidPlans(k.id),done=ps.filter(p=>p.s==='dat'),tr=gtStaff(k),T=tr.T,ready=T.shorts.concat(T.longs).filter(n=>n.ready);
 const sug=done.filter(p=>p.dt&&p.dt>=addD(TODAY,-60)).map(p=>nextOf(p.g)).filter(g=>g&&!ps.some(q=>q.g===g.id)).slice(0,3);
 let h=`<div class="acts" style="margin-bottom:12px"><button class="btn p" data-a="pkopen" data-v="${k.id}">Chọn mục tiêu từ ngân hàng</button><button class="btn" data-a="senew" data-v="${k.id}">Ghi buổi can thiệp</button></div>`;
 if(ready.length)h+=`<div class="note" style="margin-bottom:12px"><b>${ready.length} mục tiêu đủ điều kiện đạt</b> (mọi mục tiêu con đã đạt: bé tự làm đúng từ 80% trở lên trong 3 buổi liên tiếp): ${ready.map(n=>esc(gName(n.p.g))).join('; ')}. Hãy kiểm tra rồi bấm “Đánh dấu đạt”.</div>`;
 h+=tr.html;
 if(sug.length)h+=`<div class="note" style="margin-top:12px"><b>Gợi ý mục tiêu kế tiếp</b> (liền sau mục tiêu vừa đạt trong ngân hàng mục tiêu)${sug.map(g=>`<div class="rw"><span>${esc(g.n)}<br><span class="sm mu">${esc(gSrc(g))}</span></span><button class="btn s p" data-a="plnext" data-v="${k.id}|${g.id}">Thêm vào kế hoạch</button></div>`).join('')}</div>`;
 return h}
const planBack=k=>{S.modal={t:'hs',id:k,tab:'kh'}};
ACT.plok=v=>{const p=planBy(v);if(p){p.s='dat';p.dt=TODAY;toast('Đã đánh dấu đạt: '+trunc(gName(p.g),40))}};
ACT.pltam=v=>{const p=planBy(v);if(p)p.s='tam'};
ACT.plre=v=>{const p=planBy(v);if(p){p.s='dang';delete p.dt}};
CHG.plfrom=(v,t)=>{const p=planBy(t.dataset.v);if(!p||!canKid(p.k)||!/^\d{4}-\d{2}-\d{2}$/.test(v||'')||v>addD(TODAY,365))return false;p.from=v;p.due=addD(v,HZ.n[2]);setTimeout(render,0);return false};   /* vẽ lại sau khi ô nhập mất tiêu điểm */
CHG.plma=(v,t)=>{const p=planBy(t.dataset.v);if(!p||!canKid(p.k))return false;if(v==='x')p.ma='x';else if(/^[0-7]$/.test(v||''))p.ma=+v;else delete p.ma;setTimeout(render,0);return false};
CHG.plsm=(v,t)=>{const p=planBy(t.dataset.v);if(!p||!canKid(p.k))return false;const x=String(v||'').trim().slice(0,400);if(x)p.sm=x;else delete p.sm;return false};
ACT.pldel=v=>{const p=planBy(v);if(!p)return false;ask('Bỏ mục tiêu “'+gName(p.g)+'” khỏi kế hoạch? Số liệu các buổi đã ghi vẫn được giữ lại.',()=>{DB.plans=DB.plans.filter(x=>x.id!==v);planBack(p.k)},'Bỏ')};
ACT.plnext=v=>{const [k,g]=v.split('|'),src=DB.plans.find(p=>p.k===k&&p.s==='dat'&&nextOf(p.g)&&nextOf(p.g).id===g);if(addPlanItem(k,g,'n',src&&src.sm||''))toast('Đã thêm vào kế hoạch ngắn hạn')};

/* ---------- Danh sách buổi can thiệp ---------- */
function sessCard(s,showKid){const k=kidBy(s.k),pl=s.st==='kh',rs=s.it.filter(i=>trN(i.tr)),pc=rs.length?Math.round(avg(rs.map(recSc))):null;
 return`<div class="sess"><div class="sess-h"><div><b>${DAYS[dow(s.date)]} ${vd(s.date)}</b>${showKid&&k?' · <b>'+esc(k.n)+'</b>':''} <span class="sm mu">· ${esc(given(sn(s.by)))}</span> ${pl?tg('Kế hoạch','y'):tg('Đã ghi','ok')}${pc!=null?' <span class="sm mu">chỉ số tự làm '+pc+'</span>':''}</div><div class="acts"><button class="btn s" data-a="sesview" data-v="${s.id}">Xem</button>${canEditSess(s)?`<button class="btn s ${pl?'p':''}" data-a="seedit" data-v="${s.id}">${pl?'Ghi kết quả':'Sửa'}</button>`:''}</div></div>
 <div class="sess-d">${(s.dom||[]).map(domTag).join(' ')}</div>
 <ul class="sess-i">${s.it.map(i=>`<li><span class="gn">${esc(i.sg?trunc(i.sg,120):gName(i.g))}</span>${i.sg?`<span class="sm mu"> · ${esc(trunc(gName(i.g),60))}</span>`:''} ${supTags(i)} ${trN(i.tr)?strip(i.tr)+' <b>'+trPct(i.tr)+'%</b>':'<span class="sm mu">chưa ghi kết quả</span>'}</li>`).join('')}</ul>
 ${s.note?`<p class="sm"><b>Nhận xét:</b> ${esc(s.note)}</p>`:''}${s.home?`<p class="sm"><b>Gợi ý ở nhà:</b> ${esc(s.home)}</p>`:''}</div>`}
function hsSess(k){const ss=sessOf(k.id,'','9999-12-31',true).reverse();
 return`<div class="acts" style="margin-bottom:12px"><button class="btn p" data-a="senew" data-v="${k.id}">Ghi buổi can thiệp</button><span class="sm mu">${ss.filter(s=>s.st==='xong').length} buổi đã ghi${ss.some(s=>s.st==='kh')?', '+ss.filter(s=>s.st==='kh').length+' buổi kế hoạch':''}</span></div>`+(ss.length?ss.slice(0,10).map(s=>sessCard(s,false)).join(''):'<p class="empty">Chưa có buổi can thiệp nào. Bấm “Ghi buổi can thiệp” để bắt đầu.</p>')+(ss.length>10?'<p class="sm mu">Hiển thị 10 buổi gần nhất.</p>':'')}
ACT.sesview=v=>{S.modal={t:'sev',id:v,back:S.modal&&S.modal.t==='hs'?S.modal:null}};
MODALS.sev=()=>{const s=DB.sess.find(x=>x.id===S.modal.id);if(!s||!canKidOn(s.k,s.date)){S.modal=null;return''}const k=kidBy(s.k),pl=s.st==='kh';
 return mdl('Buổi can thiệp · '+k.n,`<p class="mu sm" style="margin-bottom:10px">${DAYN[dow(s.date)]}, ${vd(s.date)} · Giáo viên ${esc(sn(s.by))} · ${pl?'Kế hoạch buổi, chưa ghi kết quả':'Đã ghi kết quả'}</p><div class="sess-d" style="margin-bottom:8px">${(s.dom||[]).map(domTag).join(' ')}</div>`
 +tbl(['Mục tiêu','Mức hỗ trợ','Kết quả','>Đúng','>Chỉ số tự làm'],s.it.map(i=>{const g=goalOf(i.g),sc=recSc(i);return`<tr><td>${i.sg?`<b>${esc(i.sg)}</b><br><span class="sm mu">Mục tiêu ngắn hạn: ${esc(g?g.n:'(mục tiêu đã xóa)')}</span>`:esc(g?g.n:'(mục tiêu đã xóa)')}<br><span class="sm mu">${g?esc(g.t)+' · '+esc(gSrc(g)):''}</span>${i.nt?`<br><span class="sm">Ghi chú: ${esc(i.nt)}</span>`:''}</td><td>${supTags(i)}</td><td>${trN(i.tr)?strip(i.tr):'<span class="sm mu">Chưa ghi</span>'}</td><td class="r nw">${trN(i.tr)?trOk(i.tr)+'/'+trN(i.tr)+' ('+trPct(i.tr)+'%)':'–'}</td><td class="r">${sc==null?'–':sc}</td></tr>`}).join(''))
 +(s.note?`<p style="margin-top:10px"><b>Nhận xét:</b> ${esc(s.note)}</p>`:'')+(s.home?`<p style="margin-top:6px"><b>Gợi ý luyện tập ở nhà:</b> ${esc(s.home)}</p>`:'')
 +`<div class="acts" style="margin-top:14px;justify-content:flex-end">${S.modal.back?'<button class="btn" data-a="sevback">Quay lại hồ sơ bé</button>':''}${canEditSess(s)?`<button class="btn no" data-a="sedel" data-v="${s.id}">Xóa buổi</button><button class="btn p" data-a="seedit" data-v="${s.id}">${pl?'Ghi kết quả':'Sửa buổi'}</button>`:''}</div>`,1)};
ACT.sevback=()=>{S.modal=S.modal.back||null};
ACT.sedel=v=>{const s=DB.sess.find(x=>x.id===v);if(!s||!canEditSess(s))return false;const back=S.modal.back||null;ask('Xóa buổi can thiệp ngày '+vd(s.date)+' của bé '+kn(s.k)+'? Số liệu của buổi này sẽ không còn trong biểu đồ tiến bộ.',()=>{DB.sess=DB.sess.filter(x=>x.id!==v);S.modal=back;toast('Đã xóa buổi can thiệp')},'Xóa')};

/* ---------- Biểu mẫu ghi buổi can thiệp (theo mẫu ghi dữ liệu của Trung tâm) ---------- */
function seStart(o){const k=kidBy(o.k);if(!k||!canKidOn(k.id,o.date)){toast('Bạn chưa có quyền ghi buổi can thiệp cho bé này');return false}
 const back=S.modal&&S.modal.t==='hs'?S.modal:null,ex=o.id?DB.sess.find(s=>s.id===o.id):DB.sess.find(s=>s.k===o.k&&s.date===o.date&&(isLead()||s.by===U.id));
 if(ex){S.modal={t:'se',id:ex.id,k:ex.k,date:ex.date,by:ex.by,dom:(ex.dom||[]).slice(),it:ex.it.map(i=>Object.assign({nt:''},i,{pl:sePlOf(ex.k,i)})),note:ex.note||'',home:ex.home||'',back};return}
 const m={t:'se',id:'',k:o.k,date:o.date,by:isGV()?U.id:(kidGV(k)||U.id),dom:[],it:[],note:'',home:'',back};
 const act=kidPlans(o.k,'dang'),pool=act,T=gtTree(o.k);
 pool.sort((a,b)=>(a.h<b.h?1:a.h>b.h?-1:0)||((lastRec(o.k,a.g)||{d:''}).d<(lastRec(o.k,b.g)||{d:''}).d?-1:1)).slice(0,3).forEach(p=>{const cr=seCarry(o.k,p.id,'',o.date);if(cr.length){cr.forEach(ci=>sePush(m,ci.g,p.id,ci));return}
  const nd=T.shorts.find(s=>s.p.id===p.id),op=nd?nd.gs.find(x=>x.st!=='dat'):null;seAddTo(m,[op?op.g:p.g],p.id)});
 S.modal=m}
/* pl: mã kế hoạch ngắn hạn mà dòng mục tiêu này thuộc về; bỏ trống thì lấy theo lần luyện trước hoặc kế hoạch có cùng mục tiêu */
function sePlOf(k,i){const p=i.pl?planBy(i.pl):null;if(p&&p.k===k)return p.id;const o=kidPlans(k).find(q=>q.g===i.g&&q.s!=='dat')||kidPlans(k).find(q=>q.g===i.g);return o?o.id:''}
/* Các dòng mục tiêu buổi (kèm SMART) của buổi gần nhất thuộc mục tiêu ngắn hạn pid: buổi mới tự điền lại, giáo viên không phải nhập lại từng ngày (kết quả 10 lượt để trống) */
function seCarry(kid,pid,exId,date){const p=pid?planBy(pid):null;if(!p)return[];
 const ss=DB.sess.filter(s=>s.k===kid&&s.id!==exId&&s.date<=date).sort((a,b)=>a.date<b.date?1:a.date>b.date?-1:0);
 for(const s of ss){const its=s.it.filter(i=>i.pl===pid||(!i.pl&&i.g===p.g));if(its.length)return its}
 return[]}
function sePush(m,g,pid,ci){const pp=pid?planBy(pid):null,lr=lastRec(m.k,g),sgv=((ci&&ci.sg)||(pp&&pp.sm)||'');   /* dòng cũ chưa có SMART thì lấy nội dung gợi ý của kế hoạch */
 if(m.it.some(i=>i.g===g&&(i.pl||'')===(pid||'')&&(i.sg||'')===sgv))return;
 const o={g,sup:ci?ci.sup:(lr?lr.sup:'GP'),tr:TR0,nt:'',sg:sgv,pl:pid};if(ci&&ci.sups&&ci.sups.length>1)o.sups=ci.sups.slice();m.it.push(o);const d=gDom(g);if(!m.dom.includes(d))m.dom.push(d)}
function seAddTo(m,ids,pl){ids.forEach(g=>{if(m.it.some(i=>i.g===g))return;const lr=lastRec(m.k,g),pid=pl!==undefined?pl:sePlOf(m.k,lr?{g,pl:lr.pl}:{g}),cr=seCarry(m.k,pid,m.id,m.date).filter(i=>i.g===g);
 if(cr.length)cr.forEach(ci=>sePush(m,g,pid,ci));else sePush(m,g,pid,null)})}
ACT.senew=v=>{const [k,d]=v.split('|');return seStart({k,date:d||(WD<=TODAY?WD:TODAY)})};
ACT.seedit=v=>{const s=DB.sess.find(x=>x.id===v);if(!s||!canEditSess(s)){toast('Bạn chưa thể sửa buổi này');return false}return seStart({k:s.k,id:s.id,date:s.date})};
ACT.seclose=()=>{S.modal=S.modal.back||null};
CHG.sef=(v,t)=>{S.modal[t.dataset.f]=v;return false};
CHG.sein=(v,t)=>{S.modal.it[+t.dataset.v].nt=v;return false};
CHG.sepl=(v,t)=>{const it=S.modal.it[+t.dataset.v],p=v?planBy(v):null;it.pl=v;if(p&&p.sm&&!(it.sg||'').trim())it.sg=p.sm};
CHG.sesg=(v,t)=>{S.modal.it[+t.dataset.v].sg=v;return false};
/* đổi mục tiêu ngắn hạn của cả nhóm (nhiều mục tiêu buổi cùng thuộc một mục tiêu ngắn hạn) */
CHG.segpl=(v,t)=>{const old=t.dataset.v,p=v?planBy(v):null;S.modal.it.forEach(it=>{if((it.pl||'')===old){it.pl=v;if(p&&p.sm&&!(it.sg||'').trim())it.sg=p.sm}})};
/* thêm một mục tiêu buổi trị liệu nữa (cùng mục tiêu ngắn hạn, cùng mục tiêu trong ngân hàng) vào sau dòng x */
ACT.sesub=v=>{const m=S.modal,x=+v,i=m.it[x];if(!i)return false;m.it.splice(x+1,0,{g:i.g,sup:i.sup,tr:TR0,nt:'',sg:'',pl:i.pl||''})};
ACT.sedom=v=>{const m=S.modal;m.dom=m.dom.includes(v)?m.dom.filter(x=>x!==v):m.dom.concat(v)};
ACT.seadd=v=>{seAddTo(S.modal,[v])};
ACT.serm=v=>{S.modal.it.splice(+v,1)};
ACT.sesup=v=>{const [x,s]=v.split('|'),it=S.modal.it[+x];let a=supsOf(it);a=a.includes(s)?a.filter(y=>y!==s):a.concat(s);if(!a.length)return false;   /* luôn giữ ít nhất một mức */
 a=SUPK.filter(y=>a.includes(y));it.sups=a;it.sup=supMain(a)};
/* chạm ô số N = bé đúng N lượt trên 10 (N dấu ✓, còn lại ✗); chạm lại đúng ô đó thì xóa kết quả; ô 0 = không đúng lượt nào */
ACT.setr=v=>{const [x,p]=v.split('|').map(Number),it=S.modal.it[x],n=p+1,nw='V'.repeat(n)+'X'.repeat(10-n);it.tr=it.tr===nw?TR0:nw};
ACT.setrc=v=>{S.modal.it[+v].tr=TR0};
ACT.sepick=v=>{const m=S.modal;S.modal={t:'gp',mode:'ses',k:m.k,back:m,f:{dom:v||'',src:'',head:'',age:'',q:''},sel:[],hz:'n',pl:'auto'};S.pg.gp=1};
const sePlOpts=(k,cur)=>[['','— Chưa gắn mục tiêu ngắn hạn —']].concat(kidPlans(k).filter(p=>p.s!=='dat'||p.id===cur).map(p=>[p.id,gName(p.g)]));
function seItem(i,x,n,p){const g=goalOf(i.g),tn=trN(i.tr),own=!p||p.g!==i.g;
 return`<div class="si"><div class="si-h"><div><span class="gt-k">Mục tiêu buổi trị liệu ${n}</span>${own?`<div class="sm" style="margin-top:2px"><b>${esc(g?g.n:'(mục tiêu đã xóa)')}</b> <span class="mu">· từ ngân hàng mục tiêu${g?' · '+esc(gSrc(g)):''}</span></div>`:''}</div><button class="btn s no" data-a="serm" data-v="${x}" aria-label="Bỏ mục tiêu buổi này">Bỏ</button></div>
 ${own&&g?gxHtml(g,'s',{open:1}):''}
 <label class="si-l" for="sg-${x}" style="display:block"><b>Nội dung mục tiêu buổi (SMART)</b> <span class="mu">· giáo viên tự viết</span></label><textarea id="sg-${x}" class="si-sg" rows="3" maxlength="400" data-c="sesg" data-v="${x}" placeholder="Giáo viên tự viết, theo SMART (cụ thể, đo lường được, khả thi, phù hợp, có thời hạn). Ví dụ: Trong buổi này, bé gọi tên đúng 5/10 đồ vật khi cô chỉ tranh." style="width:100%">${esc(i.sg||'')}</textarea>
 <div class="si-l">Mức hỗ trợ <span class="mu">· chọn được nhiều mức (bấm lại để bỏ)</span></div><div class="seg" role="group" aria-label="Mức hỗ trợ">${SUPK.map(s=>`<button type="button" class="sg sp-${s} ${supsOf(i).includes(s)?'on':''}" data-a="sesup" data-v="${x}|${s}" aria-pressed="${supsOf(i).includes(s)}" title="${esc(SUP[s].n+': '+SUP[s].h)}">${esc(SUP[s].a)}</button>`).join('')}</div>
 <div class="si-l">Kết quả 10 lượt <span class="mu">· chạm ô số N là bé đúng N lượt (N=2 là 20%, N=5 là 50%); chạm lại ô đó để xóa</span></div>
 <div class="trb" role="group" aria-label="Số lượt đúng trên 10 lượt"><button type="button" class="tb tb-o" data-a="setr" data-v="${x}|-1" aria-label="0 lượt đúng">0</button>${i.tr.split('').map((c,q)=>`<button type="button" class="tb tb-${c==='V'?'v':c==='X'?'x':'o'}" data-a="setr" data-v="${x}|${q}" aria-label="${q+1} lượt đúng trên 10 (${(q+1)*10}%)">${c==='V'?'✓':c==='X'?'✗':q+1}</button>`).join('')}</div>
 <div class="si-f"><span class="sm">${tn?`<b>${trOk(i.tr)}/${tn}</b> đúng · <b>${trPct(i.tr)}%</b> · ${esc(supsOf(i).map(q=>SUP[q].p).join(' + '))}`:'<span class="mu">Chưa ghi kết quả</span>'}</span>${tn?`<button class="btn s" data-a="setrc" data-v="${x}">Xóa kết quả</button>`:''}</div>
 <input class="sm" placeholder="Ghi chú riêng (không bắt buộc)" value="${esc(i.nt||'')}" data-c="sein" data-v="${x}" aria-label="Ghi chú"></div>`}
/* Lĩnh vực ⇒ mục tiêu ngắn hạn (chọn từ kế hoạch, lấy từ ngân hàng mục tiêu) ⇒ nhiều mục tiêu buổi trị liệu do giáo viên viết theo SMART */
/* Mục tiêu đã chọn ở các buổi trước: mỗi mục tiêu ngắn hạn đang luyện kèm các mục tiêu buổi (SMART) đã dùng, để bấm "Tiếp tục" thay vì tìm lại trong ngân hàng mục tiêu */
function sePrevRows(kid,pid,exId,date){const p=planBy(pid),seen=new Set(),out=[];
 DB.sess.filter(s=>s.k===kid&&s.id!==exId&&s.date<=date).sort((a,b)=>a.date<b.date?1:a.date>b.date?-1:0).forEach(s=>s.it.forEach(i=>{
  if(!(i.pl===pid||(!i.pl&&p&&i.g===p.g)))return;const key=i.g+'|'+(i.sg||'');if(seen.has(key))return;seen.add(key);
  const n=trN(i.tr);out.push({g:i.g,sg:i.sg||'',sup:i.sup,sups:i.sups,d:s.date,res:n?trOk(i.tr)+'/'+n:''})}));
 return out}
function sePrevPanel(m){const ps=kidPlans(m.k,'dang');if(!ps.length)return'';
 return`<div class="card" style="margin:10px 0"><h3 style="margin:0 0 4px">Mục tiêu đã chọn trước đây</h3><p class="sm mu" style="margin:0 0 8px">Bấm <b>Tiếp tục</b> để đưa lại vào buổi này, không cần vào ngân hàng mục tiêu tìm lại. Muốn đổi sang mục tiêu mới thì bấm “Chọn mục tiêu mới từ ngân hàng” bên dưới.</p>`
  +ps.map(p=>{const rows=sePrevRows(m.k,p.id,m.id,m.date),inUse=m.it.some(i=>(i.pl||'')===p.id),g=goalOf(p.g);
   return`<div class="se-pv" style="border-top:1px solid var(--bd);padding:8px 0"><div class="top" style="gap:8px;align-items:flex-start"><div><span class="gt-k">Mục tiêu ngắn hạn</span><b>${esc(g?g.n:'(mục tiêu đã xóa)')}</b></div>${inUse?tg('Đã có trong buổi','ok'):`<button class="btn s p" type="button" data-a="sepp" data-v="${p.id}">Tiếp tục mục tiêu này</button>`}</div>`
   +rows.map((r,x)=>{const used=m.it.some(i=>(i.pl||'')===p.id&&i.g===r.g&&(i.sg||'')===r.sg);
    return`<div class="rw" style="margin-top:4px"><span class="sm">${r.sg?esc(trunc(r.sg,140)):esc(gName(r.g))}<br><span class="mu">Gần nhất ${vd(r.d)}${r.res?' · '+r.res+' đúng':''}${r.sup&&SUP[r.sup]?' · '+esc(SUP[r.sup].a):''}</span></span>${used?tg('Đã chọn','ok'):`<button class="btn s" type="button" data-a="sepc" data-v="${p.id}|${x}">Tiếp tục</button>`}</div>`}).join('')+`</div>`}).join('')+`</div>`}
ACT.sepp=v=>{const m=S.modal,p=planBy(v);if(!p||p.k!==m.k)return false;const cr=seCarry(m.k,p.id,m.id,m.date);if(cr.length)cr.forEach(ci=>sePush(m,ci.g,p.id,ci));else seAddTo(m,[p.g],p.id)};
ACT.sepc=v=>{const [pid,i]=v.split('|'),m=S.modal,row=sePrevRows(m.k,pid,m.id,m.date)[+i];if(!row)return false;sePush(m,row.g,pid,row)};
function seGroups(m){const keys=[];m.it.forEach(i=>{const k=i.pl||'';if(!keys.includes(k))keys.push(k)});
 const gs=keys.map(k=>{const p=k?planBy(k):null,ix=m.it.map((i,x)=>(i.pl||'')===k?x:-1).filter(x=>x>=0);return{k,p,ix,d:gDom(p?p.g:m.it[ix[0]].g)||''}});
 const ds=LDOM.map(x=>x.id).filter(d=>gs.some(g=>g.d===d)).concat([...new Set(gs.map(g=>g.d))].filter(d=>!LDOM.some(x=>x.id===d)));
 return ds.map((d,di)=>`<h4 class="dm-h" style="font-size:17px;margin:14px 0 6px">Lĩnh vực: ${di+1}. ${esc(DM[d]?DM[d].n:'Khác')}</h4>`+gs.filter(g=>g.d===d).map(g=>{const {k,p,ix}=g,go=p?goalOf(p.g):null;
  return`<section class="se-grp" style="border:1px solid var(--bd);border-radius:12px;padding:10px 12px;margin:0 0 10px"><label class="gt-k" for="sp-${esc(k||'none')}">Mục tiêu ngắn hạn <span class="mu" style="text-transform:none">· chọn từ kế hoạch của bé (lấy từ ngân hàng mục tiêu)</span></label>
  <select id="sp-${esc(k||'none')}" class="si-pl" data-c="segpl" data-v="${esc(k)}" aria-label="Mục tiêu ngắn hạn" style="width:100%;font-weight:600">${opts(sePlOpts(m.k,k),k)}</select>
  ${go?`<div class="sm mu" style="margin-top:4px">${esc(go.t)} · ${esc(gSrc(go))}</div>${gxHtml(go,'s',{open:1})}`:(p?'':'<div class="sm mu" style="margin-top:4px">Chưa gắn mục tiêu ngắn hạn: các dòng này vẫn tính vào biểu đồ tiến bộ.</div>')}
  ${p&&p.sm?`<div class="sm mu" style="margin-top:4px">Gợi ý SMART trong kế hoạch: ${esc(p.sm)}</div>`:''}
  <h4 class="sm" style="margin:10px 0 0">Mục tiêu buổi trị liệu (${ix.length})</h4>${ix.map((x,n)=>seItem(m.it[x],x,n+1,p)).join('')}
  <div class="acts" style="margin-top:8px"><button class="btn s p" type="button" data-a="sesub" data-v="${ix[ix.length-1]}">+ Thêm mục tiêu buổi trị liệu (SMART)</button></div></section>`}).join('')).join('')}
MODALS.se=()=>{const m=S.modal,k=kidBy(m.k);if(!k||!canKidOn(k.id,m.date)){S.modal=null;return''}
 const free=kidPlans(k.id,'dang').filter(p=>!m.it.some(i=>i.g===p.g)),sug=(m.dom.length?free.filter(p=>m.dom.includes(gDom(p.g))):free).slice(0,6),hasRes=m.it.some(i=>trN(i.tr));
 return mdl((m.id?'Sửa buổi can thiệp':'Ghi buổi can thiệp')+' · '+k.n,
 `<p class="mu sm" style="margin-bottom:10px">${age(k.dob)} · ${esc(k.nd)}. Chọn lĩnh vực và mục tiêu của buổi, rồi ghi mức hỗ trợ và kết quả từng lượt. Nếu chưa dạy, lưu như kế hoạch buổi và ghi kết quả sau.</p>
 <div class="f2"><div><label for="se-d">Ngày</label><input id="se-d" type="date" value="${m.date}" max="${addD(TODAY,30)}" data-c="sef" data-f="date"></div><div><label for="se-by">Giáo viên</label>${isLead()?`<select id="se-by" data-c="sef" data-f="by">${opts(DB.staff.filter(isTeacher).map(s=>[s.id,tName(s)]),m.by)}</select>`:`<input id="se-by" value="${esc(sn(m.by))}" disabled>`}</div></div>
 <div style="margin-top:12px"><span class="lb">Lĩnh vực cần can thiệp trong buổi</span><div class="chips">${LDOM.map(d=>`<button type="button" class="chip ${m.dom.includes(d.id)?'on':''}" data-a="sedom" data-v="${d.id}" aria-pressed="${m.dom.includes(d.id)}" title="${esc(d.d)}">${esc(d.s)}</button>`).join('')}</div></div>
 <h3 style="margin-top:14px">Mục tiêu của buổi (${m.it.length})</h3>${m.it.length?seGroups(m):'<p class="mu sm">Chưa chọn mục tiêu. Chọn từ kế hoạch của bé hoặc từ ngân hàng mục tiêu.</p>'}
 ${sePrevPanel(m)}<div class="acts" style="margin:10px 0">${sug.map(p=>`<button class="btn s" data-a="seadd" data-v="${p.g}" title="${esc(gName(p.g))}">+ ${esc(trunc(gName(p.g),42))}</button>`).join('')}${m.dom.map(d=>`<button class="btn s p" data-a="sepick" data-v="${d}">Chọn mục tiêu ${esc(DM[d].s)}</button>`).join('')}<button class="btn s ${m.dom.length?'':'p'}" data-a="sepick" data-v="">${m.dom.length?'Chọn mục tiêu mới từ toàn bộ ngân hàng':'Chọn mục tiêu mới từ ngân hàng'}</button></div>
 <div class="f2"><div><label for="se-n">Nhận xét chung về buổi</label><textarea id="se-n" rows="3" data-c="sef" data-f="note">${esc(m.note)}</textarea></div><div><label for="se-h">Gợi ý luyện tập tại nhà</label><textarea id="se-h" rows="3" data-c="sef" data-f="home">${esc(m.home)}</textarea></div></div>
 <div class="gp-f" style="justify-content:flex-end"><button class="btn" data-a="seclose">Hủy</button><button class="btn p" data-a="sesave">${hasRes?'Lưu buổi can thiệp':'Lưu kế hoạch buổi'}</button></div>`,1)};
ACT.sesave=()=>{const m=S.modal,k=kidBy(m.k);if(!k||!canKidOn(k.id,m.date))return false;
 if(!m.date){toast('Hãy chọn ngày');return false}
 if(!m.it.length){toast('Hãy chọn ít nhất một mục tiêu cho buổi');return false}
 const it=m.it.map(i=>{const sa=supsOf(i),o={g:i.g,sup:supMain(sa),tr:i.tr};if(sa.length>1)o.sups=sa;if(i.nt&&i.nt.trim())o.nt=i.nt.trim();if(i.sg&&i.sg.trim())o.sg=i.sg.trim().slice(0,400);const pp=i.pl?planBy(i.pl):null;if(pp&&pp.k===m.k)o.pl=pp.id;return o}),done=it.some(i=>trN(i.tr));
 if(done&&m.date>TODAY){toast('Chưa đến ngày này nên chưa ghi kết quả được');return false}
 const o={k:m.k,date:m.date,by:m.by,st:done?'xong':'kh',dom:[...new Set(m.dom.concat(it.map(i=>gDom(i.g))))],it,note:(m.note||'').trim(),home:(m.home||'').trim()};
 if(m.id)Object.assign(DB.sess.find(s=>s.id===m.id),o);else DB.sess.push(Object.assign({id:'s'+uid()},o));
 const rd=it.filter(i=>trN(i.tr)).map(i=>i.g).filter(g=>{const p=kidPlans(m.k,'dang').find(q=>q.g===g);return p&&masteryOf(m.k,g).ready});
 toast(done?(rd.length?'Đã lưu buổi can thiệp. Có mục tiêu đủ điều kiện đạt, xem tab Kế hoạch mục tiêu':'Đã lưu buổi can thiệp'):'Đã lưu kế hoạch buổi');
 S.modal=m.back?Object.assign({},m.back,{tab:'bt'}):null};

/* ---------- Trang tổng hợp "Buổi can thiệp" ---------- */
CHG.bidate=v=>{if(v)S.hs.bi.date=v};CHG.bigv=v=>{S.hs.bi.gv=v;S.pg.bi=1};INP.biq=v=>{S.hs.bi.q=v;S.pg.bi=1};
ACT.biday=v=>{let d=addD(S.hs.bi.date,+v);if(!isSch(d))d=addD(d,+v);S.hs.bi.date=d};
function hsBi(){const b=S.hs.bi,date=b.date,q=b.q.toLowerCase();
 const ds=dayList(date).filter(s=>s.kind!=='bt').filter(s=>isLead()?(!b.gv||s.gv===b.gv):s.gv===U.id);
 const ofDay=k=>DB.sess.filter(s=>s.k===k.id&&s.date===date);
 let nDone=0,nPlan=0,nNone=0;ds.forEach(s=>{const x=ofDay(s.kids[0]);if(x.some(y=>y.st==='xong'))nDone++;else if(x.length)nPlan++;else nNone++});
 const rows=ds.map(s=>{const k=s.kids[0],x=ofDay(k),a=DB.att[attKey(date,s.sid,k.id)],st=x.some(y=>y.st==='xong')?'xong':x.length?'kh':'';
  return`<div class="rw"><span><b>${esc(k.n)}</b> <span class="sm mu">· ${age(k.dob)}</span><br><span class="sm">${slotLb(s.slot)}${s.kind==='bu'?' '+tg('Học bù','y'):''} · ${esc(given(sn(s.gv)))}</span><br>${a?tg(AC[a],a==='cm'?'ok':a==='kp'?'er':'gy'):'<span class="sm mu">Chưa điểm danh</span>'} ${st==='xong'?tg('Đã ghi','ok'):st==='kh'?tg('Kế hoạch','y'):tg('Chưa ghi','wa')}</span><span class="acts">${x.length?`<button class="btn s" data-a="sesview" data-v="${x[0].id}">Xem</button>`:''}${canKid(k.id)&&date<=addD(TODAY,30)?`<button class="btn s ${st==='xong'?'':'p'}" data-a="senew" data-v="${k.id}|${date}">${st==='xong'?'Sửa':st==='kh'?'Ghi kết quả':'Ghi buổi'}</button>`:''}</span></div>`}).join('');
 const recent=DB.sess.filter(s=>canKid(s.k)&&(!q||kn(s.k).toLowerCase().includes(q))).sort((a,c)=>a.date<c.date?1:a.date>c.date?-1:0),pgd=pg('bi',recent,8);
 return`<div class="grid">${kpi('Lượt 1-1 trong ngày',ds.length,DAYN[dow(date)]+', '+vd(date))}${kpi('Đã ghi buổi',nDone,'có kết quả','ok')}${kpi('Kế hoạch',nPlan,'chưa ghi kết quả')}${kpi('Chưa ghi',nNone,'cần ghi',nNone&&date<=TODAY?'er':'')}</div>
 <div class="card"><div class="f2"><div><label for="bi-d">Ngày</label><input id="bi-d" type="date" data-c="bidate" value="${date}"></div>${isLead()?`<div><label for="bi-g">Giáo viên</label><select id="bi-g" data-c="bigv"><option value="">Tất cả</option>${opts(DB.staff.filter(isTeacher).map(s=>[s.id,tName(s)]),b.gv)}</select></div>`:''}<div style="display:flex;align-items:end;gap:6px"><button class="btn s" data-a="biday" data-v="-1">Ngày trước</button><button class="btn s" data-a="biday" data-v="1">Ngày sau</button></div></div></div>
 <div class="card"><h2>Buổi 1-1 và học bù ngày ${vd(date)}</h2>`+(rows||`<p class="empty">${dow(date)===0?'Chủ nhật không có buổi 1-1 hay học bù nào.':'Không có buổi 1-1 nào trong ngày này.'}</p>`)+`<p class="sm mu" style="margin-top:8px">Bé bán trú được ghi buổi trong hồ sơ từng bé: mở hồ sơ, vào tab Buổi can thiệp.</p></div>
 <div class="card"><div class="top" style="margin-bottom:10px"><h2 style="margin:0">Các buổi can thiệp gần đây</h2><div style="min-width:220px"><label for="bi-q" class="sm">Tìm theo tên bé</label><input id="bi-q" data-i="biq" value="${esc(b.q)}"></div></div>`+(pgd.rows.map(s=>sessCard(s,true)).join('')||'<p class="empty">Chưa có buổi nào.</p>')+pgd.html+`</div>`}

/* ---------- Ngân hàng mục tiêu: bộ lọc dùng chung cho tra cứu và chọn mục tiêu ---------- */
const LF=()=>S.modal&&S.modal.t==='gp'?S.modal.f:S.hs.lib,LPG=()=>S.modal&&S.modal.t==='gp'?'gp':'lib';
ACT.lfdom=v=>{const f=LF();f.dom=v;f.head='';S.pg[LPG()]=1};
CHG.lfsrc=v=>{const f=LF();f.src=v;f.head='';f.vbd='';S.pg[LPG()]=1};
CHG.lfhead=v=>{const f=LF();f.head=v;f.vbd='';S.pg[LPG()]=1};
CHG.lfvbd=v=>{LF().vbd=v};
ACT.lfvbt=()=>{const f=LF();f.vbo=!f.vbo};
CHG.lfage=v=>{LF().age=v;S.pg[LPG()]=1};
INP.lfq=v=>{LF().q=v;S.pg[LPG()]=1};
ACT.lfclr=()=>{Object.assign(LF(),{dom:'',src:'',head:'',age:'',q:''});S.pg[LPG()]=1};
/* --- VB-MAPP: chi tiết mốc và bước nhỏ, bảng phương hướng can thiệp --- */
function vbBul(t){const a=String(t||'').split(/\s*\(\d+\)\s*/).map(s=>s.trim()).filter(Boolean).map(s=>s.charAt(0).toUpperCase()+s.slice(1));return a.length>1?`<ul>${a.map(s=>`<li>${esc(s)}</li>`).join('')}</ul>`:`<p>${esc(a[0]||'')}</p>`}
const vbMark=x=>x==='T'?'Kiểm tra trực tiếp (T)':x==='O'?'Quan sát (O)':x==='E'?'Kiểm tra hoặc quan sát (E)':/^TO:/.test(x)?'Quan sát trong thời gian giới hạn '+x.slice(3)+' phút (TO)':'';
function vbDetail(i){const D=LVBD[i.sk]||{},key='vb:'+i.sk+i.ms,par=i.st?GL[key]:null,nst=VBC[key];
 return(i.st?`<p><b>Bước nhỏ ${i.ms+i.st}</b> của mốc ${i.ms}${par?': '+esc(par.n):''}</p>`:`<p><b>Mốc ${i.ms}</b> của kỹ năng ${esc(i.t)}${nst?'. Có '+nst+' bước nhỏ ('+i.ms+'a đến '+i.ms+String.fromCharCode(96+nst)+') để dạy từng bước':' (tài liệu gốc chưa chia bước nhỏ)'}.</p>`)
 +(i.x&&vbMark(i.x)?`<p><b>Cách đánh giá:</b> ${esc(vbMark(i.x))}</p>`:'')
 +(D[i.ms]?`<p><b>Phương hướng can thiệp ở mốc ${i.ms}:</b></p>${vbBul(D[i.ms])}`:'')
 +(i.ms===1&&D[0]?`<p><b>Khi bé chưa đạt mốc nào (điểm 0):</b></p>${vbBul(D[0])}`:'')
 +(i.a?`<p><b>Cấp độ:</b> ${esc(i.a)}</p>`:'')}
function vbPanel(f,P){const open=!!f.vbo,sk=f.vbd||(f.head!==''&&f.head!=null&&VBHK[f.head])||'YC',D=LVBD[sk]||{},ks=Object.keys(D).map(Number).sort((a,b)=>a-b);
 return`<div class="vbp"><button type="button" class="btn s" data-a="lfvbt" aria-expanded="${open}">${open?'Ẩn':'Xem'} bảng phương hướng can thiệp VB-MAPP</button>`
 +(open?`<div class="note" style="margin-top:8px"><label for="${P}-vd">Kỹ năng</label><select id="${P}-vd" data-c="lfvbd">${opts(LVBS,sk)}</select>${ks.map(k=>`<div class="rw" style="align-items:flex-start;flex-wrap:nowrap"><span class="sm" style="width:58px;flex:none"><b>${k===0?'Điểm 0':'Mốc '+k}</b></span><span class="sm" style="flex:1;min-width:0">${vbBul(D[k])}</span></div>`).join('')}</div>`:'')+`</div>`}
function libDetail(i){if(i.s==='vb')return`<details class="gd"><summary class="sm">Chi tiết</summary><div class="sm">${vbDetail(i)}</div></details>`;
 const x=i.s==='ot'?'Cách làm gợi ý':'Ví dụ';
 return`<details class="gd"><summary class="sm">Chi tiết</summary><div class="sm">${i.o?`<p><b>${i.ol||(i.s==='ot'?'Mục đích':'Mô tả')}:</b> ${esc(i.o)}</p>`:''}${i.x?`<p><b>${x}:</b> ${esc(i.x)}</p>`:''}${i.sc&&i.sc.length?`<p><b>Tiêu chí chấm ABLLS-R:</b></p><ul>${i.sc.map(c=>`<li>Điểm ${esc(c[0])}: ${esc(c[1])}</li>`).join('')}</ul>`:''}${i.a?`<p><b>Mốc phát triển:</b> ${esc(i.a)}</p>`:''}${i.lg?`<p><b>Ngôn ngữ thường đi cùng ở giai đoạn này:</b> ${esc(i.lg)}</p>`:''}${(i.ex||[]).map(([l,v])=>v?`<p><b>${esc(l)}:</b> ${esc(v)}</p>`:'').join('')}${i.rf?`<p class="mu">Nguồn: ${esc(i.rf)}</p>`:''}${!i.o&&!i.x&&!i.a&&!(i.sc&&i.sc.length)?'<p class="mu">Không có mô tả thêm trong dữ liệu gốc.</p>':''}</div></details>`}
/* danh sách bài tập của một mục (bl): 3 bài đầu hiện sẵn, còn lại bấm xem thêm */
function blList(i){const a=i.bl||[];if(!a.length)return'';const li=x=>`<li>${esc(x)}</li>`;
 return`<div class="sm" style="margin-top:6px"><b>Bài tập (${a.length}):</b></div><ol class="sm bl">${a.slice(0,3).map(li).join('')}</ol>${a.length>3?`<details class="gd"><summary class="sm">Xem thêm ${a.length-3} bài tập</summary><ol class="sm bl" start="4">${a.slice(3).map(li).join('')}</ol></details>`:''}`}
/* Khối "Vấn đề, mục tiêu và bài tập" của ba bộ ADHD, Tích hợp giác quan, Điều hòa cảm giác (bộ khác trả rỗng).
   mode: 's' nhân viên (kèm lưu ý an toàn), 'p' cổng phụ huynh (không ghi chú lâm sàng, không lưu ý an toàn, bỏ chữ "đề xuất"), 'pdf' bản in (mở hết, không gập). o.open: mở sẵn. */
function gxHtml(g,mode,o){const d=gxData(g);if(!d)return'';o=o||{};
 const par=mode!=='s',pdf=mode==='pdf',age=a=>par?String(a).replace(/\s*\(đề xuất\)/,''):a;
 const row=(l,v)=>v?`<p class="gx-r"><b>${l}:</b> ${esc(v)}</p>`:'';
 const li=e=>e.full?`<li>${esc(e.n)}</li>`:`<li><b>${esc(e.n)}</b>${e.a?` <span class="mu">(${esc(age(e.a))})</span>`:''}${e.o?`<br>${esc(e.o)}`:''}${e.tool?`<br><span class="mu">Dụng cụ: ${esc(e.tool)}</span>`:''}${!par&&e.safe?`<br><span class="mu">Lưu ý: ${esc(e.safe)}</span>`:''}</li>`;
 const a=d.ex,list=a.length?`<p class="gx-r"><b>Bài tập (${a.length}):</b></p><ol class="bl">${(pdf?a:a.slice(0,3)).map(li).join('')}</ol>${!pdf&&a.length>3?`<details class="gd"><summary>Xem thêm ${a.length-3} bài tập</summary><ol class="bl" start="4">${a.slice(3).map(li).join('')}</ol></details>`:''}`:'';
 const body=row('Vấn đề',d.prob+(d.head?' ('+d.head+')':''))+row('Mục tiêu',d.goal)+row('Mô tả',d.crit)+row('Tiêu chí đạt',d.cr2)+(d.how?row('Cách làm',d.how)+row('Mục đích',d.why)+row('Dụng cụ',d.tool)+(par?'':row('Lưu ý an toàn',d.safe)):'')+list,t='Vấn đề, mục tiêu và bài tập';
 return pdf?`<div class="gx"><div class="gx-h">${t}</div>${body}</div>`:`<details class="gx"${o.open?' open':''}><summary>${t}</summary>${body}</details>`}
function libItem(i,o){const tk=o.taken&&o.taken.includes(i.id),on=o.sel&&o.sel.includes(i.id),cnt=DB.plans.filter(p=>p.g===i.id&&p.s==='dang').length;
 return`<div class="gi ${tk?'tk':''}">${o.pick?`<input type="checkbox" id="${o.idp?o.idp+'c':'gc'}-${esc(i.id)}" data-c="${o.cn||'gpsel'}" value="${esc(i.id)}" ${on?'checked':''} ${tk?'disabled':''}>`:''}<div class="gi-b"><${o.pick?`label for="${o.idp?o.idp+'c':'gc'}-${esc(i.id)}"`:'div'} class="gi-n">${i.s==='vb'?tg(i.st?'Bước '+i.ms+i.st:'Mốc '+i.ms,i.st?'gy':'y')+' ':''}${esc(i.n)}</${o.pick?'label':'div'}><div class="sm mu">${domTag(i.d,i)} ${esc(i.t)} · ${esc(gSrc(i))}${i.a?' · '+esc(i.a):''}${tk?' · <b>Đã có</b>':''}${(!o.pick||o.edit)&&cnt?' · '+cnt+' bé đang luyện':''}</div>${i.bt&&i.bt.length?`<div class="sm"><b>Bài tập:</b> ${i.bt.map(esc).join(' · ')}</div>`:''}${blList(i)}${i.s==='tg'?`<div class="sm mu">Giáo viên: ${esc(sn(i.by))} · Bé: ${esc((kidBy(i.kid)||{}).n||'(đã xóa)')}</div>`:''}${libDetail(i)}</div>${o.edit&&i.s==='cu'&&isLead()?`<button class="btn s" data-a="cgedit" data-v="${esc(i.id.slice(3))}">Sửa</button>`:''}${o.edit&&i.s==='tg'&&(isLead()||i.by===(U&&U.id))?`<button class="btn s no" data-a="tgdel" data-v="${esc(i.id.slice(3))}">Xóa</button>`:''}</div>`}
function libPanel(f,o){const P=o.idp||'lf',hs=libHeads(f),all=libFind(f),p=pg(LPG(),all,o.per||20),hasF=f.dom||f.src||f.head||f.age||f.q;
 return`<div class="chips" role="group" aria-label="Lĩnh vực"><button type="button" class="chip ${f.dom?'':'on'}" data-a="lfdom" data-v="" aria-pressed="${!f.dom}">Tất cả lĩnh vực</button>${LCHIPS.map(d=>`<button type="button" class="chip ${f.dom===d.id?'on':''}" data-a="lfdom" data-v="${d.id}" aria-pressed="${f.dom===d.id}" title="${esc(d.d)}">${esc(d.s)}</button>`).join('')}</div>
 <div class="f2" style="margin:10px 0"><div><label for="${P}-s">Bộ công cụ</label><select id="${P}-s" data-c="lfsrc"><option value="">Tất cả</option>${opts(Object.keys(LSRC).filter(s=>s==='tg'?tgItems().length:(s!=='cu'||(DB.cg||[]).length)).map(s=>[s,LSRC[s].n]),f.src)}</select></div><div><label for="${P}-h">Tiêu đề</label><select id="${P}-h" data-c="lfhead"><option value="">Tất cả tiêu đề (${hs.length})</option>${opts(hs,f.head)}</select></div><div><label for="${P}-a">Độ tuổi phát triển</label><select id="${P}-a" data-c="lfage"><option value="">Tất cả</option>${opts(AGEB,f.age)}</select></div><div><label for="${P}-q">Tìm mục tiêu</label><input id="${P}-q" data-i="lfq" value="${esc(f.q)}" placeholder="Ví dụ: bắt chước, đếm, gọi tên"></div></div>
 <div class="acts" style="margin-bottom:8px"><span class="sm"><b>${all.length}</b> mục phù hợp</span>${hasF?'<button class="btn s" data-a="lfclr">Xóa bộ lọc</button>':''}${f.age!==''&&f.age!=null?'<span class="sm mu">Đang lọc theo mốc phát triển của mục tiêu, không theo tuổi thật của bé. Bộ ABLLS-R và hoạt động OT không chia theo mốc tuổi nên không hiện khi lọc.</span>':''}</div>${f.src==='vb'?vbPanel(f,P):''}`
 +(p.rows.length?`<div class="gl">${p.rows.map(i=>libItem(i,o)).join('')}</div>`:'<p class="empty">Không có mục tiêu phù hợp. Hãy nới bộ lọc hoặc đổi từ khóa.</p>')+p.html}
/* ---------- Ngân hàng mục tiêu: chọn mục tiêu trực tiếp cho bé (giáo viên và quản lý) ---------- */
const bkInit=()=>S.bk=Object.assign({kid:'',sel:[],d:TODAY},S.bk);
CHG.bkd=v=>{if(v)bkInit().d=v;return false};
const bkKids=()=>myKids().filter(k=>k.st==='dang').sort((a,b)=>a.n.localeCompare(b.n,'vi'));
const dots=n=>String(n).replace(/\B(?=(\d{3})+(?!\d))/g,'.');
function hsLib(){const b=bkInit(),ks=bkKids(),nc=(DB.cg||[]).length,ntg=tgItems().length;
 if(!ks.some(k=>k.id===b.kid))b.kid=ks.length===1?ks[0].id:'';
 const kid=b.kid?kidBy(b.kid):null,own=kid?kidPlans(kid.id).filter(p=>p.s!=='dat'):[],taken=own.map(p=>p.g);
 b.sel=b.sel.filter(g=>!taken.includes(g));
 return`<div class="card"><p class="mu sm" style="margin-bottom:12px">${dots(LIBI.length)} mục tiêu chia theo ${LDOM.length} lĩnh vực (ABLLS-R, ESDM/Denver, VB-MAPP, mốc phát triển Mầm non, hoạt động OT, thang chơi Westby, chuỗi phát triển chơi và Ngôn ngữ trị liệu 0–6 tuổi)${nc?' và '+nc+' mục tiêu do Trung tâm tự thêm':''}${ntg?(nc?', ':' và ')+ntg+' mục do giáo viên tự thêm':''}. Cách chọn: chọn bé, chọn lĩnh vực rồi tick các mục tiêu cần luyện, sau đó bấm “Thêm vào kế hoạch”. Khi ghi buổi can thiệp, bạn cũng chọn mục tiêu theo lĩnh vực từ ngân hàng này.</p>
 <div class="bk-w"><label for="bk-k"><b>Chọn mục tiêu cho bé</b></label><select id="bk-k" data-c="bkkid"><option value="">${ks.length?'Chọn bé…':'Chưa có bé nào để chọn'}</option>${opts(ks.map(k=>[k.id,k.n+' · '+age(k.dob)]),b.kid)}</select>${kid?`<span class="sm mu">${esc(kid.nd)} · đang có ${own.length} mục tiêu trong kế hoạch</span>`:'<span class="sm mu">Chọn bé để thêm mục tiêu vào kế hoạch. Chưa chọn bé vẫn xem và tìm mục tiêu được.</span>'}</div>`
 +libPanel(S.hs.lib,{pick:true,cn:'bksel',idp:'bk',edit:true,sel:b.sel,taken,per:20})
 +`<div class="bk-f"><span class="bk-s sm"><b id="bk-cnt">${b.sel.length}</b> mục đã chọn${kid?' cho '+esc(kid.n):''}</span><button class="btn s" id="bk-clr" data-a="bkclr" ${b.sel.length?'':'disabled'}>Bỏ chọn</button><label class="sm" for="bk-d" style="margin:0">Ngày bắt đầu</label><input id="bk-d" type="date" value="${esc(b.d||TODAY)}" max="${addD(TODAY,365)}" data-c="bkd" style="width:auto" aria-label="Ngày bắt đầu mục tiêu"><button class="btn p" data-a="bkok">Thêm vào kế hoạch</button></div></div>`}
const bkCount=()=>{const b=S.bk,e=$q('#bk-cnt'),x=$q('#bk-clr');if(e)e.textContent=b.sel.length;if(x)x.disabled=!b.sel.length};
CHG.bkkid=v=>{const b=bkInit();b.kid=v;b.up=''};
CHG.bksel=(v,t)=>{const b=bkInit();b.sel=t.checked?b.sel.filter(x=>x!==v).concat(v):b.sel.filter(x=>x!==v);bkCount();return false};

ACT.bkclr=()=>{bkInit().sel=[]};
ACT.bkok=()=>{const b=bkInit(),k=b.kid?kidBy(b.kid):null;
 if(!k||!canKid(k.id)){toast('Hãy chọn bé ở ô “Chọn mục tiêu cho bé” trước');return false}
 if(!b.sel.length){toast('Hãy tick chọn ít nhất một mục tiêu');return false}
 let n=0;b.sel.forEach(g=>{if(addPlanItem(k.id,g,'n','',b.d))n++});b.sel=[];
 toast('Đã thêm '+n+' mục tiêu vào kế hoạch ngắn hạn của '+k.n);
 S.modal={t:'hs',id:k.id,tab:'kh'}};
VIEWS.mt=()=>{hsInit();return head('Ngân hàng mục tiêu','Chọn mục tiêu theo lĩnh vực để đưa vào kế hoạch và buổi can thiệp của bé',(isLead()?'<button class="btn p" data-a="cgnew">Thêm mục tiêu của Trung tâm</button>':'')+(myKids().length?'<button class="btn" data-a="tgnew">Thêm mục tiêu mới cho bé</button>':''))+hsLib()};

/* ---------- Bộ chọn mục tiêu (thêm vào kế hoạch hoặc vào buổi) ---------- */
ACT.pkopen=v=>{S.modal={t:'gp',mode:'plan',k:v,back:S.modal&&S.modal.t==='hs'?S.modal:null,f:{dom:'',src:'',head:'',age:'',q:''},sel:[],sm:'',d:TODAY};S.pg.gp=1};
const gpCount=()=>{const m=S.modal,e=$q('#gp-cnt'),b=$q('#gp-ok');if(e)e.textContent=m.sel.length;if(b)b.disabled=!m.sel.length};
CHG.gpsel=(v,t)=>{const m=S.modal;m.sel=t.checked?m.sel.filter(x=>x!==v).concat(v):m.sel.filter(x=>x!==v);gpCount();return false};
CHG.gpsm=v=>{S.modal.sm=v;return false};CHG.gpd=v=>{if(v)S.modal.d=v;return false};CHG.gppl=v=>{S.modal.pl=v;return false};
ACT.gpback=()=>{S.modal=S.modal.back||null};
ACT.gpok=()=>{const m=S.modal;if(!m.sel.length)return false;
 if(m.mode==='plan'){let n=0;m.sel.forEach(g=>{if(addPlanItem(m.k,g,'n',m.sm||'',m.d))n++});toast('Đã thêm '+n+' mục tiêu vào kế hoạch ngắn hạn');S.modal=m.back?Object.assign({},m.back,{tab:'kh'}):{t:'hs',id:m.k,tab:'kh'}}
 else{const b=m.back;let nn=0;
  m.sel.forEach(g=>{let pl='';
   if(m.pl&&m.pl!=='auto')pl=m.pl;
   else if(m.pl==='auto'){const dm=gDom(g),all=kidPlans(m.k,'dang'),own=all.find(p=>p.g===g)||all.find(p=>gDom(p.g)===dm);
    if(own)pl=own.id;else{const id=addPlanItem(m.k,g,'n','');if(id){pl=id;nn++}}}
   seAddTo(b,[g],pl)});
  S.modal=b;toast('Đã thêm '+m.sel.length+' mục tiêu vào buổi'+(nn?' và tạo '+nn+' mục tiêu ngắn hạn mới':''))}};
MODALS.gp=()=>{const m=S.modal,k=kidBy(m.k);if(!k){S.modal=null;return''}
 const taken=m.mode==='plan'?kidPlans(k.id).filter(p=>p.s!=='dat').map(p=>p.g):m.back.it.map(i=>i.g);
 return mdl('Chọn mục tiêu cho '+k.n,`<p class="mu sm" style="margin-bottom:10px">${m.mode==='plan'?'Chọn một hoặc nhiều mục tiêu để đưa vào kế hoạch của bé.':'Chọn mục tiêu để thêm vào buổi can thiệp.'} Bấm “Chi tiết” để xem mô tả, ví dụ và tiêu chí chấm.</p>`+libPanel(m.f,{pick:true,sel:m.sel,taken,per:12})
 +`<div class="gp-f"><span class="sm"><b id="gp-cnt">${m.sel.length}</b> mục đã chọn</span>${m.mode==='plan'?`<span style="display:flex;flex-direction:column;gap:4px;flex:1 1 320px;min-width:0"><label for="gp-d" class="sm" style="margin:0">Ngày bắt đầu mục tiêu <span class="mu">· chọn được mọi ngày, mặc định hôm nay</span></label><input id="gp-d" type="date" value="${esc(m.d||TODAY)}" max="${addD(TODAY,365)}" data-c="gpd" style="width:auto"><label for="gp-sm" class="sm" style="margin:6px 0 0">Nội dung mục tiêu buổi trị liệu (SMART) <span class="mu">· không bắt buộc, áp dụng cho các mục tiêu đã chọn; sửa riêng từng mục tiêu trong kế hoạch</span></label><textarea id="gp-sm" rows="2" maxlength="400" data-c="gpsm" placeholder="Cụ thể, đo lường được, khả thi, phù hợp, có thời hạn. Ví dụ: Trong buổi này, bé gọi tên đúng 5/10 đồ vật khi cô chỉ tranh." style="width:100%">${esc(m.sm||'')}</textarea></span>`:`<span style="display:flex;gap:6px 10px;align-items:center;flex-wrap:wrap"><label for="gp-pl" class="sm" style="margin:0">Thuộc mục tiêu ngắn hạn</label><select id="gp-pl" data-c="gppl" style="width:auto;max-width:100%">${opts([['auto','Tự chọn theo lĩnh vực'],['','Chưa gắn mục tiêu ngắn hạn']].concat(kidPlans(k.id).filter(p=>p.s!=='dat').map(p=>[p.id,gName(p.g)])),m.pl)}</select></span>`}<span class="acts"><button class="btn" data-a="gpback">Quay lại</button><button class="btn p" id="gp-ok" data-a="gpok" ${m.sel.length?'':'disabled'}>${m.mode==='plan'?'Thêm vào kế hoạch':'Thêm vào buổi'}</button></span></div>`,1)};

/* ---------- Mục tiêu do Trung tâm tự thêm ---------- */
ACT.cgnew=()=>{S.modal={t:'cg',id:''}};ACT.cgedit=v=>{S.modal={t:'cg',id:v}};
MODALS.cg=()=>{const id=S.modal.id,c=id?DB.cg.find(x=>x.id===id):{d:'nh',t:'',n:'',o:''};if(!c){S.modal=null;return''}
 return mdl(id?'Sửa mục tiêu của Trung tâm':'Thêm mục tiêu của Trung tâm',`<form id="cgf" class="f"><div class="f2"><div><label for="cg-d">Lĩnh vực</label><select id="cg-d" name="d">${opts(LDOM.map(d=>[d.id,d.n]),c.d)}</select></div><div><label for="cg-t">Tiêu đề</label><input id="cg-t" name="t" value="${esc(c.t)}" placeholder="Ví dụ: Nề nếp lớp học"></div></div><div><label for="cg-n">Mục tiêu cụ thể</label><input id="cg-n" name="n" value="${esc(c.n)}" required></div><div><label for="cg-o">Mô tả hoặc tiêu chí đạt</label><textarea id="cg-o" name="o" rows="3">${esc(c.o)}</textarea></div>
 <div class="acts" style="justify-content:flex-end">${id?'<button class="btn no" type="button" data-a="cgdel" data-v="'+esc(id)+'">Xóa</button>':''}<button class="btn" type="button" data-a="mx">Hủy</button><button class="btn p" type="submit">Lưu</button></div></form>`)};
FORM.cgf=f=>{const e=f.elements,v={d:e.d.value,t:e.t.value.trim(),n:e.n.value.trim(),o:e.o.value.trim()};if(!v.n){toast('Hãy nhập mục tiêu cụ thể');return false}
 DB.cg=DB.cg||[];if(S.modal.id)Object.assign(DB.cg.find(x=>x.id===S.modal.id),v);else DB.cg.push(Object.assign({id:'c'+uid()},v));S.modal=null;toast('Đã lưu mục tiêu')};
ACT.cgdel=v=>{const n=DB.plans.filter(p=>p.g==='cu:'+v).length;ask('Xóa mục tiêu này khỏi ngân hàng mục tiêu?'+(n?' Có '+n+' bé đang có mục tiêu này trong kế hoạch, mục tiêu sẽ hiện là “đã xóa”.':''),()=>{DB.cg=DB.cg.filter(x=>x.id!==v);S.modal=null;toast('Đã xóa mục tiêu')},'Xóa')};

/* ---------- Mục tiêu do giáo viên tự thêm (collection tg) ---------- */
ACT.tgnew=()=>{if(!myKids().length){toast('Chưa có bé nào để gắn mục tiêu');return false}S.modal={t:'tg'}};
MODALS.tg=()=>{const ks=myKids(),lv=[['n','Mục tiêu ngắn hạn (1–3 tháng)'],['buoi','Mục tiêu buổi trị liệu (chọn khi ghi buổi)']];
 return mdl('Thêm mục tiêu mới cho bé',`<p class="mu sm" style="margin-bottom:10px">Dùng khi bộ gợi ý chưa có mục tiêu phù hợp. Mục tiêu ngắn hạn được đưa vào kế hoạch của bé ngay; mục tiêu buổi trị liệu được chọn khi ghi buổi can thiệp. Giáo viên chỉ thấy mục tiêu do mình thêm; Trưởng Trung tâm và Quản lý thấy được giáo viên và bé.</p>
 <form id="tgf" class="f"><div class="f2"><div><label for="tg-k">Bé</label><select id="tg-k" name="k" required>${opts(ks.map(k=>[k.id,k.n]),'')}</select></div><div><label for="tg-lv">Loại mục tiêu</label><select id="tg-lv" name="lv">${opts(lv,'n')}</select></div></div>
 <div><label for="tg-d">Lĩnh vực</label><select id="tg-d" name="d">${opts(LDOM.map(d=>[d.id,d.n]),'')}</select></div>
 <div><label for="tg-n">Mục tiêu cụ thể</label><input id="tg-n" name="n" required placeholder="Ví dụ: Trẻ gọi tên bạn khi bạn chào"></div>
 <div><label for="tg-d">Ngày bắt đầu mục tiêu <span class="mu">· chọn được mọi ngày</span></label><input id="tg-d" name="d0" type="date" value="${TODAY}" max="${addD(TODAY,365)}"></div>
 <div><label for="tg-o">Mô tả hoặc tiêu chí đạt</label><textarea id="tg-o" name="o" rows="3"></textarea></div>
 <div><label for="tg-sm">Nội dung mục tiêu buổi trị liệu (SMART) <span class="mu">· không bắt buộc</span></label><textarea id="tg-sm" name="sm" rows="2" maxlength="400" placeholder="Cụ thể, đo lường được, khả thi, phù hợp, có thời hạn. Ví dụ: Trong buổi này, bé gọi tên đúng 5/10 đồ vật khi cô chỉ tranh."></textarea></div>
 <div class="acts" style="justify-content:flex-end"><button class="btn" type="button" data-a="mx">Hủy</button><button class="btn p" type="submit">Lưu mục tiêu</button></div></form>`)};
FORM.tgf=f=>{const e=f.elements,k=e.k.value,lv=e.lv.value,n=e.n.value.trim();
 if(!n){toast('Hãy nhập mục tiêu cụ thể');return false}
 if(!k||!canKid(k)){toast('Chỉ chọn bé mà bạn đang phụ trách');return false}
 DB.tg=DB.tg||[];const id='t'+uid();
 DB.tg.push({id,by:U.id,kid:k,lv,d:e.d.value,n,o:e.o.value.trim(),at:TODAY});
 if(lv!=='buoi')addPlanItem(k,'tg:'+id,'n',e.sm.value,e.d0.value);
 S.modal=null;toast(lv==='buoi'?'Đã lưu mục tiêu buổi trị liệu. Chọn khi ghi buổi can thiệp':'Đã thêm vào kế hoạch ngắn hạn của bé');};
ACT.tgdel=v=>{const t=(DB.tg||[]).find(x=>x.id===v);if(!t)return;if(!(isLead()||t.by===U.id)){toast('Chỉ người thêm hoặc Trưởng Trung tâm, Quản lý được xóa');return false}
 const n=DB.plans.filter(p=>p.g==='tg:'+v).length;
 ask('Xóa mục tiêu này khỏi ngân hàng?'+(n?' Có '+n+' bé đang có mục tiêu này trong kế hoạch, mục tiêu sẽ hiện là “đã xóa”.':''),()=>{DB.tg=DB.tg.filter(x=>x.id!==v);S.modal=null;toast('Đã xóa mục tiêu')},'Xóa')};
