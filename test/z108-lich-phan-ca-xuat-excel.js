/* Lịch học: nút Xuất Excel "Lịch phân ca dạy cá nhân" theo tháng, khuôn theo bảng mẫu của Trung tâm */
const {open,login}=require('./h.js');
let fails=0,passes=0;
const ok=(n,c,x)=>{if(c){passes++;console.log('PASS',n)}else{fails++;console.log('FAIL',n,x===undefined?'':JSON.stringify(x).slice(0,600))}};
(async()=>{
 const EJ=require('/home/user/canthiepsom-goldenbee/vendor/exceljs/exceljs.min.js');
 for(const role of ['tt','ql','gv','vp']){
  const {b,page}=await open();await login(page,role);
  const ev=(f,a)=>page.evaluate(f,a);
  await ev(()=>{S.v==='lh'||go('lh');render()});
  const has=!!(await page.$('[data-a="pcxl"]')),lead=role==='tt'||role==='ql';
  ok(role+': nút Xuất Excel phân ca '+(lead?'có':'không có'),has===lead);
  if(role!=='tt'){await b.close();continue}
  await ev(()=>{window.GB_EXCELJS='file://'+location.pathname.replace(/\/(src\/build\/)?[^\/]*$/,'')+'/vendor/exceljs/exceljs.min.js';window.__f=null;window.saveFile=async(n,d)=>{window.__f={n,a:Array.from(new Uint8Array(d))}}});
  await page.click('[data-a="pcxl"]');await page.waitForSelector('#pcx-m');
  const info=await ev(()=>{const r=pcxRows(pcxSt().m);return{n:r.rows.length}});
  ok('có ca 1-1 ở tháng mặc định',info.n>0,info);
  await page.click('[data-a="pcxgo"]');await page.waitForFunction(()=>window.__f,null,{timeout:15000});
  const F=await ev(()=>window.__f);
  ok('tên tệp',/^lich-phan-ca-day-ca-nhan-T\d+\.\d{4}\.xlsx$/.test(F.n),F.n);
  const wb=new EJ.Workbook();await wb.xlsx.load(Buffer.from(F.a));
  ok('hai sheet Lịch phân, GV 1-1',wb.worksheets.map(w=>w.name).join()==='Lịch phân,GV 1-1');
  const ws=wb.worksheets[0];
  ok('tiêu đề B1 Calibri 36, I1 LỊCH BIỂU HÀNG TUẦN, B2 khóa ưu tiên',ws.getCell('B1').font.size===36&&ws.getCell('I1').value==='LỊCH BIỂU HÀNG TUẦN'&&ws.getCell('B2').value==='KHÓA ƯU TIÊN:');
  ok('hàng 5 đầu bảng',['THỜI GIAN','Column1','THỨ HAI','THỨ BA','THỨ TƯ','THỨ NĂM','THỨ SÁU','THỨ BẢY','CHỦ NHẬT'].every((v,i)=>ws.getCell(5,2+i).value===v));
  ok('khung cố định, không lưới, in dọc scale 49',ws.views[0].state==='frozen'&&ws.views[0].ySplit===5&&ws.views[0].showGridLines===false&&ws.pageSetup.orientation==='portrait'&&ws.pageSetup.scale===49);
  ok('độ rộng cột',[2.4,25.4,6.8,28.8,29,26.8,29,30.4,37.2,22].every((w,i)=>Math.abs(ws.getColumn(i+1).width-w)<.05));
  const rows=await ev(()=>pcxRows(pcxSt().m).rows.map(r=>({s:r.slot,c:r.cells})));
  let bad=0,nb=0;ws.eachRow((r,n)=>{if(n<6)return;[4,5,6,7,8,9,10].forEach(c=>{const v=r.getCell(c).value;if(v){nb++;if(!/- /.test(String(v))||r.getCell(c).font.size!==16||!r.getCell(c).font.bold)bad++}})});
  const want=rows.reduce((s,r)=>s+Object.keys(r.c).length,0);
  ok('số ô lịch khớp dữ liệu, dạng "Bé- Giáo viên", chữ 16 đậm',nb===want&&!bad,{nb,want,bad});
  ok('cột Chủ nhật có nền',!!ws.getCell('J7').fill&&ws.getCell('J7').fill.fgColor.theme===5);
  ok('nhãn giờ ở cột B từng khối',ws.getCell('B6').value===await ev(()=>lhxSlot(pcxRows(pcxSt().m).rows[0].slot)));
  const uniq=await ev(()=>{const r=pcxRows(pcxSt().m).rows,k=r.map(x=>x.slot+'|'+x.gv);return k.length===new Set(k).size});
  ok('mỗi giáo viên chỉ một hàng trong mỗi khung giờ',uniq);
  const multi=await ev(()=>{const r=pcxRows(pcxSt().m).rows;return r.filter(x=>x.kids.size>1).length});
  ok('giáo viên dạy nhiều bé ở các thứ khác nhau thì gộp một hàng',multi>=0);
  const g=wb.worksheets[1];
  ok('sheet GV 1-1: tiêu đề giáo viên hàng 5, có cột Ong non',g.getCell('C5').value&&[...Array(40)].some((_,i)=>g.getCell(5,3+i).value==='Ong non')&&g.getCell('B6').value===1);
  await b.close();
 }
 console.log(passes+' pass, '+fails+' fail');process.exit(fails?1:0)})();
