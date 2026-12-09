/* ===== Xuất Excel "Lịch can thiệp cá nhân" theo tháng (Lịch học → nút Xuất Excel) =====
   Khuôn theo bảng mẫu của Trung tâm (Lịch can thiệp cá nhân T12.2026): tiêu đề, cột STT / Giờ / Họ và Tên / Lịch học / Nhân sự phụ trách / Ghi chú,
   rồi mỗi ngày của tháng một cột (thứ bằng công thức WEEKDAY, ngày d/m), mỗi giáo viên một màu, viền dày theo từng tuần (Thứ Hai đến Chủ nhật).
   Chỉ gồm ca 1-1 hằng tuần của bé: bé chỉ học 1-1, và giờ 1-1 THÊM của bé bán trú (ca 1-1 nằm trong gói bán trú, `incIdW`, không đưa vào).
   Dùng thư viện ExcelJS tự lưu ở vendor/exceljs (MIT, không CDN; `window.GB_EXCELJS` đổi đường dẫn khi thử). Chỉ đọc, không ghi dữ liệu. */
const LHX_PAL=['FFFF93FC','FFFFE699','FFFFB3B3','FF00B0F0','FFC5E0B4','FFFFDB43','FFFFD966','FFFFF2CC','FFFFCCCC','FFF8CBAD','FFED7D31','FF70AD47','FFDEEBF7','FFDAE3F3','FFFFFF00'];
const LHX_WD=['Chủ Nhật','Thứ Hai','Thứ Ba','Thứ Tư','Thứ Năm','Thứ Sáu','Thứ Bảy'];
const lhxSlot=s=>{const m=/^(\d{1,2}):(\d{2})$/.exec(String(s||''));return m?(+m[1])+'g'+(m[2]==='00'?'':m[2]):String(s||'')};
const lhxDn=d=>d===0?'CN':String(d+1);   /* thứ trong tuần theo cách ghi của bảng mẫu: 1 → "2" (Thứ Hai), 0 → "CN" */
/* ghi các thứ như bảng mẫu: "T2- T6", "T2,4,6", "T3,5,6,7", "T7", "T2- CN" */
function lhxDays(ds){const a=[...new Set(ds)].sort((x,y)=>(x||7)-(y||7)),n=a.map(d=>d||7);
 if(a.length>=3&&n[n.length-1]-n[0]===n.length-1)return'T'+lhxDn(a[0])+'- '+(a[a.length-1]===0?'CN':'T'+lhxDn(a[a.length-1]));
 return(a.length&&a[0]===0&&a.length===1)?'CN':'T'+a.map(lhxDn).join(',')}
/* tên giáo viên ngắn như bảng mẫu: chữ cuối của tên; hai giáo viên trùng chữ cuối thì lấy hai chữ cuối */
function lhxNames(ids){const w=id=>{const s=stBy(id);return s?s.n.trim().split(/\s+/):[]},cnt={};ids.forEach(id=>{const l=w(id).slice(-1)[0];if(l)cnt[l]=(cnt[l]||0)+1});
 const out={};ids.forEach(id=>{const p=w(id);out[id]=!p.length?'':cnt[p[p.length-1]]>1?p.slice(-2).join(' '):p[p.length-1]});return out}
const lhxLt=c=>{const t=LT.find(x=>x.c===c);if(!t)return'';const n=t.n.replace(/^Học\s+/i,'');return n.charAt(0).toUpperCase()+n.slice(1)};
const lhxMonths=()=>{const o=[];for(let i=-2;i<=3;i++){const d=pd(TODAY.slice(0,7)+'-01');d.setMonth(d.getMonth()+i);o.push(iso(d).slice(0,7))}return o};
const lhxMonthDays=m=>{const o=[];for(let d=m+'-01';d.slice(0,7)===m;d=addD(d,1))o.push(d);return o};
/* các dòng của bảng: mỗi dòng một bé ở một giờ học; giáo viên khác nhau theo ngày trong cùng giờ thì gộp một dòng (đỏ) */
function lhxRows(m){const days=lhxMonthDays(m),groups=new Map();
 DB.kids.filter(k=>k.st==='dang').forEach(k=>{
  DB.lich.filter(l=>l.type==='11'&&l.hs===k.id).forEach(l=>{
   const ws=new Set();days.forEach(d=>{const w=dow(d);if(l.day===w&&lOn(l,d)&&incIdW(k,w,d)!==l.id)ws.add(w)});
   if(!ws.size)return;
   const key=k.id+'|'+l.slot,g=groups.get(key)||{k,slot:l.slot,per:[]};
   [...ws].forEach(w=>g.per.push({w,gv:l.gv||'',lt:l.lt||''}));groups.set(key,g)})});
 const rows=[];
 groups.forEach(g=>{const gvs=[...new Set(g.per.map(p=>p.gv))],first=g.per.slice().sort((a,b)=>(a.w||7)-(b.w||7))[0];
  rows.push({k:g.k,slot:g.slot,lt:first.lt,gvs,per:g.per,main:first.gv})});
 const kidLts={};rows.forEach(r=>{(kidLts[r.k.id]=kidLts[r.k.id]||new Set()).add(r.lt)});
 const all=[...new Set(rows.flatMap(r=>r.gvs))],nm=lhxNames(all);
 rows.forEach(r=>{
  r.name=r.k.n+(r.k.bt?' bán trú':'');r.time=lhxSlot(r.slot);
  const pre=kidLts[r.k.id].size>1&&r.lt?lhxLt(r.lt)+' ':'';
  if(r.gvs.length>1){   /* nhiều giáo viên theo ngày: "Lưu: 2,4,6/ Phúc: 3,5,7" */
   const by={};r.per.forEach(p=>{(by[p.gv]=by[p.gv]||[]).push(p.w)});
   r.split=true;r.teacher='';r.days=Object.keys(by).sort((a,b)=>(Math.min(...by[a].map(x=>x||7)))-(Math.min(...by[b].map(x=>x||7)))).map(g=>(nm[g]||'?')+': '+by[g].slice().sort((x,y)=>(x||7)-(y||7)).map(lhxDn).join(',')).join('/ ');
   r.days=pre+r.days}
  else{r.split=false;r.teacher=nm[r.main]||'';r.days=pre+lhxDays(r.per.map(p=>p.w))}
  r.tn=nm[r.main]||''});
 const order=[...new Set(rows.map(r=>r.main))].sort((a,b)=>{const x=nm[a]||'',y=nm[b]||'';return!x?1:!y?-1:x.localeCompare(y,'vi')}),idx=new Map(order.map((g,i)=>[g,i]));
 rows.sort((a,b)=>idx.get(a.main)-idx.get(b.main)||String(a.slot).localeCompare(String(b.slot))||a.k.n.localeCompare(b.k.n,'vi'));
 rows.forEach(r=>{r.color=LHX_PAL[idx.get(r.main)%LHX_PAL.length]});
 return rows}
const lhxCol=n=>{let s='';for(;n>0;n=Math.floor((n-1)/26))s=String.fromCharCode(65+(n-1)%26)+s;return s};
async function lhxBook(m){
 await loadLib(typeof window.GB_EXCELJS==='string'?window.GB_EXCELJS:new URL('vendor/exceljs/exceljs.min.js',document.baseURI).href);
 const rows=lhxRows(m),days=lhxMonthDays(m),nd=days.length,last=6+nd,lc=lhxCol(last),[y,mo]=m.split('-'),
  wb=new ExcelJS.Workbook(),ws=wb.addWorksheet('T'+(+mo)+'.'+y.slice(2),{views:[{zoomScale:10,zoomScaleNormal:10}],properties:{defaultRowHeight:28.2,defaultColWidth:9.109375},
   pageSetup:{paperSize:9,orientation:'landscape',scale:28,fitToPage:true,fitToHeight:0},
   headerFooter:{}});
 ws.pageSetup.margins={left:0,right:0,top:0,bottom:0,header:0,footer:0};
 const T=(sz,b)=>({name:'Times New Roman',size:sz,bold:!!b,color:{argb:'FF000000'}}),side=s=>s?{style:s,color:{argb:'FF000000'}}:undefined,
  bd=(l,r,t,b)=>({left:side(l),right:side(r),top:side(t),bottom:side(b)}),fill=a=>({type:'pattern',pattern:'solid',fgColor:{argb:a}});
 [8.44140625,21,43.109375,38.109375,43.44140625,25].forEach((w,i)=>{ws.getColumn(i+1).width=w});
 for(let c=7;c<=last;c++)ws.getColumn(c).width=10.77734375;
 /* tiêu đề */
 ws.mergeCells('B2:'+lc+'2');const t=ws.getCell('B2');t.value='LỊCH CAN THIỆP CÁ NHÂN THÁNG '+mo+'-'+y;t.font=T(22,1);t.alignment={horizontal:'center',vertical:'middle'};ws.getRow(2).height=59.25;
 /* đầu bảng (hai hàng 3, 4) */
 ws.getRow(3).height=19.8;ws.getRow(4).height=43.2;
 [['A','STT',20,'center'],['B','Giờ',20,'center'],['C','Họ và Tên',20,'left'],['D','Lịch học',22,'center'],['E','Nhân sự \nphụ trách',22,'center'],['F','Ghi chú',22,'center']].forEach(([c,v,sz,h])=>{
  ws.mergeCells(c+'3:'+c+'4');const x=ws.getCell(c+'3');x.value=v;x.font=T(sz,1);x.alignment={horizontal:h,vertical:'middle',wrapText:c==='E'?true:undefined};
  const r3=c==='F'?bd('thick',0,'thick'):bd('thick','thick','thick'),r4=c==='F'?bd('thick',0,0,'thick'):bd('thick','thick',0,'thick');
  x.border=r3;ws.getCell(c+'4').border=r4});
 const dayL=(i,d)=>(i===0||dow(d)===1)?'thick':'thin',dayR=(i,d)=>(i===nd-1||dow(d)===0)?'thick':'thin';
 days.forEach((d,i)=>{const col=lhxCol(7+i),a=ws.getCell(col+'3'),b=ws.getCell(col+'4'),w=dow(d);
  a.value={formula:'IF(WEEKDAY('+col+'4)=1,"Chủ Nhật",IF(WEEKDAY('+col+'4)=2,"Thứ Hai",IF(WEEKDAY('+col+'4)=3,"Thứ Ba",IF(WEEKDAY('+col+'4)=4,"Thứ Tư",IF(WEEKDAY('+col+'4)=5,"Thứ Năm",IF(WEEKDAY('+col+'4)=6,"Thứ Sáu","Thứ Bảy"))))))',result:LHX_WD[w]};
  a.font=T(12,1);a.alignment={horizontal:'center',vertical:'middle'};a.border=bd(dayL(i,d),dayR(i,d),'thick','thin');
  const [yy,mm,dd]=d.split('-').map(Number);b.value=new Date(Date.UTC(yy,mm-1,dd));b.numFmt='[$-1010000]d/m';b.font=T(12,1);b.alignment={horizontal:'center',vertical:'middle'};b.border=bd('thick','thin','thin')});
 ws.autoFilter='A4:'+lc+'4';
 /* các dòng dữ liệu */
 rows.forEach((r,i)=>{const n=5+i,row=ws.getRow(n),top=i===0?'thick':'thin',bot=i===rows.length-1?'thick':'thin',F=fill(r.color),
  wrapD=r.days.length>(r.split?44:17),wrapC=r.name.length>18;
  row.height=(wrapD||wrapC)?67.95:60;
  const put=(c,v,o)=>{const x=ws.getCell(c+n);if(v!==undefined&&v!==null&&v!=='')x.value=v;x.font=o.font;x.alignment=o.al;x.fill=o.fill;x.border=o.bd;return x};
  const thin=bd('thin','thin','thin','thin'),thL=bd('thin',0,'thin','thin');
  put('A',i+1,{font:T(25,1),al:{horizontal:'center',vertical:'middle'},fill:fill('FFCCFFFF'),bd:thin});
  put('B',r.time,{font:T(25,1),al:{vertical:'middle'},fill:F,bd:thin});
  put('C',r.name,{font:T(25,1),al:{horizontal:'left',vertical:'middle',wrapText:wrapC||undefined},fill:F,bd:thin});
  if(r.split){ws.mergeCells('D'+n+':F'+n);put('D',r.days,{font:T(25,1),al:{horizontal:'center',vertical:'middle',wrapText:wrapD||undefined},fill:fill('FFFF0000'),bd:thin});['E','F'].forEach(c=>{ws.getCell(c+n).fill=fill('FFFF0000');ws.getCell(c+n).border=thin})}
  else{put('D',r.days,{font:T(25,1),al:{horizontal:'center',vertical:'middle',wrapText:wrapD||undefined},fill:F,bd:thL});
   put('E',r.teacher,{font:T(25,1),al:{horizontal:'center',vertical:'middle'},fill:F,bd:thin});
   put('F','',{font:T(25,1),al:{horizontal:'center',vertical:'middle',wrapText:true},fill:F,bd:thL})}
  days.forEach((d,j)=>{const x=ws.getCell(lhxCol(7+j)+n);x.font=T(22,0);x.fill=F;x.border=bd(dayL(j,d),dayR(j,d),top,bot)})});
 return{buf:await wb.xlsx.writeBuffer(),rows,name:'lich-can-thiep-ca-nhan-T'+(+mo)+'.'+y+'.xlsx'}}
const lhxSt=()=>S.lhx||(S.lhx={m:TODAY.slice(0,7)});
ACT.lhxl=()=>{if(!isLead())return false;lhxSt().m=lhxSt().m||TODAY.slice(0,7);S.modal={t:'lhx'}};
CHG.lhxm=v=>{lhxSt().m=v;return true};
MODALS.lhx=()=>{const m=lhxSt().m,rows=lhxRows(m),kids=new Set(rows.map(r=>r.k.id)).size;
 return mdl('Xuất Excel lịch can thiệp cá nhân',`<div class="f"><div><label for="lhx-m">Tháng</label><select id="lhx-m" data-c="lhxm">${opts(lhxMonths().map(x=>[x,mLabel(x)]),m)}</select></div>
 <p class="sm" style="margin:8px 0"><b>${rows.length}</b> dòng, <b>${kids}</b> bé. Bảng theo đúng mẫu "Lịch can thiệp cá nhân" của Trung tâm: mỗi ngày của tháng một cột, mỗi giáo viên một màu.</p>
 <p class="sm mu">Gồm bé chỉ học 1-1 và giờ 1-1 thêm của bé bán trú (ca 1-1 nằm trong gói bán trú không đưa vào). Lịch theo ca hằng tuần của tháng đã chọn, không gồm học bù và dạy thay.</p>
 <div class="acts" style="justify-content:flex-end;margin-top:12px"><button class="btn" type="button" data-a="mx">Đóng</button><button class="btn p" type="button" data-a="lhxgo"${rows.length?'':' disabled'}>Tải Excel</button></div></div>`)};
ACT.lhxgo=async()=>{if(!isLead())return false;const m=lhxSt().m;toast('Đang tạo tệp Excel...');
 try{const r=await lhxBook(m);if(!r.rows.length){toast('Tháng này chưa có ca 1-1 nào để xuất');return false}await saveFile(r.name,r.buf)}catch(e){toast('Không tạo được tệp Excel, hãy kiểm tra kết nối mạng');return false}
 S.modal=null}
