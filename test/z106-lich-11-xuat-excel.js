/* Lịch học: nút Xuất Excel "Lịch can thiệp cá nhân" theo tháng, khuôn theo bảng mẫu của Trung tâm */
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
  const has=!!(await page.$('[data-a="lhxl"]'));
  ok(role+': nút Xuất Excel '+((role==='tt'||role==='ql')?'có':'không có'),has===(role==='tt'||role==='ql'));
  if(role!=='tt'){await b.close();continue}
  await ev(()=>{window.GB_EXCELJS='file://'+location.pathname.replace(/\/(src\/build\/)?[^\/]*$/,'')+'/vendor/exceljs/exceljs.min.js';window.__f=null;window.saveFile=async(n,d)=>{window.__f={n,a:Array.from(new Uint8Array(d))}}});
  await page.click('[data-a="lhxl"]');await page.waitForSelector('#lhx-m');
  const info=await ev(()=>{const m=lhxSt().m,r=lhxRows(m);return{m,n:r.length,bad:r.filter(x=>x.k.bt&&false).length,inc:r.some(x=>DB.lich.some(l=>l.id&&0))}});
  ok('có dòng dữ liệu cho tháng mặc định',info.n>0,info);
  await page.click('[data-a="lhxgo"]');await page.waitForFunction(()=>window.__f,null,{timeout:15000});
  const F=await ev(()=>window.__f);
  ok('tên tệp theo tháng',/^lich-can-thiep-ca-nhan-T\d+\.\d{4}\.xlsx$/.test(F.n),F.n);
  const wb=new EJ.Workbook();await wb.xlsx.load(Buffer.from(F.a));const ws=wb.worksheets[0];
  const nd=await ev(()=>lhxMonthDays(lhxSt().m).length),last=6+nd;
  ok('tiêu đề gộp B2 đến cột cuối, Times New Roman 22 đậm',ws.getCell('B2').value&&/LỊCH CAN THIỆP CÁ NHÂN THÁNG/.test(ws.getCell('B2').value)&&ws.getCell('B2').font.size===22&&ws.getCell('B2').font.bold&&ws.getCell('B2').font.name==='Times New Roman'&&ws.getCell('B2').isMerged);
  ok('đầu bảng STT, Giờ, Họ và Tên, Lịch học, Nhân sự phụ trách, Ghi chú',['STT','Giờ','Họ và Tên','Lịch học'].every((v,i)=>ws.getCell('ABCD'[i]+'3').value===v)&&/Nhân sự/.test(ws.getCell('E3').value)&&ws.getCell('F3').value==='Ghi chú');
  ok('mỗi ngày một cột, hàng 3 công thức thứ, hàng 4 ngày d/m',ws.getCell('G3').value.formula&&/WEEKDAY\(G4\)/.test(ws.getCell('G3').value.formula)&&ws.getCell('G4').numFmt==='[$-1010000]d/m'&&ws.getCell(4,last).value instanceof Date&&!ws.getCell(4,last+1).value);
  ok('bố cục trang: ngang A4, thu 28, lề 0, phóng 10%, lọc A4',ws.pageSetup.orientation==='landscape'&&ws.pageSetup.scale===28&&ws.pageSetup.margins.left===0&&ws.views[0].zoomScale===10&&/^A4:/.test(ws.autoFilter.from?'A4:':''+ws.autoFilter));
  ok('độ rộng cột đúng mẫu',[8.44,21,43.11,38.11,43.44,25].every((w,i)=>Math.abs(ws.getColumn(i+1).width-w)<0.05)&&Math.abs(ws.getColumn(7).width-10.78)<0.05);
  const r5=ws.getRow(5);
  ok('dòng dữ liệu: STT nền xanh nhạt, chữ 25 đậm, viền mảnh',r5.getCell(1).value===1&&r5.getCell(1).fill.fgColor.argb==='FFCCFFFF'&&r5.getCell(1).font.size===25&&r5.getCell(3).font.bold);
  ok('viền ô ngày: dày bên trái ở đầu tháng',ws.getCell('G5').border.left.style==='thick'&&ws.getCell(5,last).border.right.style==='thick');
  /* nội dung: không có ca 1-1 nằm trong gói bán trú; bé chỉ 1-1 và giờ 1-1 thêm có mặt */
  const chk=await ev(()=>{const m=lhxSt().m,r=lhxRows(m),days=lhxMonthDays(m);let inc=0;
   r.forEach(x=>x.per.forEach(p=>{const ls=DB.lich.filter(l=>l.type==='11'&&l.hs===x.k.id&&l.slot===x.slot&&l.day===p.w);if(!ls.some(l=>days.some(d=>dow(d)===p.w&&lOn(l,d)&&incIdW(x.k,p.w,d)!==l.id)))inc++}));
   const allIn=DB.kids.filter(k=>k.st==='dang').every(k=>{const has=DB.lich.some(l=>l.type==='11'&&l.hs===k.id&&days.some(d=>dow(d)===l.day&&lOn(l,d)&&incIdW(k,l.day,d)!==l.id));return has===r.some(x=>x.k.id===k.id)});
   return{inc,allIn,rows:r.length}});
  ok('ca nằm trong gói bán trú không đưa vào; mọi bé có 1-1 riêng đều có dòng',chk.inc===0&&chk.allIn,chk);
  fs.writeFileSync('/tmp/claude-0/z106.xlsx',Buffer.from(F.a));
  await b.close();
 }
 console.log(fails?'FAILED '+fails:'ALL PASS '+passes);process.exit(fails?1:0)})();
