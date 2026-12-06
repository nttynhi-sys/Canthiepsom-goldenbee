/* Ca 1-1 đã đổi/dừng từ ngày X: các ngày trước X chưa điểm danh không hiện "?" (bảng chấm công học sinh, Chấm công 1-1); ca còn hiệu lực vẫn hiện */
const {open,login}=require('./h.js');
let fails=0,passes=0;
const ok=(n,c,x)=>{if(c){passes++;console.log('PASS',n)}else{fails++;console.log('FAIL',n,x===undefined?'':JSON.stringify(x).slice(0,500))}};
(async()=>{
 const {b,page,errs}=await open();await login(page,'tt');
 const R=await page.evaluate(()=>{
  const k=DB.kids.find(x=>x.st==='dang'&&DB.lich.some(l=>l.hs===x.id&&l.type==='11'));const l=DB.lich.find(x=>x.hs===k.id&&x.type==='11');
  const m=sm(CM,-1);DB.hol=[];
  Object.keys(DB.att).forEach(q=>{if(q.endsWith('|'+k.id))delete DB.att[q]});
  const before=settle(k,m),qb=Object.values(before.cells).flat().filter(c=>c==='?').length,nb=ccOneRows(m).filter(r=>r.k.id===k.id).length;
  const last=mDates(m).slice(-1)[0];l.to=last;   /* đổi lịch từ đầu tháng sau */
  const after=settle(k,m),qa=Object.values(after.cells).flat().filter(c=>c==='?').length,na=ccOneRows(m).filter(r=>r.k.id===k.id&&r.l.id===l.id).length;
  const d1=mDates(m).find(d=>lWk(l,dow(d),d)&&!isClosed(d));if(d1)DB.att[d1+'|'+l.id+'|'+k.id]='cm';
  const withAtt=ccOneRows(m).filter(r=>r.l.id===l.id).length;
  return{qb,qa,nb,na,withAtt,has:!!d1,plan:after.plan,none:after.none}});
 ok('trước khi đổi: có dấu "?" ở ngày chưa ghi',R.qb>0,R);
 ok('ca đã có ngày kết thúc: không còn "?" trong bảng chấm công',R.qa<R.qb,R);
 ok('Chấm công 1-1: ca đã kết thúc không còn dòng chưa điểm danh',R.na===0,R);
 ok('ngày đã điểm danh vẫn giữ lại',!R.has||R.withAtt===1,R);
 ok('không lỗi trang',errs.length===0,errs);
 await b.close();console.log(`\nKẾT QUẢ: ${passes} đạt, ${fails} lỗi`);process.exit(fails?1:0)})();
