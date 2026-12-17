/* Bé có ngày nhập học k.sd: các ngày trước đó không có ca 1-1 hay bán trú (lịch giáo viên, điểm danh); bé cũ đã có điểm danh trước ngày nhập học giữ nguyên lịch sử */
const {open,login}=require('./h.js');
let fails=0,passes=0;
const ok=(n,c,x)=>{if(c){passes++;console.log('PASS',n)}else{fails++;console.log('FAIL',n,x===undefined?'':JSON.stringify(x).slice(0,600))}};
(async()=>{
 const {b,page,errs}=await open();await login(page,'tt');
 const R=await page.evaluate(()=>{
  const l=DB.lich.find(x=>x.type==='11'&&x.day>=1&&x.day<=5&&!x.from&&!x.to&&kidBy(x.hs)&&kidBy(x.hs).st==='dang');
  const k=kidBy(l.hs);
  Object.keys(DB.att).forEach(key=>{if(key.split('|')[2]===k.id)delete DB.att[key]});
  _histT=0;const sd=addD(TODAY,3);k.sd=sd;delete k.fs;
  let d=addD(sd,-14);while(dow(d)!==l.day)d=addD(d,1);
  const before=d<sd?d:addD(d,-7),after=(()=>{let e=sd;while(dow(e)!==l.day)e=addD(e,1);return e})();
  const a={before:lOn(l,before),after:lOn(l,after),wk:!!lWk(l,l.day,before)};
  /* bé cũ có điểm danh trước ngày nhập học: giữ lịch sử */
  DB.att[before+'|'+l.id+'|'+k.id]='cm';
  _histT=0;
  const b2={before:lOn(l,before)};
  return{a,b2,before,after,sd}});
 ok('trước ngày nhập học: ca 1-1 không hiệu lực',R.a.before===false&&R.a.wk===false,R);
 ok('từ ngày nhập học: ca 1-1 hiệu lực',R.a.after===true,R);
 ok('bé cũ đã có điểm danh trước ngày nhập học: giữ nguyên lịch sử',R.b2.before===true,R);
 console.log(passes+' PASS, '+fails+' FAIL');await b.close();process.exit(fails?1:0)})();
