/* ===== Xuất Excel "Lịch can thiệp bán trú" theo tháng (Lịch học → nút Xuất Excel bán trú) =====
   Khuôn theo bảng mẫu của Trung tâm (Lịch can thiệp bán trú T12.2026, sheet T9): tiêu đề, cột STT / Họ và Tên (màu theo lớp: Ong non hồng, Ong mật vàng) /
   Lịch học (T2- T7, T2- T6, kèm "(T7 1-1)" khi có ca 1-1 ngoài ngày bán trú) / Nhân sự phụ trách (giáo viên ca 1-1 nằm trong gói bán trú; chưa có ca thì giáo viên lớp),
   rồi mỗi ngày của tháng một cột (thứ bằng công thức WEEKDAY, ngày d/m), viền dày theo tuần. Dùng chung ExcelJS, hàm và hằng của p10b-lhxl.js. Chỉ đọc. */
const BTX_COL=['FFFF93FC','FFFFE699'];
const btxName=k=>k.n+(k.nick?' ('+k.nick+')':'');
function btxRows(m){const days=lhxMonthDays(m),rows=[];
 DB.kids.filter(k=>k.st==='dang'&&k.bt&&k.gr).forEach(k=>{
  const bd=new Set(),ex=new Set();let inc='';
  days.forEach(d=>{const w=dow(d);if(btHasOn(k,d))bd.add(w);
   DB.lich.forEach(l=>{if(l.type!=='11'||l.hs!==k.id||l.day!==w||!lOn(l,d))return;if(incIdW(k,w,d)===l.id){if(!inc)inc=l.gv||''}else if(!btHasOn(k,d))ex.add(w)})});
  if(!bd.size)return;
  const gi=Math.max(0,DB.groups.findIndex(g=>g.id===k.gr)),g=DB.groups[gi],ids=inc?[inc]:(g?grTs(g):[]);
  rows.push({k,gi,days:[...bd],ex:[...ex],ids,inc})});
 const all=[...new Set(rows.flatMap(r=>r.ids))],nm=lhxNames(all);
 rows.forEach(r=>{r.name=btxName(r.k);r.sched=lhxDays(r.days)+(r.ex.length?' ('+lhxDays(r.ex)+' 1-1)':'');r.teacher=r.inc?(nm[r.inc]||''):r.ids.map(i=>nm[i]).filter(Boolean).join(' + ');r.color=BTX_COL[r.gi%2]});
 rows.sort((a,b)=>b.days.length-a.days.length||a.gi-b.gi||a.k.n.localeCompare(b.k.n,'vi'));return rows}
async function btxBook(m){
 await loadLib(typeof window.GB_EXCELJS==='string'?window.GB_EXCELJS:new URL('vendor/exceljs/exceljs.min.js',document.baseURI).href);
 const rows=btxRows(m),days=lhxMonthDays(m),nd=days.length,last=4+nd,lc=lhxCol(last),[y,mo]=m.split('-'),
  wb=new ExcelJS.Workbook(),ws=wb.addWorksheet('T'+(+mo),{views:[{zoomScale:31,zoomScaleNormal:10}],properties:{defaultRowHeight:13.8,defaultColWidth:9.109375},
   pageSetup:{paperSize:9,orientation:'landscape',scale:26,fitToPage:true,fitToWidth:1,fitToHeight:0,printArea:'B1:'+lhxCol(Math.min(last,35))+(3+rows.length+4)}});
 ws.pageSetup.margins={left:0.25,right:0.25,top:0.75,bottom:0.75,header:0.3,footer:0.3};
 const T=(sz,b)=>({name:'Times New Roman',size:sz,bold:!!b,color:{argb:'FF000000'}}),sd=s=>s?{style:s,color:{argb:'FF000000'}}:undefined,
  bd=(l,r,t,b)=>({left:sd(l),right:sd(r),top:sd(t),bottom:sd(b)}),fill=a=>({type:'pattern',pattern:'solid',fgColor:{argb:a}}),WH='FFFFFFFF',TH=bd('thin','thin','thin','thin');
 [10.44140625,48.77734375,27.109375,42.109375].forEach((w,i)=>{ws.getColumn(i+1).width=w});
 for(let c=5;c<=last;c++)ws.getColumn(c).width=c<=28?14:c===29?14.33203125:13.109375;
 ws.mergeCells('B1:'+lhxCol(Math.min(last,31))+'1');const t=ws.getCell('B1');t.value='LỊCH CAN THIỆP BÁN TRÚ THÁNG '+mo+' - '+y;t.font=T(30,1);t.alignment={horizontal:'center',vertical:'middle'};
 ws.getRow(1).height=59.25;ws.getRow(2).height=58.8;ws.getRow(3).height=30.45;
 [['A','STT','center'],['B','Họ và Tên',undefined],['C','Lịch học','center'],['D','Nhân sự \nphụ trách','center']].forEach(([c,v,h])=>{
  ws.mergeCells(c+'2:'+c+'3');const x=ws.getCell(c+'2');x.value=v;x.font=T(27,1);x.alignment={horizontal:h,vertical:'middle',wrapText:c==='D'?true:undefined};x.border=TH;ws.getCell(c+'3').border=TH});
 const L=(i,d)=>(i===0||dow(d)===1)?'thick':undefined,R=(i,d)=>(i===nd-1||dow(d)===0)?'thick':'thin';
 days.forEach((d,i)=>{const col=lhxCol(5+i),a=ws.getCell(col+'2'),b=ws.getCell(col+'3'),w=dow(d);
  a.value={formula:'IF(WEEKDAY('+col+'3)=1,"Chủ Nhật",IF(WEEKDAY('+col+'3)=2,"Thứ Hai",IF(WEEKDAY('+col+'3)=3,"Thứ Ba",IF(WEEKDAY('+col+'3)=4,"Thứ Tư",IF(WEEKDAY('+col+'3)=5,"Thứ Năm",IF(WEEKDAY('+col+'3)=6,"Thứ Sáu","Thứ Bảy"))))))',result:LHX_WD[w]};
  a.font=T(12,1);a.alignment={horizontal:'center',vertical:'middle'};a.border=bd(L(i,d)||'thin',R(i,d),'medium','thin');
  const [yy,mm,dd]=d.split('-').map(Number);b.value=new Date(Date.UTC(yy,mm-1,dd));b.numFmt='[$-1010000]d/m';b.font=T(12,1);b.alignment={horizontal:'center',vertical:'middle'};b.border=bd(undefined,'thin','thin')});
 ws.autoFilter='A2:'+lc+'2';
 rows.forEach((r,i)=>{const n=4+i,row=ws.getRow(n),top=i===0?'thick':'thin';row.height=81.45;
  const put=(c,v,o)=>{const x=ws.getCell(c+n);if(v!==undefined&&v!=='')x.value=v;x.font=o.f;x.alignment=o.a;if(o.fl)x.fill=fill(o.fl);x.border=o.b};
  put('A',i+1,{f:T(27,1),a:{horizontal:'center',vertical:'middle'},b:TH});
  put('B',r.name,{f:T(30,1),a:{horizontal:'left',vertical:'middle',wrapText:r.name.length>20||undefined},fl:r.color,b:TH});
  put('C',r.sched,{f:T(30,1),a:{horizontal:'center',vertical:'middle',wrapText:r.sched.length>8||undefined},b:TH});
  put('D',r.teacher,{f:T(30,1),a:{horizontal:'center',vertical:'middle'},b:bd('thin',undefined,'thin','thin')});
  days.forEach((d,j)=>{const x=ws.getCell(lhxCol(5+j)+n);x.font=T(22,0);x.fill=fill(WH);x.border=bd(L(j,d)||'thin',R(j,d),top,'thin')})});
 return{buf:await wb.xlsx.writeBuffer(),rows,name:'lich-can-thiep-ban-tru-T'+(+mo)+'.'+y+'.xlsx'}}
const btxSt=()=>S.btx||(S.btx={m:TODAY.slice(0,7)});
ACT.btxl=()=>{if(!isLead())return false;btxSt().m=btxSt().m||TODAY.slice(0,7);S.modal={t:'btx'}};
CHG.btxm=v=>{btxSt().m=v;return true};
MODALS.btx=()=>{const m=btxSt().m,rows=btxRows(m),on=rows.filter(r=>r.gi===0).length,mat=rows.filter(r=>r.gi===1).length;
 return mdl('Xuất Excel lịch can thiệp bán trú',`<div class="f"><div><label for="btx-m">Tháng</label><select id="btx-m" data-c="btxm">${opts(lhxMonths().map(x=>[x,mLabel(x)]),m)}</select></div>
 <p class="sm" style="margin:8px 0"><b>${rows.length}</b> bé (Ong non ${on}, Ong mật ${mat}). Bảng theo đúng mẫu "Lịch can thiệp bán trú" của Trung tâm: mỗi ngày của tháng một cột, Ong non màu hồng, Ong mật màu vàng.</p>
 <p class="sm mu">Gồm các bé đang học bán trú. Nhân sự phụ trách là giáo viên ca 1-1 trong gói bán trú của bé; bé chưa có ca thì ghi giáo viên lớp. Lịch hằng tuần của tháng đã chọn.</p>
 <div class="acts" style="justify-content:flex-end;margin-top:12px"><button class="btn" type="button" data-a="mx">Đóng</button><button class="btn p" type="button" data-a="btxgo"${rows.length?'':' disabled'}>Tải Excel</button></div></div>`)};
ACT.btxgo=async()=>{if(!isLead())return false;const m=btxSt().m;toast('Đang tạo tệp Excel...');
 try{const r=await btxBook(m);if(!r.rows.length){toast('Tháng này chưa có bé bán trú nào để xuất');return false}await saveFile(r.name,r.buf)}catch(e){toast('Không tạo được tệp Excel, hãy kiểm tra kết nối mạng');return false}
 S.modal=null}
