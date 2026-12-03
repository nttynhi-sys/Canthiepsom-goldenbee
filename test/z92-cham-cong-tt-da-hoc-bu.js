/* Chấm công 1-1: buổi TT/GV nghỉ đã xếp học bù thì không tính vào cột TT/GV nghỉ */
const {open,login}=require('./h.js');
let fails=0,passes=0;
const ok=(n,c,x)=>{if(c){passes++;console.log('PASS',n)}else{fails++;console.log('FAIL',n,x===undefined?'':JSON.stringify(x).slice(0,600))}};
(async()=>{
 const {b,page,errs}=await open();await login(page,'tt');
 const ev=(f,a)=>page.evaluate(f,a);
 const P=await ev(()=>{
  const ls=DB.lich.filter(l=>l.type==='11'&&l.day>=1&&l.day<=5&&kidBy(l.hs)&&kidBy(l.hs).st==='dang'&&!subOf('x',l.id));
  const l=ls[0],l2=ls.find(x=>x.hs!==l.hs&&x.gv===l.gv)||ls[1];
  let d=addD(TODAY,-3);while(!isSch(d)||isClosed(d)||dow(d)!==l.day)d=addD(d,-1);
  const m=d.slice(0,7);
  /* hai buổi cùng ngày TT/GV nghỉ: l có yêu cầu bù đã xếp, l2 chưa */
  let d2=addD(d,-7);while(!isSch(d2)||isClosed(d2)||dow(d2)!==l.day||d2.slice(0,7)!==m)d2=addD(d2,-7);
  DB.att[d+'|'+l.id+'|'+l.hs]='tt';
  DB.mk=DB.mk.filter(r=>!(r.hs===l.hs&&r.from.d===d));
  S.cc={tab:'m11',m};
  const before=ccOneStat(l.gv,m);
  DB.mk.push({id:'mkz92',hs:l.hs,from:{d,sid:l.id,kind:'11',slot:l.slot},by:'gv',why:'x',s:'xn',props:[],pick:null,log:[]});
  const after=ccOneStat(l.gv,m);
  const kb=before.kids.find(o=>o.k.id===l.hs),ka=after.kids.find(o=>o.k.id===l.hs);
  go('cc');render();
  return{gv:l.gv,m,hs:l.hs,d,b:{n:before.n,tt:before.tt,kn:kb.n,ktt:kb.tt},a:{n:after.n,tt:after.tt,kn:ka.n,ktt:ka.tt,days:ka.days.length,mu:ka.days.some(r=>r.mu)}}});
 ok('chưa xếp học bù thì buổi TT/GV nghỉ tính vào cột TT/GV nghỉ',P.b.tt>=1&&P.b.ktt>=1,P);
 ok('đã xếp học bù thì cột TT/GV nghỉ giảm 1 (tổng và theo bé)',P.a.tt===P.b.tt-1&&P.a.ktt===P.b.ktt-1,P);
 ok('Tổng ca vẫn là số ca theo lịch trong tháng (không giảm khi đã xếp bù)',P.a.n===P.b.n&&P.a.kn===P.b.kn,P);
 ok('buổi vẫn hiện ở Chi tiết, đánh dấu đã học bù',P.a.days>=P.b.kn&&P.a.mu,P);
 const T=await ev(p=>{const k=DB.mk.find(r=>r.id==='mkz92');k.s='huy';return ccOneStat(p.gv,p.m).tt},P);
 ok('hủy yêu cầu bù thì tính lại vào TT/GV nghỉ',T===P.b.tt,{T,P});
 ok('không lỗi trang',errs.length===0,errs);
 await b.close();
 console.log(`\nKẾT QUẢ: ${passes} đạt, ${fails} lỗi`);process.exit(fails?1:0)})();
