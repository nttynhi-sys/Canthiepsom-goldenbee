/* Bé ngưng học giữa tháng, hóa đơn tháng đã lập trước khi ngưng: học phí tháng cuối chỉ tính đến hết ngày học cuối */
const {open,login}=require('./h.js');
let fails=0,passes=0;
const ok=(n,c,x)=>{if(c){passes++;console.log('PASS',n)}else{fails++;console.log('FAIL',n,x===undefined?'':JSON.stringify(x).slice(0,600))}};
(async()=>{
 const {b,page,errs}=await open();await login(page,'tt');
 const R=await page.evaluate(()=>{
  const k=DB.kids.find(x=>x.st==='dang'&&DB.lich.some(l=>l.hs===x.id&&l.type==='11'&&!l.from&&!l.to));
  const m=CM;let last=m+'-01';
  DB.lg=DB.lg.filter(e=>!(e.hs===k.id&&e.m===m&&e.kind==='hp'));
  const full=invoice(k,m);
  DB.lg.push({id:'__h',hs:k.id,date:m+'-01',kind:'hp',amt:full,m});
  const b0=billed(k.id,m);
  k.st='nghi';k.fe=m+'-01';k.stopAt=m+'-02';
  const b1=billed(k.id,m),inv=invoice(k,m);
  /* hóa đơn nhập tay giữ nguyên */
  DB.lg=DB.lg.filter(e=>e.id!=='__h');DB.lg.push({id:'__m',hs:k.id,date:m+'-01',kind:'hp',amt:full,m,man:1});
  const b2=billed(k.id,m);
  return{full,b0,b1,inv,b2}});
 ok('đang học: học phí tháng theo hóa đơn đã lập',R.b0===R.full&&R.full>0,R);
 ok('ngưng từ ngày 2: học phí tháng cuối không vượt số tính đến hết ngày 1',R.b1===R.inv&&R.b1<R.full,R);
 ok('hóa đơn nhập tay giữ nguyên',R.b2===R.full,R);
 console.log(passes+' PASS, '+fails+' FAIL');await b.close();process.exit(fails?1:0)})();
