/* Phiếu thu theo thời gian tính phí riêng: bé có fs, fe trải nhiều tháng thì chọn phiếu gom các tháng, số tiền khớp từng tháng */
const {open,login}=require('./h.js');
let fails=0,passes=0;
const ok=(n,c,x)=>{if(c){passes++;console.log('PASS',n)}else{fails++;console.log('FAIL',n,x===undefined?'':JSON.stringify(x).slice(0,600))}};
(async()=>{
 const {b,page,errs}=await open();await login(page,'tt');
 const R=await page.evaluate(()=>{
  const k=DB.kids.find(x=>x.st==='dang'&&DB.lich.some(l=>l.hs===x.id&&l.type==='11'&&l.day>=1&&l.day<=5));
  const m1=sm(CM,1),m2=sm(CM,2);k.fs=m1+'-17';k.fe=m2+'-17';
  const w=hdWinMs(k),f1=monthFee(k,m1),f2=monthFee(k,m2);
  const h=hdHtml(k,'win',{f:1,l:1,q:0}),h1=hdHtml(k,m1,{f:1,l:0,q:0});
  const left=hdLeft(k,'win'),l1=hdLeft(k,m1),l2=hdLeft(k,m2);
  const memo=hdMemo(k,'win');
  const k2=Object.assign({},k,{fe:''});
  return{w,fee:f1.fee+f2.fee,f1:f1.fee,f2:f2.fee,title:h.includes('TỪ '+vd(k.fs)+' ĐẾN '+vd(k.fe)),time:h.includes('<b>'+vd(k.fs)+'</b> đến <b>'+vd(k.fe)+'</b>'),sum:h.includes(fmt(f1.fee+f2.fee)),one:h1.includes('PHIẾU THU HỌC PHÍ '+mLabel(m1).toUpperCase()),left,l12:l1+l2,memo,no:hdWinMs(k2).length,opts:hdOpts(k).some(o=>o[0]==='win'),cal:h.includes('Lịch học '+vd(k.fs))}});
 ok('thời gian tính phí riêng trải 2 tháng thì có 2 tháng',R.w.length===2,R);
 ok('phiếu theo thời gian ghi tiêu đề và thời gian đúng, tổng học phí bằng tổng hai tháng',R.title&&R.time&&R.sum&&R.fee>0,R);
 ok('còn phải đóng của phiếu = tổng hai tháng, nội dung chuyển khoản ghi cả hai tháng',R.left===R.l12&&/T\d\d \d{4} T\d\d \d{4}/.test(R.memo),R);
 ok('phiếu theo tháng vẫn như cũ',R.one);
 ok('không có fe thì không có lựa chọn theo thời gian; có fs, fe thì có',R.no===0&&R.opts,R);
 ok('lịch học theo thời gian tính phí',R.cal,R);
 const U=await page.evaluate(()=>{const k=DB.kids.find(x=>x.fs&&x.fe&&hdWinMs(x).length);S.v='hp';ACT.hdopen(k.id);CHG.hdm('win');render();return{m:S.modal.m,sel:!![...document.querySelectorAll('#hd-m option')].find(o=>o.value==='win'),pv:!!document.querySelector('#hd-pi')&&document.querySelector('#hd-pi').textContent.includes('PHIẾU THU HỌC PHÍ TỪ')}});
 ok('hộp xuất có lựa chọn theo thời gian tính phí và xem trước đúng',U.m==='win'&&U.sel&&U.pv,U);
 ok('không lỗi trang',errs.length===0,errs);
 await b.close();console.log(`\n${passes} PASS, ${fails} FAIL`);process.exit(fails?1:0)})();
