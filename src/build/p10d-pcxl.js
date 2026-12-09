/* ===== Xuất Excel "Lịch phân ca dạy cá nhân" theo tháng (Lịch học → nút Xuất Excel phân ca) =====
   Khuôn theo bảng mẫu của Trung tâm (Lịch phân ca dạy cá nhân T11.2026, sheet "Lịch phân" và "GV 1-1"): lưới tuần THỜI GIAN × THỨ HAI … CHỦ NHẬT,
   mỗi ô "Tên bé- Giáo viên" (chữ Times New Roman 16 đậm, viền mỏng), cột Chủ nhật tô màu, từng khung giờ một khối dòng đánh số, khung cố định 5 hàng đầu.
   Sheet "GV 1-1": mỗi giáo viên một cột, liệt kê các bé đang dạy 1-1 (kèm ngày học khi không đủ T2- T7), thêm cột giáo viên lớp Ong non, Ong mật.
   Gồm mọi ca 1-1 hằng tuần của bé đang học (cả ca 1-1 trong gói bán trú, vì giáo viên cần biết giờ dạy); lịch hằng tuần của tháng đã chọn, không gồm học bù và dạy thay.
   Dùng chung ExcelJS và hàm của p10b-lhxl.js. Chỉ đọc. */
const pcxKid=k=>k.n+(k.nick?' ('+k.nick+')':'');
function pcxRows(m){const days=lhxMonthDays(m),les=[];
 DB.kids.filter(k=>k.st==='dang').forEach(k=>{
  DB.lich.filter(l=>l.type==='11'&&l.hs===k.id&&l.slot).forEach(l=>{
   const ws=new Set();days.forEach(d=>{if(dow(d)===l.day&&lOn(l,d))ws.add(l.day)});if(!ws.size)return;
   les.push({slot:l.slot,k,gv:l.gv||'',w:l.day})})});
 const ids=[...new Set(les.map(x=>x.gv).filter(Boolean))],nm=lhxNames(ids),by=new Map();
 /* mỗi giáo viên một hàng trong từng khung giờ: các bé giáo viên đó dạy ở những thứ khác nhau cùng nằm một hàng, nhìn biết giáo viên đã kín suất */
 les.forEach(x=>{const kk=x.slot+'|'+x.gv;if(!by.has(kk))by.set(kk,{slot:x.slot,gv:x.gv,tn:nm[x.gv]||'',cells:{},kids:new Set()});
  const r=by.get(kk),nmk=pcxKid(x.k),t=r.tn?nmk+'- '+r.tn:nmk;r.kids.add(nmk);
  r.cells[x.w]=r.cells[x.w]?r.cells[x.w]+' + '+t:t});
 const rows=[...by.values()];rows.forEach(r=>{r.name=[...r.kids].join(' ')});
 rows.sort((a,b)=>a.slot.localeCompare(b.slot)||(a.tn||'\uffff').localeCompare(b.tn||'\uffff','vi'));return{rows,nm,les}}
async function pcxBook(m){
 await loadLib(typeof window.GB_EXCELJS==='string'?window.GB_EXCELJS:new URL('vendor/exceljs/exceljs.min.js',document.baseURI).href);
 const {rows,nm,les}=pcxRows(m),[y,mo]=m.split('-'),wb=new ExcelJS.Workbook(),
  ws=wb.addWorksheet('Lịch phân',{properties:{tabColor:{argb:'FF0066CC'},defaultRowHeight:15},views:[{state:'frozen',xSplit:0,ySplit:5,topLeftCell:'A6',showGridLines:false,zoomScale:68,zoomScaleNormal:51}],
   pageSetup:{paperSize:9,orientation:'portrait',scale:49,fitToPage:true,fitToWidth:1,fitToHeight:1}});
 ws.pageSetup.margins={left:0,right:0,top:0,bottom:0,header:0,footer:0};
 const sd=s=>s?{style:s,color:{argb:'FF000000'}}:undefined,TH={left:sd('thin'),right:sd('thin'),top:sd('thin'),bottom:sd('thin')},
  C10={name:'Calibri',size:10,color:{theme:1}},T16=b=>({name:'Times New Roman',size:16,bold:!!b,color:{theme:1}}),SUNF={type:'pattern',pattern:'solid',fgColor:{theme:5,tint:0.3999755851924192}};
 [2.4,25.4,6.8,28.8,29,26.8,29,30.4,37.2,22].forEach((w,i)=>{ws.getColumn(i+1).width=w});
 const [yy,mm]=[+y,+mo],b1=ws.getCell('B1');b1.value=new Date(Date.UTC(yy,mm-1,1));b1.numFmt='mm-dd-yy';b1.font={name:'Calibri',size:36,color:{argb:'FF1F3864'}};b1.alignment={horizontal:'left'};
 for(let c=2;c<=10;c++)ws.getCell(1,c).border={bottom:{style:'thick',color:{argb:'FF1F3864'}}};
 const i1=ws.getCell('I1');i1.value='LỊCH BIỂU HÀNG TUẦN';i1.font={name:'Calibri',size:10,bold:true,color:{argb:'FF1F3864'}};i1.alignment={horizontal:'right'};
 const b2=ws.getCell('B2');b2.value='KHÓA ƯU TIÊN:';b2.font={name:'Calibri',size:10,color:{argb:'FF2F5496'}};b2.alignment={horizontal:'left'};
 ws.getRow(1).height=46.5;ws.getRow(5).height=30;
 ['THỜI GIAN','Column1','THỨ HAI','THỨ BA','THỨ TƯ','THỨ NĂM','THỨ SÁU','THỨ BẢY','CHỦ NHẬT'].forEach((v,i)=>{const x=ws.getCell(5,2+i);x.value=v;x.font=C10;x.alignment={horizontal:'center',vertical:'middle'}});
 const DC=[1,2,3,4,5,6,0];let r=6,prev='',n=0;
 rows.forEach(o=>{if(o.slot!==prev){if(prev){ws.getRow(r).height=45;r++}prev=o.slot;n=0;
   const t=ws.getCell(r,2);t.value=lhxSlot(o.slot);t.font=T16(0);t.alignment={horizontal:'center',vertical:'middle'}}
  n++;const row=ws.getRow(r);row.height=Math.max(...Object.values(o.cells).map(t=>t.length))>24?51:45;
  const c=ws.getCell(r,3);c.value=n;c.font=T16(0);c.alignment={horizontal:'center',vertical:'middle'};c.border=TH;
  DC.forEach((w,j)=>{const x=ws.getCell(r,4+j);x.font=T16(1);x.alignment={vertical:'middle',wrapText:true};x.border=TH;if(w===0)x.fill=SUNF;if(o.cells[w])x.value=o.cells[w]});r++});
 for(let k=0;k<3;k++){ws.getRow(r+k).height=30}
 /* sheet GV 1-1: mỗi giáo viên một cột, các bé đang dạy; cột cuối là giáo viên lớp bán trú */
 const g=wb.addWorksheet('GV 1-1',{properties:{defaultRowHeight:24,defaultColWidth:22.4},pageSetup:{paperSize:9,orientation:'landscape'}});
 const per=new Map(),agg={};les.forEach(x=>{if(!x.gv)return;const kk=x.gv+'|'+x.k.id;(agg[kk]=agg[kk]||{id:x.gv,n:pcxKid(x.k),d:new Set()}).d.add(x.w)});
 Object.values(agg).forEach(o=>{(per.get(o.id)||per.set(o.id,[]).get(o.id)).push({n:o.n,d:[...o.d]})});
 const tids=[...per.keys()].sort((a,b)=>(nm[a]||'').localeCompare(nm[b]||'','vi')),full=[1,2,3,4,5,6].join();
 const gcols=DB.groups.slice(0,2).map((gr,i)=>({h:BTN[i],v:grTs(gr).map(i=>{const s=stBy(i);return s?s.n.trim().split(/\s+/).slice(-1)[0]:''}).filter(Boolean)}));
 const F18=b=>({name:'Calibri',size:18,bold:!!b,color:{theme:1}}),HF={type:'pattern',pattern:'solid',fgColor:{theme:5,tint:0.3999755851924192}};
 const cols=[...tids.map(id=>({h:nm[id],v:per.get(id).sort((a,b)=>a.n.localeCompare(b.n,'vi')).map(x=>x.n+(x.d.slice().sort((p,q)=>(p||7)-(q||7)).join()===full||x.d.length>=6?'':' '+lhxDays(x.d)))})),...gcols];
 const hr=g.getRow(5);cols.forEach((c,i)=>{const x=hr.getCell(3+i);x.value=c.h;x.font=F18(1);x.fill=HF;x.border=TH;x.alignment={horizontal:'center',vertical:'middle',wrapText:true}});
 const mx=Math.max(0,...cols.map(c=>c.v.length));
 for(let i=0;i<mx;i++){const rw=g.getRow(6+i);rw.height=25;const nn=rw.getCell(2);nn.value=i+1;nn.font=F18(0);nn.border=TH;nn.alignment={horizontal:'center',vertical:'middle'};
  cols.forEach((c,j)=>{const x=rw.getCell(3+j);if(c.v[i])x.value=c.v[i];x.font=F18(0);x.border=TH;x.alignment={vertical:'middle',wrapText:true}})}
 g.getColumn(2).width=12.8;
 return{buf:await wb.xlsx.writeBuffer(),rows,name:'lich-phan-ca-day-ca-nhan-T'+(+mo)+'.'+y+'.xlsx'}}
const pcxSt=()=>S.pcx||(S.pcx={m:TODAY.slice(0,7)});
ACT.pcxl=()=>{if(!isLead())return false;pcxSt().m=pcxSt().m||TODAY.slice(0,7);S.modal={t:'pcx'}};
CHG.pcxm=v=>{pcxSt().m=v;return true};
MODALS.pcx=()=>{const m=pcxSt().m,{rows,les}=pcxRows(m),nk=new Set(les.map(x=>x.k.id)).size;
 return mdl('Xuất Excel lịch phân ca dạy',`<div class="f"><div><label for="pcx-m">Tháng</label><select id="pcx-m" data-c="pcxm">${opts(lhxMonths().map(x=>[x,mLabel(x)]),m)}</select></div>
 <p class="sm" style="margin:8px 0"><b>${nk}</b> bé, <b>${rows.length}</b> dòng (mỗi giáo viên một dòng trong từng khung giờ). Bảng theo đúng mẫu "Lịch phân ca dạy cá nhân" của Trung tâm: lưới tuần Thứ Hai đến Chủ nhật, mỗi ô "Tên bé- Giáo viên", kèm sheet "GV 1-1" liệt kê bé theo từng giáo viên.</p>
 <p class="sm mu">Gồm mọi ca 1-1 hằng tuần của bé đang học (kể cả ca 1-1 trong gói bán trú). Không gồm học bù và dạy thay.</p>
 <div class="acts" style="justify-content:flex-end;margin-top:12px"><button class="btn" type="button" data-a="mx">Đóng</button><button class="btn p" type="button" data-a="pcxgo"${rows.length?'':' disabled'}>Tải Excel</button></div></div>`)};
ACT.pcxgo=async()=>{if(!isLead())return false;const m=pcxSt().m;toast('Đang tạo tệp Excel...');
 try{const r=await pcxBook(m);if(!r.rows.length){toast('Tháng này chưa có ca 1-1 nào để xuất');return false}await saveFile(r.name,r.buf)}catch(e){toast('Không tạo được tệp Excel, hãy kiểm tra kết nối mạng');return false}
 S.modal=null}
