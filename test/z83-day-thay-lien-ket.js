/* Dạy thay liên kết: thống kê chuyên cần theo người dạy thật; duyệt đơn nghỉ không ghi GV nghỉ vào buổi đã có người dạy thay */
const {open,login}=require('./h.js');
let fails=0,passes=0;
const ok=(n,c,x)=>{if(c){passes++;console.log('PASS',n)}else{fails++;console.log('FAIL',n,x===undefined?'':JSON.stringify(x).slice(0,700))}};
(async()=>{
 const {b,page,errs}=await open();await login(page,'tt');
 const ev=(f,a)=>page.evaluate(f,a);
 const R=await ev(()=>{DB.sub=[];const m=sm(CM,-1);
  const ls=DB.lich.filter(l=>l.type==='11'&&l.day>=1&&l.day<=5&&kidBy(l.hs)&&kidBy(l.hs).st==='dang');const l0=ls[0],og=l0.gv;
  const sb=DB.staff.find(s=>s.st==='dang'&&isTeacher(s)&&s.id!==og);
  const d=mDates(m).find(x=>dow(x)===l0.day&&!isClosed(x)&&x<TODAY);
  DB.att[attKey(d,l0.id,l0.hs)]='cm';
  const a0=attStats(m),o0=(a0[og]||{t:0}).t,s0=(a0[sb.id]||{t:0}).t;
  DB.sub.push({id:'zl1',d,sid:l0.id,hs:l0.hs,gv:sb.id,og,by:'t',at:TODAY});
  const a1=attStats(m);
  /* đơn nghỉ phép của giáo viên gốc trúng ngày này (ngày tương lai cùng thứ) */
  let f=addD(TODAY,1);while(dow(f)!==l0.day||isClosed(f))f=addD(f,1);
  DB.sub.push({id:'zl2',d:f,sid:l0.id,hs:l0.hs,gv:sb.id,og,by:'t',at:TODAY});
  const lr={id:'lrz',st:og,type:'phep',f,t:f,why:'x',s:'cho'};DB.lr.push(lr);applyLeave(lr);
  return{o0,s0,o1:(a1[og]||{t:0}).t,s1:(a1[sb.id]||{t:0}).t,att:DB.att[attKey(f,l0.id,l0.hs)]||''}});
 ok('thống kê chuyên cần: buổi dạy thay tính cho người dạy thay',R.s1===R.s0+1,R);
 ok('thống kê chuyên cần: giáo viên gốc không còn bị tính buổi đó',R.o1===R.o0-1,R);
 ok('đơn nghỉ đã duyệt không ghi GV nghỉ vào buổi đã có người dạy thay',R.att==='',R);
 ok('không lỗi trang',errs.length===0,errs);
 await b.close();console.log(`\nKẾT QUẢ: ${passes} đạt, ${fails} lỗi`);process.exit(fails?1:0)})();
