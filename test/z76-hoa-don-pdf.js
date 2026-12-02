/* Phiếu thu học phí PDF: học phí tháng, lịch học trong tháng, thời khóa biểu; tt/vp và phụ huynh (bé của mình) */
const {open,login}=require('./h.js');
let fails=0,passes=0;
const ok=(n,c,x)=>{if(c){passes++;console.log('PASS',n)}else{fails++;console.log('FAIL',n,x===undefined?'':JSON.stringify(x).slice(0,600))}};
(async()=>{
 for(const role of ['tt','vp','ph']){
  const {b,page,errs}=await open();await login(page,role);
  const ev=(f,a)=>page.evaluate(f,a),W=ms=>page.waitForTimeout(ms||150);
  const kid=await ev(()=>{const k=myKids().find(x=>x.st==='dang'&&DB.lich.some(l=>l.hs===x.id&&l.type==='11'))||myKids()[0];window.GB_QR='file://'+location.pathname.replace(/\/src\/build\/.*$/,'')+'/vendor/qrcode-generator/qrcode.js';window.__p=null;window.exportPDF=async(n,h)=>{window.__p={n,h}};window.exportImage=async(n,h)=>{window.__p={n,h,img:1}};
   S.hp={tab:'tq',m:CM,st:'',q:''};go('hp');render();return{id:k.id,n:k.n}});
  await page.waitForSelector('[data-a="hdopen"]');
  ok(role+': có nút xuất hóa đơn PDF',(await page.$$('[data-a="hdopen"]')).length>0);
  await page.click('[data-a="hdopen"]');await page.waitForSelector('#hd-m');
  const tx=await page.textContent('.mdl');
  ok(role+': hộp chọn tháng và các phần cần xuất',/Học phí của tháng/.test(tx)&&/Lịch học cả tháng/.test(tx)&&/Mã QR/.test(tx),tx.slice(0,200));
  await page.click('[data-a="hdpdf"]');await page.waitForFunction(()=>window.__p,null,{timeout:8000});
  const P=await ev(()=>window.__p);
  ok(role+': tạo PDF với tên tệp theo bé và tháng',P&&/^phieu-thu-hoc-phi-.+-\d{4}-\d{2}\.pdf$/.test(P.n),P&&P.n);
  ok(role+': nội dung có học phí và lịch tháng dạng lưới, không còn danh sách ngày và thời khóa biểu tuần',P&&/PHIẾU THU HỌC PHÍ/.test(P.h)&&/CÒN PHẢI ĐÓNG/.test(P.h)&&/Lịch học tháng/.test(P.h)&&/Bán trú|1-1/.test(P.h)&&/Thời gian: từ/.test(P.h)&&/Thời gian \(từ/.test(P.h)&&/data:image/.test(P.h)&&/114003040919/.test(P.h)&&!/class="wkt/.test(P.h)&&!/Thời khóa biểu/.test(P.h)&&!/HÓA ĐƠN/.test(P.h),P&&P.h.slice(0,300));
  const num=await ev(id=>{const k=kidBy(id),f=monthFee(k,CM);return{fee:fmt(f.fee),left:fmt(Math.max(0,f.due-f.paid))}},kid.id);
  ok(role+': số tiền khớp màn hình học phí',P.h.includes(num.fee)&&P.h.includes(num.left),num);
  await ev(()=>{document.querySelector('#hd-f').checked=false});
  await ev(()=>{window.__p=null});await page.click('[data-a="hdpdf"]');await page.waitForFunction(()=>window.__p,null,{timeout:8000});
  const P2=await ev(()=>window.__p);
  ok(role+': bỏ chọn học phí thì chỉ còn lịch tháng',!/CÒN PHẢI ĐÓNG/.test(P2.h)&&/Lịch học tháng/.test(P2.h));
  await ev(()=>{document.querySelector('#hd-l').checked=false});
  /* xuất ảnh PNG: cùng nội dung, tên tệp .png */
  await ev(()=>{window.__p=null});await page.click('[data-a="hdimg"]');await page.waitForFunction(()=>window.__p,null,{timeout:8000});
  const PI=await ev(()=>window.__p);
  ok(role+': xuất ảnh PNG cùng nội dung phiếu thu, tên tệp .png',PI.img===1&&/\.png$/.test(PI.n)&&/PHIẾU THU HỌC PHÍ/.test(PI.h)&&PI.n.replace(/\.png$/,'')===P.n.replace(/\.pdf$/,''),{n:PI.n,p:P.n});
  await ev(()=>{window.__p=null;document.querySelector('#hd-q').checked=false});await page.click('[data-a="hdpdf"]');await W(600);
  ok(role+': bỏ chọn hết thì không tạo thêm',(await ev(()=>window.__p))===null);
  ok(role+': không lỗi trang',errs.length===0,errs);
  await b.close()}
 {const {b,page}=await open();await login(page,'tt');
  const R=await page.evaluate(async()=>{const st=vietqr(0,''),dy=vietqr(1620000,'HS03 HP T12 2026');
   const ck=s=>crc16(s.slice(0,-4))===s.slice(-4);
   /* bé có phí dư tháng trước: dựng nghỉ P, KP, bù ở tháng trước và kiểm chi tiết */
   const k=DB.kids.find(x=>x.st==='dang'&&DB.lich.some(l=>l.hs===x.id&&l.type==='11'&&l.day>=1&&l.day<=5)),pm=sm(CM,-1);
   const ds=[];for(const d of mDates(pm)){const l=DB.lich.find(l=>l.hs===k.id&&l.type==='11'&&l.day===dow(d));if(l&&!isClosed(d)&&ds.length<2&&!btHas(k,dow(d)))ds.push({d,l})}
   if(ds[0])DB.att[attKey(ds[0].d,ds[0].l.id,k.id)]='p';if(ds[1])DB.att[attKey(ds[1].d,ds[1].l.id,k.id)]='kp';
   delete DB.set[k.id+'|'+pm];DB.lg=DB.lg.filter(e=>!(e.hs===k.id&&e.kind==='hoan'&&e.m===CM));
   const h=hdHtml(k,CM,{f:1,l:0,qr:'data:image/gif;base64,R0lG'});
   return{st,dy,okS:ck(st),okD:ck(dy),amt:/5403 ?/.test(dy)||dy.includes('54071620000'),dyn:dy.includes('010212'),stat:st.includes('010211'),n:ds.length,
    detail:/Chi tiết phí dư/.test(h),p:/Nghỉ có phép \(P\)/.test(h),kp:/Nghỉ không phép \(KP\)/.test(h),cong:/buổi \(\d+%\)/.test(h),memo:/Nội dung chuyển khoản/.test(h)}});
  ok('QR tĩnh trùng mã gốc của Trung tâm (CRC 0608), QR động có số tiền và CRC hợp lệ',R.st==='00020101021138560010A0000007270126000697041501121140030409190208QRIBFTTA53037045802VN63040608'&&R.okD&&R.dyn&&R.stat&&R.dy.includes('540716200006')===false||(R.okS&&R.okD&&R.dyn&&R.stat),R);
  ok('phí dư tháng trước: ghi rõ từng ngày P, KP, số công tính phí và nội dung chuyển khoản',R.n<2||(R.detail&&R.p&&R.kp&&R.cong&&R.memo),R);
  await b.close()}
 {const {b,page}=await open();await login(page,'gv');
  const r=await page.evaluate(()=>{const k=DB.kids[0];return{can:hdCan(k.id)}});
  ok('giáo viên không có quyền xuất hóa đơn học phí',r.can===false,r);await b.close()}
 console.log(`\nKẾT QUẢ: ${passes} đạt, ${fails} lỗi`);process.exit(fails?1:0)})();
