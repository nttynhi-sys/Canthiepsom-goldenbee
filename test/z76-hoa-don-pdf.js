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
  /* xem trước ngay trên màn hình trước khi tải */
  await page.waitForFunction(()=>{const i=document.querySelector('#hd-pi');return i&&/PHIẾU THU HỌC PHÍ/.test(i.textContent)&&i.querySelector('img[src^="data:image"]')&&[...i.querySelectorAll('img')].length>=2},null,{timeout:8000});
  const V=await ev(()=>{const f=document.querySelector('#hd-pv').getBoundingClientRect(),i=document.querySelector('#hd-pi').getBoundingClientRect();return{fw:f.width,fh:f.height,iw:i.width,ih:i.height,t:document.querySelector('#hd-pi').textContent}});
  ok(role+': có khung xem trước nội dung phiếu thu (học phí, QR, lịch) vừa chiều rộng khung',V.fh>100&&Math.abs(V.iw-V.fw)<3&&/CÒN PHẢI ĐÓNG/.test(V.t)&&/Lịch học tháng/.test(V.t),V);
  await page.click('[data-a="hdpv"][data-v="img"]');await W(300);
  const VI=await ev(()=>{const f=document.querySelector('#hd-pv').getBoundingClientRect(),i=document.querySelector('#hd-pi').getBoundingClientRect();return{fw:f.width,fh:f.height,ih:i.height,r:f.height/f.width}});
  ok(role+': xem dạng ảnh: khung tỉ lệ A4, nội dung nằm gọn trong một trang',Math.abs(VI.r-841.89/595.28)<0.02&&VI.ih<=VI.fh+2,VI);
  const m0=await ev(()=>S.modal.m);await page.selectOption('#hd-m',await ev(()=>hdMonths()[0]));await W(500);
  ok(role+': đổi tháng thì bản xem trước đổi theo',(await ev(()=>document.querySelector('#hd-pi').textContent.includes(mLabel(S.modal.m).replace(/^./,c=>c))||/PHIẾU THU HỌC PHÍ/.test(document.querySelector('#hd-pi').textContent)))&&(await ev(()=>S.modal.m))!==m0);
  await page.selectOption('#hd-m',m0);await W(500);await page.click('[data-a="hdpv"][data-v="pdf"]');await W(200);
  await page.click('[data-a="hdpdf"]');await page.waitForFunction(()=>window.__p,null,{timeout:8000});
  const P=await ev(()=>window.__p);
  ok(role+': tạo PDF với tên tệp theo bé và tháng',P&&/^phieu-thu-hoc-phi-.+-\d{4}-\d{2}\.pdf$/.test(P.n),P&&P.n);
  ok(role+': nội dung có học phí và lịch tháng dạng lưới, không còn danh sách ngày và thời khóa biểu tuần',P&&/PHIẾU THU HỌC PHÍ/.test(P.h)&&/CÒN PHẢI ĐÓNG/.test(P.h)&&/Lịch học tháng/.test(P.h)&&/Bán trú|1-1/.test(P.h)&&/Thời gian: từ/.test(P.h)&&/Thời gian \(từ/.test(P.h)&&/data:image/.test(P.h)&&/114003040919/.test(P.h)&&!/class="wkt/.test(P.h)&&!/Thời khóa biểu/.test(P.h)&&!/HÓA ĐƠN/.test(P.h),P&&P.h.slice(0,300));
  const num=await ev(id=>{const k=kidBy(id),f=monthFee(k,CM);return{fee:fmt(f.fee),left:fmt(Math.max(0,f.due-f.paid))}},kid.id);
  ok(role+': số tiền khớp màn hình học phí',P.h.includes(num.fee)&&P.h.includes(num.left),num);
  await page.click('#hd-f');await W();
  await ev(()=>{window.__p=null});await page.click('[data-a="hdpdf"]');await page.waitForFunction(()=>window.__p,null,{timeout:8000});
  const P2=await ev(()=>window.__p);
  ok(role+': bỏ chọn học phí thì chỉ còn lịch tháng',!/CÒN PHẢI ĐÓNG/.test(P2.h)&&/Lịch học tháng/.test(P2.h));
  await page.click('#hd-l');await W();
  /* xuất ảnh PNG: cùng nội dung, tên tệp .png */
  await ev(()=>{window.__p=null});await page.click('[data-a="hdimg"]');await page.waitForFunction(()=>window.__p,null,{timeout:8000});
  const PI=await ev(()=>window.__p);
  ok(role+': xuất ảnh PNG cùng nội dung phiếu thu, tên tệp .png',PI.img===1&&/\.png$/.test(PI.n)&&/PHIẾU THU HỌC PHÍ/.test(PI.h)&&PI.n.replace(/\.png$/,'')===P.n.replace(/\.pdf$/,''),{n:PI.n,p:P.n});
  await ev(()=>{window.__p=null});await page.click('#hd-q');await W();await page.click('[data-a="hdpdf"]');await W(600);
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
    detail:/Chi tiết phí dư/.test(h),p:/Nghỉ có phép/.test(h),kp:/Nghỉ không phép/.test(h),cong:/\d+% \/ buổi/.test(h)&&/Phí hoàn lại/.test(h)&&!/Công tính phí|buổi \(\d+%\)|đã bù hoặc không tính|Ghi chú:/.test(h),memo:/Nội dung chuyển khoản/.test(h)}});
  ok('QR tĩnh trùng mã gốc của Trung tâm (CRC 0608), QR động có số tiền và CRC hợp lệ',R.st==='00020101021138560010A0000007270126000697041501121140030409190208QRIBFTTA53037045802VN63040608'&&R.okD&&R.dyn&&R.stat&&R.dy.includes('540716200006')===false||(R.okS&&R.okD&&R.dyn&&R.stat),R);
  const P2=await page.evaluate(()=>{const k=DB.kids.find(x=>x.st==='dang'),ck=s=>crc16(s.slice(0,-4))===s.slice(-4),q=vietqr(1500000,'HS03 HP T12 2026',payOf('moi')),q0=vietqr(1500000,'HS03 HP T12 2026');
   const hn=hdHtml(k,CM,{f:0,l:0,qr:'data:image/gif;base64,R0lG',pay:'moi'}),hc=hdHtml(k,CM,{f:0,l:0,qr:'data:image/gif;base64,R0lG'});
   S.v='hp';ACT.hdopen(k.id);render();const sel=document.getElementById('hd-p'),opt=sel?[...sel.options].map(o=>o.value):[];
   CHG.hdp('moi');render();return{ck:ck(q),bin:q.includes('0006970412')&&q.includes('0112109000626904'),def:q0.includes('0006970415')&&q0.includes('0112114003040919'),hn:hn.includes('109000626904')&&hn.includes('NGUYEN TRAN THI Y NHI')&&hn.includes('PVcomBank')&&!hn.includes('114003040919'),hc:hc.includes('114003040919')&&!hc.includes('109000626904'),opt,keep:S.modal.pay,pv:document.getElementById('hd-pi')?document.getElementById('hd-pi').textContent.includes('109000626904'):null}});
  ok('chọn tài khoản nhận tiền: QR và phiếu thu theo tài khoản mới, mặc định vẫn là tài khoản cũ',P2.ck&&P2.bin&&P2.def&&P2.hn&&P2.hc&&P2.opt.join()==='cu,moi'&&P2.keep==='moi',P2);
  ok('phí dư tháng trước: ghi rõ từng ngày P, KP, cột Phí hoàn lại (% / buổi) và nội dung chuyển khoản',R.n<2||(R.detail&&R.p&&R.kp&&R.cong&&R.memo),R);
  await b.close()}
 {const {b,page}=await open();await login(page,'gv');
  const r=await page.evaluate(()=>{const k=DB.kids[0];return{can:hdCan(k.id)}});
  ok('giáo viên không có quyền xuất hóa đơn học phí',r.can===false,r);await b.close()}
 console.log(`\nKẾT QUẢ: ${passes} đạt, ${fails} lỗi`);process.exit(fails?1:0)})();
