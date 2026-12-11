/* ===== Mục tiêu tuần: tiến bộ theo tuần, theo tháng và tổng hợp từ đầu đến nay =====
   Mỗi dòng mục tiêu trong buổi can thiệp (nội dung SMART do giáo viên viết) là một "mục tiêu tuần". Trang Tiến bộ có 3 tab:
   - Tiến bộ tuần: một tuần học cụ thể (thứ Hai đến Chủ nhật, có ngày tháng) và so với các tuần trước.
   - Tiến bộ tháng: các mục tiêu trong tháng đã đạt hay chưa, chia theo tuần 1..5 của tháng (tuần 1 = ngày 1–7, 2 = 8–14, 3 = 15–21, 4 = 22–28, 5 = từ 29), bảng so sánh các tháng như Excel.
   - Tổng hợp: từ ngày bắt đầu can thiệp đến nay, theo lĩnh vực, kèm thông tin của bé.
   Mức tiến bộ một tuần = trung bình chỉ số tự làm (recSc: đúng bao nhiêu lượt × mức hỗ trợ) của các lượt luyện trong tuần đó.
   Đạt: tự làm (mức Độc lập) đúng từ 80% trở lên, ít nhất 5 lượt trong tuần. Tiến bộ: chưa đạt nhưng chỉ số từ 60 trở lên hoặc tăng ít nhất 2 điểm so với tuần luyện trước đó. Còn lại: Chưa đạt.
   Không lưu dữ liệu mới: tính từ các buổi can thiệp đã ghi. */
const WKS={dat:'Đạt',tien:'Tiến bộ',luyen:'Chưa đạt'};
const wkIdx=d=>Math.min(5,Math.ceil(+d.slice(8,10)/7)),wkMon=m=>'T'+(+m.slice(5,7))+'/'+m.slice(0,4);
const wkBand=p=>p>=80?'dat':p>=60?'tien':'luyen';
const dmy=d=>d.slice(8,10)+'/'+d.slice(5,7),wkRange=w=>dmy(w)+' – '+dmy(addD(w,6));
const wkChip=st=>`<span class="gt-chip s-${st}"><span class="gt-i" aria-hidden="true">${GTS[st][1]}</span>${WKS[st]}</span>`;
/* các mục tiêu tuần của một bé. real=true: nhóm theo tuần học thật (khóa = ngày thứ Hai), ngược lại nhóm theo tuần 1..5 của tháng (khóa = 'yyyy-mm|w').
   Mỗi mục tiêu: {g,name,dom,sg,plan,list:[cell theo thời gian],last}; cell={m,w,k,d,pct,ok,tot,ind,indTot,n,sg,st,dl,rs} */
function wkGoals(kid,real){const T=gtTree(kid),out=[];
 T.shorts.filter(s=>s.p.s!=='tam').forEach(s=>s.gs.forEach(x=>{if(!x.rs.length)return;
  const b={};x.rs.forEach(r=>{const m=r.d.slice(0,7),w=wkIdx(r.d),k=real?wkStart(r.d):m+'|'+w,c=b[k]=b[k]||{m,w,k,rs:[],d:r.d};c.rs.push(r);if(r.d>c.d)c.d=r.d});
  const list=Object.keys(b).sort().map(k=>{const c=b[k],ok=c.rs.reduce((a,r)=>a+trOk(r.tr),0),tot=c.rs.reduce((a,r)=>a+trN(r.tr),0),ir=c.rs.filter(r=>r.sup==='I'),
    io=ir.reduce((a,r)=>a+trOk(r.tr),0),it=ir.reduce((a,r)=>a+trN(r.tr),0);
   return{m:c.m,w:c.w,k:c.k,d:c.d,pct:Math.round(avg(c.rs.map(r=>r.sc))),ok,tot,ind:io,indTot:it,n:c.rs.length,rs:c.rs,sg:(c.rs.filter(r=>r.sg).pop()||{}).sg||''}});
  list.forEach((c,i)=>{const pv=i?list[i-1].pct:null;c.dl=pv==null?null:c.pct-pv;c.st=(c.indTot>=5&&c.ind/c.indTot>=.8)?'dat':(c.pct>=60||(c.dl!=null&&c.dl>=2))?'tien':'luyen'});
  const cells={};list.forEach(c=>{(cells[c.m]=cells[c.m]||{})[c.w]=c});
  out.push({g:x.g,name:gName(x.g),dom:gDom(x.g),sg:[...list].reverse().map(c=>c.sg).find(Boolean)||'',cells,list,last:list[list.length-1],plan:s.p.id})}));
 return out.sort((a,b)=>a.last.d<b.last.d?1:a.last.d>b.last.d?-1:0)}
const wkMonths=G=>[...new Set(G.flatMap(g=>Object.keys(g.cells)))].sort().slice(-6);
const wkAvg=a=>a.length?Math.round(avg(a)):null;
const wkCnt=a=>{const n={dat:0,tien:0,luyen:0};a.forEach(x=>n[x]++);return n};
const wkSum=n=>`<div class="gt-sum" role="group" aria-label="Tóm tắt mục tiêu tuần"><div class="gt-n s-dat"><b>${n.dat}</b><span>mục tiêu đạt</span></div><div class="gt-n s-tien"><b>${n.tien}</b><span>mục tiêu đang tiến bộ</span></div><div class="gt-n s-luyen"><b>${n.luyen}</b><span>mục tiêu chưa đạt</span></div></div>`;
const wkBar=(pct,st)=>`<div class="gt-pb">${gtBar(pct,st,'Mức tiến bộ')}<b>${pct}%</b></div>`;
const wkDel=d=>d==null?'':`<span class="wkd ${d>=0?'up':'dn'}">${d>=0?'▲ +':'▼ −'}${Math.abs(d)}</span>`;
const wkTh=a=>`<tr><th>${a}</th>`;

/* ---------- tab Tiến bộ tuần ---------- */
const ROMAN=['I','II','III','IV','V','VI','VII','VIII','IX','X','XI','XII','XIII','XIV','XV'];
/* gom các mục tiêu theo lĩnh vực: "I. Tên lĩnh vực", bên trong đánh số 1, 2, 3… */
function wkByDom(rows,fn){const m={},o=[];rows.forEach(r=>{const d=r.g.dom;(m[d]=m[d]||(o.push(d),[])).push(r)});
 return o.map((d,i)=>{const L=(typeof LDOM!=='undefined'&&LDOM.find(x=>x.id===d))||{},nm=L.n||d;return`<section class="wkdm"><h3 class="wkdh">${ROMAN[i]||i+1}. Lĩnh vực: ${esc(nm)}</h3>${m[d].map((r,j)=>fn(r,j+1)).join('')}</section>`}).join('')}
/* nội dung SMART xuất hiện nhiều nhất trong một nhóm lượt luyện (hòa thì lấy lần ghi gần nhất) */
const wkMode=rs=>{const c={};let last='';rs.forEach(r=>{const z=(r.sg||'').trim();if(z){c[z]=(c[z]||0)+1;last=z}});const k=Object.keys(c).sort((x,y)=>(c[y]-c[x])||(x===last?-1:y===last?1:0))[0];return k||''};
const WK_SHOW=6;
function wkTabWeek(k,par){const G=wkGoals(k.id,true),ws=[...new Set(G.flatMap(g=>g.list.map(c=>c.k)))].sort();
 if(!ws.length)return'<div class="card"><p class="empty">Chưa có mục tiêu tuần nào được luyện. Khi giáo viên ghi buổi can thiệp, tiến bộ theo từng tuần sẽ hiện ở đây.</p></div>';
 const st=S.pr,cur=ws.includes(st.wk)?st.wk:ws[ws.length-1],i=ws.indexOf(cur),prev=ws[i-1]||'',next=ws[i+1]||'';
 const rows=G.map(g=>({g,c:g.list.find(c=>c.k===cur)})).filter(r=>r.c),n=wkCnt(rows.map(r=>r.c.st)),show=ws.slice(Math.max(0,i-WK_SHOW+1),i+1);
 const sel=`<div class="wkn"><button class="btn s" type="button" data-a="prwk" data-v="${prev}" ${prev?'':'disabled'} aria-label="Tuần trước">◀ Tuần trước</button><select id="prwk" data-c="prwks" aria-label="Chọn tuần học">${ws.slice().reverse().map(w=>`<option value="${w}" ${w===cur?'selected':''}>Tuần ${wkRange(w)}/${w.slice(0,4)}</option>`).join('')}</select><button class="btn s" type="button" data-a="prwk" data-v="${next}" ${next?'':'disabled'} aria-label="Tuần sau">Tuần sau ▶</button></div>`;
 const items=wkByDom(rows,({g,c},i)=>{const sc={};c.rs.forEach(r=>{const z=(r.sg||'').trim();if(z)sc[z]=(sc[z]||0)+1});const sg=Object.keys(sc).sort((x,y)=>sc[y]-sc[x])[0]||(c.sg||g.sg||'').trim(),cnt={};c.rs.forEach(r=>cnt[r.sup]=(cnt[r.sup]||0)+1);
  const com=Object.keys(cnt).sort((x,y)=>cnt[y]-cnt[x])[0],same=Object.keys(cnt).length===1;
  const sess=c.rs.map((r,j)=>{const x=[];if(r.sup!==com)x.push('<b>'+esc(SUP[r.sup].p.toLowerCase())+'</b>');if(r.sg&&r.sg.trim()!==sg)x.push('<span class="mu">'+esc(r.sg)+'</span>');
   return`<li><b>Buổi ${j+1} · ${dow(r.d)?DAYS[dow(r.d)]:'CN'} ${dmy(r.d)}</b>: đúng ${trOk(r.tr)}/${trN(r.tr)} lượt${x.length?' · '+x.join(' · '):''}</li>`}).join('');
  return`<article class="wki s-${c.st}"><div class="wki-h"><div><span class="gt-k">${i}. Mục tiêu tháng</span><b class="wki-t">${esc(g.name)}</b></div>${wkChip(c.st)}</div>
  ${sg?`<p class="gtg-h"><b>Mục tiêu tuần ${wkRange(cur)}:</b> ${esc(sg)}</p>`:`<p class="gtg-h"><b>Mục tiêu tuần ${wkRange(cur)}</b></p>`}${wkBar(c.pct,c.st)}
  <p class="gt-sub">${c.n} lượt luyện trong tuần: đúng ${c.ok}/${c.tot} lượt${c.dl==null?' · tuần đầu có số liệu':' · '+wkDel(c.dl)+' điểm so với tuần luyện trước'}. ${same?'Mức hỗ trợ cả tuần: ':'Mức hỗ trợ thường dùng: '}<b>${esc(SUP[com].p.toLowerCase())}</b>${same?'':' (buổi khác được ghi riêng)'}.</p>
  <ul class="wkl">${sess}</ul></article>`});
 const grid=`<div class="wkw"><table class="wkt wks" aria-label="So sánh các tuần gần nhất">${wkTh('Mục tiêu tuần')}${show.map(w=>`<th>${wkRange(w)}</th>`).join('')}</tr>${G.map(g=>`<tr><th class="wkg">${esc(g.name)}</th>${show.map(w=>{const c=g.list.find(x=>x.k===w);return c?`<td class="wkc s-${wkBand(c.pct)}${w===cur?' wkcur':''}"><b>${c.pct}%</b><span>${WKS[c.st]}</span></td>`:'<td class="wkc wke">–</td>'}).join('')}</tr>`).join('')}</table></div>`;
 return`<div class="card wk-card"><h2>${par?'Tiến bộ của bé theo tuần':'Tiến bộ theo tuần'}</h2>${sel}<h3 class="wkh">Tuần học ${wkRange(cur)}/${cur.slice(0,4)}</h3>${wkSum(n)}${items||'<p class="empty">Tuần này bé chưa luyện mục tiêu nào.</p>'}
  <h3 class="wkh">So sánh các tuần gần nhất</h3>${grid}<p class="gt-help">Tuần học tính từ thứ Hai đến Chủ nhật. ${WKHELP}</p></div>`}
const WKHELP='Mức tiến bộ của một tuần là chỉ số tự làm trung bình của các lượt luyện trong tuần đó (đúng bao nhiêu lượt, cần cô hỗ trợ ít hay nhiều). <b>Đạt</b>: bé tự làm đúng từ 8/10 lượt, ít nhất 5 lượt trong tuần. <b>Tiến bộ</b>: chưa đạt nhưng chỉ số từ 60 trở lên hoặc tăng so với tuần luyện trước. <b>Chưa đạt</b>: còn lại. Dấu "–" là tuần bé chưa luyện.';

/* ---------- tab Tiến bộ tháng ---------- */
const wkMonSt=cs=>cs.some(c=>c.st==='dat')?'dat':cs[cs.length-1].st;
const wkCell=c=>c?`<td class="wkc s-${wkBand(c.pct)}" title="${esc(WKS[c.st])}: ${c.ok}/${c.tot} lượt đúng"><b>${c.pct}%</b><span>${WKS[c.st]}</span></td>`:'<td class="wkc wke">–</td>';
const wkWkHead=m=>[1,2,3,4,5].map(w=>{const a=w===1?1:(w-1)*7+1,e=w===5?new Date(+m.slice(0,4),+m.slice(5,7),0).getDate():w*7;return`<th>Tuần ${w}<small>${a}–${e}/${m.slice(5,7)}</small></th>`}).join('');
function wkTabMonth(k,par){const G=wkGoals(k.id,false),ms=wkMonths(G);
 if(!ms.length)return'<div class="card"><p class="empty">Chưa có mục tiêu tuần nào được luyện. Khi giáo viên ghi buổi can thiệp, tiến bộ theo từng tháng sẽ hiện ở đây.</p></div>';
 const st=S.pr,cur=ms.includes(st.mo)?st.mo:ms[ms.length-1],pm=ms[ms.indexOf(cur)-1]||'';
 const rows=G.map(g=>({g,cs:Object.keys(g.cells[cur]||{}).sort().map(w=>g.cells[cur][w])})).filter(r=>r.cs.length);
 rows.forEach(r=>{r.st=wkMonSt(r.cs);r.pct=wkAvg(r.cs.map(c=>c.pct));const pc=pm&&r.g.cells[pm]?Object.values(r.g.cells[pm]):[];r.dl=pc.length?r.pct-wkAvg(pc.map(c=>c.pct)):null});
 const n=wkCnt(rows.map(r=>r.st)),sel=`<div class="wkn"><select id="prmo" data-c="prmos" aria-label="Chọn tháng">${ms.slice().reverse().map(m=>`<option value="${m}" ${m===cur?'selected':''}>Tháng ${+m.slice(5,7)}/${m.slice(0,4)}</option>`).join('')}</select></div>`;
 const items=wkByDom(rows,(r,i)=>{const all=r.cs.flatMap(c=>c.rs),sg=wkMode(all)||(r.g.sg||'').trim(),df=r.cs.filter(c=>{const z=wkMode(c.rs);return z&&z!==sg});
  return`<article class="wki s-${r.st}"><div class="wki-h"><div><span class="gt-k">${i}. Mục tiêu tháng · ${wkMon(cur)}</span><b class="wki-t">${esc(r.g.name)}</b></div>${wkChip(r.st)}</div>
  ${sg?`<p class="gtg-h"><b>Mục tiêu tuần:</b> ${esc(sg)}</p>`:''}${wkBar(r.pct,r.st)}
  <p class="gt-sub">${r.cs.length} tuần có luyện trong tháng: ${r.cs.filter(c=>c.st==='dat').length} tuần đạt, ${r.cs.filter(c=>c.st==='tien').length} tuần tiến bộ, ${r.cs.filter(c=>c.st==='luyen').length} tuần chưa đạt${r.dl==null?'':' · '+wkDel(r.dl)+' điểm so với tháng trước'}.</p>
  <div class="wkw"><table class="wkt wks">${wkTh('Tháng')}${wkWkHead(cur)}</tr><tr><th>${wkMon(cur)}</th>${[1,2,3,4,5].map(w=>wkCell(r.g.cells[cur][w])).join('')}</tr></table></div>
  ${df.length?`<ul class="wkl">${df.map(c=>`<li><b>Tuần ${c.w}</b> có mục tiêu tuần khác: <span class="mu">${esc(wkMode(c.rs))}</span></li>`).join('')}</ul>`:''}</article>`});
 /* bảng tổng hợp các tháng dạng Excel */
 let prev=null;const sumRows=ms.map(m=>{const cs=G.flatMap(g=>Object.values(g.cells[m]||{})),tds=[1,2,3,4,5].map(w=>{const c=cs.filter(x=>x.w===w);if(!c.length)return'<td class="wkc wke">–</td>';
   const p=wkAvg(c.map(x=>x.pct)),q=wkCnt(c.map(x=>x.st));return`<td class="wkc s-${wkBand(p)}"><b>${p}%</b><span>${q.dat} đạt · ${q.tien} tiến bộ · ${q.luyen} chưa đạt</span></td>`}),
   p=cs.length?wkAvg(cs.map(x=>x.pct)):null,d=prev!=null&&p!=null?p-prev:null;if(p!=null)prev=p;
  return`<tr><th>${wkMon(m)}</th>${tds.join('')}<td class="wkc s-${p==null?'':wkBand(p)}"><b>${p==null?'–':p+'%'}</b>${d==null?'':`<span>${d>=0?'▲ +':'▼ −'}${Math.abs(d)} so với tháng trước</span>`}</td></tr>`}).join('');
 return`<div class="card wk-card"><h2>${par?'Tiến bộ của bé theo tháng':'Tiến bộ theo tháng'}</h2>${sel}<h3 class="wkh">Các mục tiêu trong ${wkMon(cur)}</h3>${wkSum(n)}${items||'<p class="empty">Tháng này bé chưa luyện mục tiêu nào.</p>'}
  <h3 class="wkh">So sánh các tháng</h3><div class="wkw"><table class="wkt" aria-label="Tổng hợp mục tiêu tuần theo tháng">${wkTh('Tháng')}${[1,2,3,4,5].map(w=>`<th>Tuần ${w}</th>`).join('')}<th>Cả tháng</th></tr>${sumRows}</table></div>
  <p class="gt-help">Trong tháng, tuần 1 là ngày 1–7, tuần 2 là ngày 8–14, tuần 3 là ngày 15–21, tuần 4 là ngày 22–28, tuần 5 là từ ngày 29. Mục tiêu <b>đạt trong tháng</b> khi có ít nhất một tuần đạt. ${WKHELP}</p></div>`}

/* ---------- tab Tổng hợp từ đầu đến nay ---------- */
function wkProfile(k){const ss=sessOf(k.id,'','9999-12-31',true),first=ss.length?ss[0].date:'',ps=kidPlans(k.id),dat=ps.filter(p=>p.s==='dat').length,
 r=(a,b)=>b?`<div class="rw"><span class="mu">${a}</span><b>${b}</b></div>`:'';
 return`<div class="card"><h2>Thông tin của bé</h2><div class="two"><div>${r('Họ và tên',esc(k.n))}${r('Ngày sinh',k.dob?esc(vd(k.dob))+' ('+esc(age(k.dob))+')':'')}${r('Chương trình',esc(progShort(k)))}</div>
 <div>${r('Bắt đầu can thiệp',k.sd?esc(vd(k.sd)):'')}${r('Giáo viên phụ trách',esc(kNames(k)))}${r('Buổi can thiệp đã ghi',String(ss.length)+(first?' (từ '+esc(vd(first))+')':''))}${r('Mục tiêu',ps.length?dat+' đã đạt / '+ps.length+' mục tiêu':'')}</div></div></div>`}
function wkTabAll(k,par){const ss=sessOf(k.id,'','9999-12-31',true),from=ss.length?ss[0].date:(k.sd||TODAY),P=progData(k.id,from,TODAY),G=wkGoals(k.id,false),ms=[...new Set(G.flatMap(g=>Object.keys(g.cells)))].sort();
 let h=wkProfile(k)+(par?gtCard(k,par):'<div class="gtc">'+gtCard(k,par)+'</div>');
 if(!P.ss)return h+`<div class="card"><p class="empty">Chưa có buổi can thiệp nào được ghi.</p></div>`;
 h+=`<div class="card"><h2>Tổng hợp từ ${esc(vd(from))} đến nay</h2><p class="mu sm" style="margin:-4px 0 12px">Mọi dữ liệu từ lúc bắt đầu can thiệp đến hôm nay${par?'':' · '+esc(k.n)}</p>${heroFig(P,par)}</div>`+tiles(k,P);
 h+=`<div class="card"><h2>${par?'Bé tiến bộ ở lĩnh vực nào?':'Tiến bộ theo lĩnh vực'} (đầu kỳ so với hiện tại)</h2>${chDom(P)}${par?'':tvDom(P)}</div>`;
 /* bảng theo lĩnh vực: số mục tiêu, đạt, mức đầu, mức hiện tại */
 const dr=LDOM.map(d=>{const x=P.doms.find(y=>y.id===d.id);if(!x||!x.n)return'';const gs=gtTree(k.id).shorts.filter(s=>s.p.s!=='tam'&&gDom(s.p.g)===d.id),dn=gs.filter(s=>s.p.s==='dat'||s.st==='dat').length,dl=x.f!=null&&x.l!=null?Math.round(x.l-x.f):null;
  return`<tr><td>${esc(d.n)}</td><td class="r">${x.n}</td><td class="r">${dn}/${gs.length}</td><td class="r">${x.f!=null?Math.round(x.f):'–'}</td><td class="r">${x.l!=null?Math.round(x.l):'–'}</td><td class="r">${dl==null?'–':(dl>=0?'+':'−')+Math.abs(dl)}</td></tr>`}).join('');
 h+=`<div class="card"><h2>Tổng hợp theo lĩnh vực</h2>${tbl(['Lĩnh vực','>Mục tiêu có số liệu','>Mục tiêu ngắn hạn đạt','>Đầu kỳ','>Hiện tại','>Thay đổi'],dr,'Chưa có số liệu.')}<p class="gt-help">Đầu kỳ và hiện tại là chỉ số tự làm (0 đến 100) trung bình của các mục tiêu luyện từ 2 buổi trở lên.</p></div>`;
 {const rows=G.map(g=>({g,cs:g.list.flatMap(c=>[c])}));
  h+=`<div class="card"><h2>${par?'Các mục tiêu của bé từ đầu đến nay':'Mục tiêu theo lĩnh vực từ đầu đến nay'}</h2>${wkByDom(rows,(r,i)=>{const g=r.g,all=g.list.flatMap(c=>c.rs),sg=wkMode(all)||(g.sg||'').trim(),L=g.last,pct=wkAvg(g.list.map(c=>c.pct)),first=g.list[0],
    byM={};g.list.forEach(c=>{(byM[c.m]=byM[c.m]||[]).push(c)});
    const mm=Object.keys(byM).sort().map(m=>{const cs=byM[m],z=wkMode(cs.flatMap(c=>c.rs)),p=wkAvg(cs.map(c=>c.pct)),stt=wkMonSt(cs);return`<li><b>${wkMon(m)}</b>: ${p}% · ${WKS[stt]} (${cs.length} tuần luyện)${z&&z!==sg?' · mục tiêu tuần khác: <span class="mu">'+esc(z)+'</span>':''}</li>`}).join('');
    return`<article class="wki s-${L.st}"><div class="wki-h"><div><span class="gt-k">${i}. Mục tiêu tháng · từ ${esc(vd(first.rs[0].d))}</span><b class="wki-t">${esc(g.name)}</b></div>${wkChip(L.st)}</div>
    ${sg?`<p class="gtg-h"><b>Mục tiêu tuần:</b> ${esc(sg)}</p>`:''}${wkBar(pct,wkBand(pct))}
    <p class="gt-sub">${g.list.length} tuần luyện · tuần gần nhất ${wkRange(wkStart(L.d))}: ${L.pct}%${first===L?'':' · '+wkDel(L.pct-first.pct)+' điểm so với tuần đầu'}.</p><ul class="wkl">${mm}</ul></article>`})}</div>`}
 if(ms.length){const mr=ms.map(m=>{const cs=G.flatMap(g=>Object.values(g.cells[m]||{})),q=wkCnt(cs.map(x=>x.st)),sn=new Set(cs.flatMap(c=>c.rs.map(r=>r.d)));
   return`<tr><th>${wkMon(m)}</th><td class="r">${sn.size}</td><td class="r">${cs.length}</td><td class="r">${q.dat}</td><td class="r">${q.tien}</td><td class="r">${q.luyen}</td><td class="wkc s-${wkBand(wkAvg(cs.map(c=>c.pct)))}"><b>${wkAvg(cs.map(c=>c.pct))}%</b></td></tr>`}).join('');
  h+=`<div class="card"><h2>Từng tháng từ đầu đến nay</h2><div class="wkw"><table class="wkt"><thead><tr><th>Tháng</th><th>Ngày có buổi</th><th>Lượt mục tiêu tuần</th><th>Đạt</th><th>Tiến bộ</th><th>Chưa đạt</th><th>Mức tiến bộ</th></tr></thead><tbody>${mr}</tbody></table></div></div>`}
 h+=`<div class="card"><h2>${par?'Bé cần cô hỗ trợ ít dần':'Mức hỗ trợ theo '+(P.unit==='m'?'tháng':'tuần')}</h2>${chStack(P,par)}${par?'':tvStack(P)}</div>`
  +`<div class="card"><h2>Xu hướng chỉ số tự làm theo tuần</h2>${chTrend(P)}${par?'':tvTrend(P)}</div>`
  +`<div class="card"><h2>${par?'Điểm nổi bật của bé':'Mục tiêu nổi bật'}</h2>${goalCards(P,par)}</div>`
  +(par?'':`<div class="card"><h2>Chi tiết theo mục tiêu</h2>${goalTable(P)}</div>`)
  +`<div class="card"><h2>Gợi ý luyện tập tại nhà</h2>${tipsBox(k,P)}</div>`
  +`<div class="card">${readHelp(par)}<div class="acts" style="margin-top:12px"><button class="btn p" data-a="prpdf" data-v="${k.id}">Tải báo cáo tiến bộ (PDF)</button></div></div>`;
 return h}

/* khối gọn dùng trong PDF báo cáo tiến bộ và báo cáo tháng */
function wkInner(kid){const G=wkGoals(kid,false);if(!G.length)return'';const ms=wkMonths(G);let prev=null;
 const rows=ms.map(m=>{const cs=G.flatMap(g=>Object.values(g.cells[m]||{})),tds=[1,2,3,4,5].map(w=>{const c=cs.filter(x=>x.w===w);if(!c.length)return'<td class="wkc wke">–</td>';const p=wkAvg(c.map(x=>x.pct)),q=wkCnt(c.map(x=>x.st));return`<td class="wkc s-${wkBand(p)}"><b>${p}%</b><span>${q.dat} đạt · ${q.tien} tiến bộ · ${q.luyen} chưa đạt</span></td>`}),p=cs.length?wkAvg(cs.map(x=>x.pct)):null,d=prev!=null&&p!=null?p-prev:null;if(p!=null)prev=p;
  return`<tr><th>${wkMon(m)}</th>${tds.join('')}<td class="wkc s-${p==null?'':wkBand(p)}"><b>${p==null?'–':p+'%'}</b>${d==null?'':`<span>${d>=0?'▲ +':'▼ −'}${Math.abs(d)} so với tháng trước</span>`}</td></tr>`}).join('');
 const items=G.map(g=>{const c=g.last;return`<div class="wki s-${c.st}"><div class="wki-h"><b class="wki-t">${esc(g.name)}</b>${wkChip(c.st)}</div>${wkBar(c.pct,c.st)}</div>`}).join('');
 return`<div class="wkw"><table class="wkt">${wkTh('Tháng')}${[1,2,3,4,5].map(w=>`<th>Tuần ${w}</th>`).join('')}<th>Cả tháng</th></tr>${rows}</table></div>${items}`}
ACT.prtab=v=>{S.pr=Object.assign({p:'90'},S.pr,{tab:v})};
ACT.prwk=v=>{if(!v)return false;S.pr=Object.assign({p:'90'},S.pr,{wk:v})};
CHG.prwks=v=>{S.pr=Object.assign({p:'90'},S.pr,{wk:v})};
CHG.prmos=v=>{S.pr=Object.assign({p:'90'},S.pr,{mo:v})};
