/* Hóa đơn học phí PDF: học phí tháng, lịch học trong tháng, thời khóa biểu; tt/vp và phụ huynh (bé của mình) */
const {open,login}=require('./h.js');
let fails=0,passes=0;
const ok=(n,c,x)=>{if(c){passes++;console.log('PASS',n)}else{fails++;console.log('FAIL',n,x===undefined?'':JSON.stringify(x).slice(0,600))}};
(async()=>{
 for(const role of ['tt','vp','ph']){
  const {b,page,errs}=await open();await login(page,role);
  const ev=(f,a)=>page.evaluate(f,a),W=ms=>page.waitForTimeout(ms||150);
  const kid=await ev(()=>{const k=myKids().find(x=>x.st==='dang'&&DB.lich.some(l=>l.hs===x.id&&l.type==='11'))||myKids()[0];window.__p=null;window.exportPDF=async(n,h)=>{window.__p={n,h}};
   S.hp={tab:'tq',m:CM,st:'',q:''};go('hp');render();return{id:k.id,n:k.n}});
  await page.waitForSelector('[data-a="hdopen"]');
  ok(role+': có nút xuất hóa đơn PDF',(await page.$$('[data-a="hdopen"]')).length>0);
  await page.click('[data-a="hdopen"]');await page.waitForSelector('#hd-m');
  const tx=await page.textContent('.mdl');
  ok(role+': hộp chọn tháng và các phần cần xuất',/Học phí của tháng/.test(tx)&&/Lịch học trong tháng/.test(tx)&&/Thời khóa biểu cố định/.test(tx),tx.slice(0,200));
  await page.click('[data-a="hdpdf"]');await W(300);
  const P=await ev(()=>window.__p);
  ok(role+': tạo PDF với tên tệp theo bé và tháng',P&&/^hoa-don-.+-\d{4}-\d{2}\.pdf$/.test(P.n),P&&P.n);
  ok(role+': nội dung có học phí, lịch học trong tháng, thời khóa biểu',P&&/HÓA ĐƠN HỌC PHÍ/.test(P.h)&&/CÒN PHẢI ĐÓNG/.test(P.h)&&/Lịch học tháng/.test(P.h)&&/Thời khóa biểu cố định/.test(P.h)&&P.h.includes('class="wkt'),P&&P.h.slice(0,300));
  const num=await ev(id=>{const k=kidBy(id),f=monthFee(k,CM);return{fee:fmt(f.fee),left:fmt(Math.max(0,f.due-f.paid))}},kid.id);
  ok(role+': số tiền khớp màn hình học phí',P.h.includes(num.fee)&&P.h.includes(num.left),num);
  await ev(()=>{document.querySelector('#hd-f').checked=false;document.querySelector('#hd-l').checked=false});
  await page.click('[data-a="hdpdf"]');await W(200);
  const P2=await ev(()=>window.__p);
  ok(role+': bỏ chọn thì không in phần học phí và lịch tháng',!/CÒN PHẢI ĐÓNG/.test(P2.h)&&!/Lịch học tháng/.test(P2.h)&&/Thời khóa biểu cố định/.test(P2.h));
  await ev(()=>{document.querySelector('#hd-t').checked=false});
  await page.click('[data-a="hdpdf"]');await W(150);
  ok(role+': bỏ chọn hết thì không tạo thêm',(await ev(()=>window.__p.h))===P2.h);
  ok(role+': không lỗi trang',errs.length===0,errs);
  await b.close()}
 {const {b,page}=await open();await login(page,'gv');
  const r=await page.evaluate(()=>{const k=DB.kids[0];return{can:hdCan(k.id)}});
  ok('giáo viên không có quyền xuất hóa đơn học phí',r.can===false,r);await b.close()}
 console.log(`\nKẾT QUẢ: ${passes} đạt, ${fails} lỗi`);process.exit(fails?1:0)})();
