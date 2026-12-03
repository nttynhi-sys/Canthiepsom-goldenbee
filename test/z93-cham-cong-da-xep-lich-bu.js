/* Chấm công 1-1: nghỉ P/KP/TT đã xếp lịch bù hiện "(đã xếp lịch bù)"; quá hết tháng sau chưa bù thì tính lại và hiện ngày; không xếp bù thì tính bình thường */
const {open,login}=require('./h.js');
let fails=0,passes=0;
const ok=(n,c,x)=>{if(c){passes++;console.log('PASS',n)}else{fails++;console.log('FAIL',n,x===undefined?'':JSON.stringify(x).slice(0,700))}};
(async()=>{
 const {b,page,errs}=await open();await login(page,'tt');
 const ev=(f,a)=>page.evaluate(f,a);
 const P=await ev(()=>{
  const ls=DB.lich.filter(l=>l.type==='11'&&l.day>=1&&l.day<=5&&kidBy(l.hs)&&kidBy(l.hs).st==='dang');
  const l=ls[0],gv=l.gv,mine=ls.filter(x=>x.gv===gv);
  const pick=(l,back)=>{let d=addD(TODAY,-back);while(!isSch(d)||isClosed(d)||dow(d)!==l.day)d=addD(d,-1);return d};
  const d=pick(l,3),m=d.slice(0,7);
  DB.att[d+'|'+l.id+'|'+l.hs]='p';DB.mk=DB.mk.filter(r=>!(r.hs===l.hs&&r.from.d===d));
  S.cc={tab:'m11',m};
  const base=ccOneStat(gv,m);const kb=base.kids.find(o=>o.k.id===l.hs);
  DB.mk.push({id:'mkz93',hs:l.hs,from:{d,sid:l.id,kind:'11',slot:l.slot},by:'gv',why:'x',s:'xn',props:[],pick:null,log:[]});
  const a=ccOneStat(gv,m),ka=a.kids.find(o=>o.k.id===l.hs);
  go('cc');render();
  const html=document.body.innerText;
  /* quá hạn: buổi nghỉ cách đây hơn 2 tháng */
  const dOld=pick(l,75),mOld=dOld.slice(0,7);
  DB.att[dOld+'|'+l.id+'|'+l.hs]='kp';DB.mk=DB.mk.filter(r=>!(r.hs===l.hs&&r.from.d===dOld));
  const o0=ccOneStat(gv,mOld);
  DB.mk.push({id:'mkz93b',hs:l.hs,from:{d:dOld,sid:l.id,kind:'11',slot:l.slot},by:'gv',why:'x',s:'xn',props:[],pick:null,log:[]});
  const o1=ccOneStat(gv,mOld);
  return{gv,m,d,mOld,dOld,hs:l.hs,b:{p:base.p,kp:kb.p,mu:base.mu.p},a:{p:a.p,kp:ka.p,mu:a.mu.p,kmu:ka.mu.p,n:a.n,bn:base.n},html:/đã xếp lịch bù/.test(html),
   o0:{kp:o0.kp,od:o0.od.length},o1:{kp:o1.kp,od:o1.od.length,mu:o1.mu.kp,odD:o1.od.map(r=>r.d)}}});
 ok('nghỉ P chưa xếp bù: tính bình thường, không có mở ngoặc',P.b.p>=1&&P.b.mu===0,P);
 ok('nghỉ P đã xếp lịch bù: cột Nghỉ P giảm 1 và ghi (+1 đã xếp lịch bù)',P.a.p===P.b.p-1&&P.a.mu===1&&P.a.kmu===1,P);
 ok('Chấm công hiển thị "(đã xếp lịch bù)"',P.html,P);
 ok('quá hết tháng sau chưa bù: tính như nghỉ bình thường (nghỉ KP) và hiện ở danh sách quá hạn',P.o1.kp===P.o0.kp&&P.o1.od===1&&P.o1.mu===0&&P.o1.odD[0]===P.dOld,P);
 ok('nghỉ KP không xếp bù: không đánh dấu',P.o0.od===0,P);
 const T=await ev(p=>{S.cc={tab:'m11',m:p.mOld};go('cc');render();const t=document.body.innerText;return{od:/qua hết tháng sau vẫn chưa học bù/.test(t),date:t.includes(vdm(p.dOld))}},P);
 ok('thẻ giáo viên ghi dòng nghỉ quá hạn kèm ngày tháng',T.od&&T.date,T);
 ok('không lỗi trang',errs.length===0,errs);
 await b.close();
 console.log(`\nKẾT QUẢ: ${passes} đạt, ${fails} lỗi`);process.exit(fails?1:0)})();
