/* ===== Mục tiêu tuần: mức tiến bộ riêng từng mục tiêu theo tuần, bảng tổng hợp tuần/tháng =====
   Mỗi dòng mục tiêu trong buổi can thiệp (nội dung SMART do giáo viên viết) gọi là "mục tiêu tuần". Gom các lượt luyện của nó theo tuần trong tháng
   (tuần 1 = ngày 1–7, tuần 2 = 8–14, tuần 3 = 15–21, tuần 4 = 22–28, tuần 5 = 29 trở đi) để so sánh tuần với tuần, tháng với tháng.
   Mức tiến bộ của một tuần = trung bình chỉ số tự làm (recSc: đúng bao nhiêu lượt × mức hỗ trợ) của các lượt luyện trong tuần đó.
   Đạt: tự làm (mức Độc lập) đúng từ 80% trở lên, ít nhất 5 lượt trong tuần. Tiến bộ: chưa đạt nhưng chỉ số từ 60 trở lên hoặc tăng ít nhất 2 điểm so với tuần có luyện trước đó. Còn lại: Chưa đạt.
   Không lưu dữ liệu mới: tính từ các buổi can thiệp đã ghi. */
const WKS={dat:'Đạt',tien:'Tiến bộ',luyen:'Chưa đạt'};
const wkIdx=d=>Math.min(5,Math.ceil(+d.slice(8,10)/7)),wkMon=m=>'T'+(+m.slice(5,7))+'/'+m.slice(0,4);
const wkBand=p=>p>=80?'dat':p>=60?'tien':'luyen';
/* các mục tiêu tuần của một bé: [{g,name,sg,cells:{'yyyy-mm':{1..5:cell}},list:[cell theo thời gian],last}] ; cell={m,w,pct,ok,tot,ind,indTot,st,n,d} */
function wkGoals(kid){const T=gtTree(kid),out=[];
 T.shorts.filter(s=>s.p.s!=='tam').forEach(s=>s.gs.forEach(x=>{if(!x.rs.length)return;
  const b={};x.rs.forEach(r=>{const m=r.d.slice(0,7),w=wkIdx(r.d),k=m+'|'+w,c=b[k]=b[k]||{m,w,rs:[],d:r.d};c.rs.push(r);if(r.d>c.d)c.d=r.d});
  const list=Object.keys(b).sort().map(k=>{const c=b[k],ok=c.rs.reduce((a,r)=>a+trOk(r.tr),0),tot=c.rs.reduce((a,r)=>a+trN(r.tr),0),ir=c.rs.filter(r=>r.sup==='I'),
    io=ir.reduce((a,r)=>a+trOk(r.tr),0),it=ir.reduce((a,r)=>a+trN(r.tr),0);
   return{m:c.m,w:c.w,d:c.d,pct:Math.round(avg(c.rs.map(r=>r.sc))),ok,tot,ind:io,indTot:it,n:c.rs.length,sg:(c.rs.filter(r=>r.sg).pop()||{}).sg||''}});
  list.forEach((c,i)=>{const pv=i?list[i-1].pct:null;c.dl=pv==null?null:c.pct-pv;c.st=(c.indTot>=5&&c.ind/c.indTot>=.8)?'dat':(c.pct>=60||(c.dl!=null&&c.dl>=2))?'tien':'luyen'});
  const cells={};list.forEach(c=>{(cells[c.m]=cells[c.m]||{})[c.w]=c});
  out.push({g:x.g,name:gName(x.g),dom:gDom(x.g),sg:[...list].reverse().map(c=>c.sg).find(Boolean)||'',cells,list,last:list[list.length-1],plan:s.p.id})}));
 return out.sort((a,b)=>a.last.d<b.last.d?1:a.last.d>b.last.d?-1:0)}
const wkMonths=G=>[...new Set(G.flatMap(g=>Object.keys(g.cells)))].sort().slice(-6);
const wkCell=c=>c?`<td class="wkc s-${wkBand(c.pct)}" title="${esc(WKS[c.st])}: ${c.ok}/${c.tot} lượt đúng"><b>${c.pct}%</b><span>${WKS[c.st]}</span></td>`:'<td class="wkc wke">–</td>';
const wkHead=(a,b)=>`<tr><th>${a}</th>${[1,2,3,4,5].map(w=>`<th>Tuần ${w}</th>`).join('')}<th>${b}</th></tr>`;
/* bảng tổng hợp theo tháng: mỗi dòng một tháng, mỗi cột một tuần, mỗi ô là mức tiến bộ trung bình và số mục tiêu đạt / tiến bộ / chưa đạt */
function wkSummary(G){const ms=wkMonths(G);if(!ms.length)return'';let prev=null;
 const rows=ms.map(m=>{const cs=G.flatMap(g=>Object.values(g.cells[m]||{})),tds=[1,2,3,4,5].map(w=>{const c=cs.filter(x=>x.w===w);if(!c.length)return'<td class="wkc wke">–</td>';
   const p=Math.round(avg(c.map(x=>x.pct))),n={dat:0,tien:0,luyen:0};c.forEach(x=>n[x.st]++);
   return`<td class="wkc s-${wkBand(p)}"><b>${p}%</b><span>${n.dat} đạt · ${n.tien} tiến bộ · ${n.luyen} chưa đạt</span></td>`}),
   p=cs.length?Math.round(avg(cs.map(x=>x.pct))):null,d=prev!=null&&p!=null?p-prev:null;if(p!=null)prev=p;
   return`<tr><th>${wkMon(m)}</th>${tds.join('')}<td class="wkc s-${p==null?'':wkBand(p)}"><b>${p==null?'–':p+'%'}</b>${d==null?'':`<span>${d>=0?'▲ +':'▼ −'}${Math.abs(d)} so với tháng trước</span>`}</td></tr>`}).join('');
 return`<div class="wkw"><table class="wkt" aria-label="Tổng hợp mục tiêu tuần theo tháng">${wkHead('Tháng','Cả tháng')}${rows}</table></div>`}
/* bảng của riêng một mục tiêu tuần */
function wkGrid(g,ms){return`<div class="wkw"><table class="wkt wks">${wkHead('Tháng','Cả tháng')}${ms.map(m=>{const cs=Object.values(g.cells[m]||{});if(!cs.length)return'';const p=Math.round(avg(cs.map(x=>x.pct)));
  return`<tr><th>${wkMon(m)}</th>${[1,2,3,4,5].map(w=>wkCell((g.cells[m]||{})[w])).join('')}<td class="wkc s-${wkBand(p)}"><b>${p}%</b></td></tr>`}).join('')}</table></div>`}
function wkItem(g,ms){const c=g.last,dl=c.dl==null?'':` · ${c.dl>=0?'▲ tăng ':'▼ giảm '}${Math.abs(c.dl)} điểm so với tuần luyện trước`;
 return`<article class="wki s-${c.st}"><div class="wki-h"><div><span class="gt-k">Mục tiêu tuần</span><b class="wki-t">${esc(g.name)}</b></div><span class="gt-chip s-${c.st}"><span class="gt-i" aria-hidden="true">${GTS[c.st][1]}</span>${WKS[c.st]}</span></div>
  ${g.sg?`<p class="gtg-h"><b>Nội dung (SMART):</b> ${esc(g.sg)}</p>`:''}
  <div class="gt-pb">${gtBar(c.pct,c.st,'Mức tiến bộ')}<b>${c.pct}%</b></div>
  <p class="gt-sub">Tuần ${c.w} · ${wkMon(c.m)}: đúng ${c.ok}/${c.tot} lượt${dl}.</p>${wkGrid(g,ms)}</article>`}
function wkInner(kid){const G=wkGoals(kid);if(!G.length)return'';const ms=wkMonths(G),cnt={dat:0,tien:0,luyen:0};G.forEach(g=>cnt[g.last.st]++);
 return`<div class="gt-sum" role="group" aria-label="Tóm tắt mục tiêu tuần ở lần luyện gần nhất"><div class="gt-n s-dat"><b>${cnt.dat}</b><span>mục tiêu tuần đạt</span></div><div class="gt-n s-tien"><b>${cnt.tien}</b><span>mục tiêu tuần đang tiến bộ</span></div><div class="gt-n s-luyen"><b>${cnt.luyen}</b><span>mục tiêu tuần chưa đạt</span></div></div>
  <h3 style="margin:12px 0 6px">Tổng hợp theo tuần và theo tháng</h3>${wkSummary(G)}
  <h3 style="margin:16px 0 6px">Từng mục tiêu tuần</h3>${G.map(g=>wkItem(g,ms)).join('')}
  <p class="gt-help" style="margin-top:10px">Mức tiến bộ của một tuần là chỉ số tự làm trung bình của các lượt luyện trong tuần đó (đúng bao nhiêu lượt, cần cô hỗ trợ ít hay nhiều). <b>Đạt</b>: bé tự làm đúng từ 8/10 lượt, ít nhất 5 lượt trong tuần. <b>Tiến bộ</b>: chưa đạt nhưng chỉ số từ 60 trở lên hoặc tăng so với tuần luyện trước. <b>Chưa đạt</b>: còn lại. Tuần 1 là ngày 1–7, tuần 2 là ngày 8–14, tuần 3 là ngày 15–21, tuần 4 là ngày 22–28, tuần 5 là ngày 29 trở đi. Các tuần bé chưa luyện hiện dấu "–".</p>`}
const wkCard=(k,par)=>{const h=wkInner(k.id);return h?`<div class="card wk-card"><h2>${par?'Mục tiêu tuần của bé: tiến bộ theo tuần, theo tháng':'Mục tiêu tuần: tiến bộ theo tuần và theo tháng'}</h2>${h}</div>`:''};
