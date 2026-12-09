/* Lịch học: nút Xuất Excel "Lịch can thiệp bán trú" theo tháng, khuôn theo bảng mẫu của Trung tâm */
const {open,login}=require('./h.js');
const fs=require('fs');
let fails=0,passes=0;
const ok=(n,c,x)=>{if(c){passes++;console.log('PASS',n)}else{fails++;console.log('FAIL',n,x===undefined?'':JSON.stringify(x).slice(0,600))}};
(async()=>{
 const EJ=require('/home/user/canthiepsom-goldenbee/vendor/exceljs/exceljs.min.js');
 for(const role of ['tt','ql','gv','vp']){
  const {b,page}=await open();await login(page,role);
  const ev=(f,a)=>page.evaluate(f,a);
  await ev(()=>{S.v==='lh'||go('lh');render()});
  const has=!!(await page.$('[data-a="btxl"]')),lead=role==='tt'||role==='ql';
  ok(role+': nút Xuất Excel bán trú '+(lead?'có':'không có'),has===lead);
  if(role!=='tt'){await b.close();continue}
  await ev(()=>{window.GB_EXCELJS='file://'+location.pathname.replace(/\/(src\/build\/)?[^\/]*$/,'')+'/vendor/exceljs/exceljs.min.js';window.__f=null;window.saveFile=async(n,d)=>{window.__f={n,a:Array.from(new Uint8Array(d))}}});
  await page.click('[data-a="btxl"]');await page.waitForSelector('#btx-m');
  const info=await ev(()=>{const r=btxRows(btxSt().m);return{n:r.length,gi:[...new Set(r.map(x=>x.gi))]}});
  ok('có bé bán trú ở tháng mặc định',info.n>0,info);
  await page.click('[data-a="btxgo"]');await page.waitForFunction(()=>window.__f,null,{timeout:15000});
  const F=await ev(()=>window.__f);
  ok('tên tệp theo tháng',/^lich-can-thiep-ban-tru-T\d+\.\d{4}\.xlsx$/.test(F.n),F.n);
  const wb=new EJ.Workbook();await wb.xlsx.load(Buffer.from(F.a));const ws=wb.worksheets[0];
  const days=await ev(()=>lhxMonthDays(btxSt().m)),nd=days.length,last=4+nd;
  ok('tiêu đề gộp B1, Times New Roman 30 đậm',/^LỊCH CAN THIỆP BÁN TRÚ THÁNG \d\d - \d{4}$/.test(ws.getCell('B1').value)&&ws.getCell('B1').font.size===30&&ws.getCell('B1').isMerged);
  ok('đầu bảng STT, Họ và Tên, Lịch học, Nhân sự phụ trách gộp hai hàng',['STT','Họ và Tên','Lịch học'].every((v,i)=>ws.getCell('ABC'[i]+'2').value===v)&&/Nhân sự/.test(ws.getCell('D2').value)&&ws.getCell('A2').isMerged&&ws.getCell('D3').isMerged);
  ok('mỗi ngày một cột: hàng 2 công thức thứ, hàng 3 ngày d/m',/WEEKDAY\(E3\)/.test(ws.getCell('E2').value.formula)&&ws.getCell('E3').numFmt==='[$-1010000]d/m'&&ws.getCell(3,last).value instanceof Date&&!ws.getCell(3,last+1).value);
  ok('độ rộng cột, chiều cao hàng, in ngang scale 26, lọc A2',Math.abs(ws.getColumn(2).width-48.78)<.05&&Math.abs(ws.getColumn(4).width-42.11)<.05&&Math.abs(ws.getColumn(5).width-14)<.05&&ws.getRow(1).height===59.25&&ws.getRow(4).height===81.45&&ws.pageSetup.orientation==='landscape'&&ws.pageSetup.scale===26&&ws.views[0].zoomScale===31);
  const r4=ws.getRow(4);
  ok('dòng bé: tên nền hồng hoặc vàng theo lớp, chữ 30 đậm; STT 27 đậm',['FFFF93FC','FFFFE699'].includes(r4.getCell(2).fill.fgColor.argb)&&r4.getCell(2).font.size===30&&r4.getCell(1).font.size===27&&r4.getCell(1).value===1);
  ok('ô ngày nền trắng, dòng đầu viền trên dày, viền dày đầu tháng',r4.getCell(5).fill.fgColor.argb==='FFFFFFFF'&&r4.getCell(5).border.top.style==='thick'&&r4.getCell(5).border.left.style==='thick'&&ws.getCell(5,5).border.top.style==='thin'&&ws.getCell(4,last).border.right.style==='thick');
  const chk=await ev(()=>{const r=btxRows(btxSt().m),m=btxSt().m;const ids=new Set(DB.kids.filter(k=>k.st==='dang'&&k.bt&&k.gr).map(k=>k.id));return{n:r.length,all:r.every(x=>ids.has(x.k.id)),cls:r.every(x=>x.gi===0||x.gi===1),sch:r.every(x=>/^T/.test(x.sched)),dup:new Set(r.map(x=>x.k.id)).size===r.length}});
  ok('chỉ bé đang học bán trú, không trùng, lịch dạng T2- T6',chk.all&&chk.cls&&chk.sch&&chk.dup,chk);
  fs.writeFileSync('/tmp/claude-0/z107.xlsx',Buffer.from(F.a));
  await b.close();
 }
 console.log(fails?'FAILED '+fails:'ALL PASS '+passes);process.exit(fails?1:0)})();
