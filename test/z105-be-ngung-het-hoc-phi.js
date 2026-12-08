/* Bé ngưng học: từ tháng sau ngày ngưng không còn học phí dù đã lập hóa đơn trước đó */
const {open,login}=require('./h.js');
let fails=0,passes=0;
const ok=(n,c,x)=>{if(c){passes++;console.log('PASS',n)}else{fails++;console.log('FAIL',n,x===undefined?'':JSON.stringify(x).slice(0,500))}};
(async()=>{
 const {b,page,errs}=await open();const ev=(f,a)=>page.evaluate(f,a);
 await login(page,'tt');
 const r=await ev(`(()=>{const k=DB.kids.find(x=>x.st==='dang'&&x.bt)||DB.kids[0];const m=sm(CM,1);
  DB.lg=DB.lg.filter(e=>e.hs!==k.id);DB.lg.push({id:'hpz',hs:k.id,date:m+'-01',kind:'hp',amt:4600000,m,note:'x'});
  const before=monthFee(k,m).fee;
  k.st='nghi';k.stopAt=m+'-01';
  const a={before,after:monthFee(k,m).fee,due:monthFee(k,m).due,inCur:feeStopped(k,CM),inM:feeStopped(k,m),n:schedF(k,m).length};
  k.stopAt=m+'-15';a.mid=feeStopped(k,m);a.mid2=feeStopped(k,sm(m,1));
  k.stopAt=m+'-01';k.fe=m+'-20';a.fe=feeStopped(k,m);a.fe2=feeStopped(k,sm(m,1));
  delete k.fe;delete k.stopAt;a.old=feeStopped(k,sm(m,3));
  return a})()`);
 ok('trước khi ngưng: tính theo hóa đơn đã lập',r.before===4600000,r);
 ok('ngưng ngày 1: tháng đó học phí 0, không có buổi tính phí',r.after===0&&r.due===0&&r.n===0&&r.inM&&!r.inCur,r);
 ok('ngưng giữa tháng: tháng đó vẫn tính, tháng sau hết',!r.mid&&r.mid2,r);
 ok('đặt tính đến ngày (fe) thì theo fe',!r.fe&&r.fe2,r);
 ok('dữ liệu cũ chưa có ngày ngưng: giữ như cũ',r.old===false,r);
 ok('không lỗi trang',errs.length===0,errs);
 await b.close();console.log(`\nKẾT QUẢ: ${passes} đạt, ${fails} lỗi`);process.exit(fails?1:0)})();
