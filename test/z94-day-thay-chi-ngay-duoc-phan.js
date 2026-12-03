/* Giáo viên dạy thay chỉ xem và chấm bé đúng ngày, đúng buổi được phân; không xem được các ngày, các tháng khác; không chấm ngày khác */
const {open,login}=require('./h.js');
let fails=0,passes=0;
const ok=(n,c,x)=>{if(c){passes++;console.log('PASS',n)}else{fails++;console.log('FAIL',n,x===undefined?'':JSON.stringify(x).slice(0,700))}};
(async()=>{
 const {b,page,errs}=await open();await login(page,'tt');
 const ev=(f,a)=>page.evaluate(f,a);
 const S0=await ev(()=>{DB.sub=[];
  const ls=DB.lich.filter(l=>l.type==='11'&&l.day>=1&&l.day<=5&&kidBy(l.hs)&&kidBy(l.hs).st==='dang');
  /* tìm giáo viên (gv) không liên quan gì tới bé của buổi */
  let pick=null;
  for(const l of ls){const k=kidBy(l.hs),gs=DB.groups.filter(g=>g.id===k.gr);
   const t=DB.staff.find(s=>s.st==='dang'&&s.role==='gv'&&s.id!==l.gv&&!kHas(k,s.id)&&!DB.lich.some(x=>x.gv===s.id&&x.hs===k.id)&&!gs.some(g=>grHas(g,s.id)));
   if(t){pick={l,k,t};break}}
  if(!pick)return{skip:1};
  const {l,k,t}=pick,m=CM;
  const days=mDates(m).filter(x=>dow(x)===l.day&&!isClosed(x));
  const d1=days[0],d2=days[days.length-1];
  DB.sub.push({id:'zq1',d:d1,sid:l.id,hs:k.id,gv:t.id,og:l.gv,by:'t',at:TODAY});
  /* đã có điểm danh ngày khác để thử "xem" */
  DB.att[attKey(d2,l.id,k.id)]='cm';
  return{sid:l.id,hs:k.id,t:t.id,og:l.gv,d1,d2,m,n:k.n,ok:d1!==d2}});
 ok('dựng được giáo viên dạy thay không liên quan tới bé, 2 ngày khác nhau',!S0.skip&&S0.ok,S0);
 const R=await ev(s=>{setUser(findAccount(stBy(s.t).em));
  return{inKids:myKids().some(k=>k.id===s.hs),canKid:canKid(s.hs),on1:canKidOn(s.hs,s.d1,s.sid),on2:canKidOn(s.hs,s.d2,s.sid),onOther:canKidOn(s.hs,s.d2),
   sheet:(()=>{S.dd={tab:'sheet',date:s.d1,m:s.m,q:'',pr:'',fl:'',gv:'',kid:'',un:false,pg:1};return sheetRows().some(x=>x.k.id===s.hs)})()}},S0);
 ok('bé không nằm trong danh sách bé của giáo viên dạy thay (không xem được cả tháng, các tháng)',!R.inKids&&!R.canKid&&!R.sheet,R);
 ok('chỉ được thao tác đúng ngày được phân',R.on1&&!R.on2&&!R.onOther,R);
 /* điểm danh theo ngày: ngày được phân thấy, ngày khác không */
 const D=await ev(s=>{go('dd');S.dd={tab:'roll',date:s.d1,m:s.m,q:'',pr:'',fl:'',gv:'',kid:'',un:false};render();
  const r1=dayList(s.d1).find(r=>r.sid===s.sid),r2=dayList(s.d2).find(r=>r.sid===s.sid);
  const before=DB.att[attKey(s.d2,s.sid,s.hs)];
  const w=ACT.att(s.d2+'|'+s.sid+'|'+s.hs+'|kp');const after=DB.att[attKey(s.d2,s.sid,s.hs)];
  const noteBefore=DB.atn[s.d2+'|'+s.sid+'|'+s.hs];CHG.atn('x',{dataset:{v:s.d2+'|'+s.sid+'|'+s.hs}});
  const sc=ACT.scopen(s.hs+'|'+s.d2);const sc1=ACT.scopen(s.hs+'|'+s.d1);const m1=S.modal&&S.modal.t==='sc';S.modal=null;
  const w1=ACT.att(s.d1+'|'+s.sid+'|'+s.hs+'|kp');const a1=DB.att[attKey(s.d1,s.sid,s.hs)];ACT.att(s.d1+'|'+s.sid+'|'+s.hs+'|cm');
  return{see1:!!r1&&rowHas(r1,U.id),see2:!!r2&&rowHas(r2,U.id),blocked:w===false&&after===before,noteBlocked:DB.atn[s.d2+'|'+s.sid+'|'+s.hs]===noteBefore,scBlocked:sc===false,sc1ok:m1,wrote1:a1==='kp'}},S0);
 ok('ngày được phân: thấy bé trong Điểm danh, mở và chấm được',D.see1&&D.sc1ok&&D.wrote1,D);
 ok('ngày không được phân: không thấy dòng, không chấm, không ghi chú, không mở ô',!D.see2&&D.blocked&&D.noteBlocked&&D.scBlocked,D);
 /* Chấm công 1-1: chỉ có các ngày được phân */
 const C=await ev(s=>{const m=s.m,rows=ccOneRows(m).filter(r=>r.g===s.t||r.sb===s.t),mine=rows.filter(r=>r.k.id===s.hs);
  return{n:mine.length,days:mine.map(r=>r.d),all:rows.map(r=>r.d+'|'+r.k.id)}},S0);
 ok('Chấm công 1-1 của giáo viên dạy thay: chỉ đúng ngày được phân (không có các ngày khác của bé)',C.n===1&&C.days[0]===S0.d1,C);
 /* ghi buổi can thiệp: chỉ ngày được phân */
 const E=await ev(s=>{S.modal=null;const a=seStart({k:s.hs,date:s.d2}),o=S.modal&&S.modal.t==='se';S.modal=null;const b2=seStart({k:s.hs,date:s.d1}),p=S.modal&&S.modal.t==='se';S.modal=null;return{otherDay:a===false&&!o,assignedDay:p}},S0);
 ok('ghi buổi can thiệp: ngày khác bị từ chối, ngày được phân mở được',E.otherDay&&E.assignedDay,E);
 /* Bảng chấm công học sinh: chỉ hiện ô của ngày được phân, không có số tổng cả tháng */
 const T=await ev(s=>{DB.sub=[{id:'zq1',d:s.d1,sid:s.sid,hs:s.hs,gv:s.t,og:s.og,by:'t',at:TODAY}];S.dd={tab:'sheet',date:s.d1,m:s.m,q:'',pr:'',fl:'',gv:'',kid:s.hs,un:false};go('dd');render();
  const row=sheetRows(true).find(x=>x.k.id===s.hs),ex=sheetRows().some(x=>x.k.id===s.hs);
  const h=document.querySelector('#main').innerHTML;
  return{so:!!row&&row.so,exported:ex,d1:!!document.querySelector('button.dcell[data-v="'+s.hs+'|'+s.d1+'"]'),d2:!!document.querySelector('button.dcell[data-v="'+s.hs+'|'+s.d2+'"]'),sd:!!document.querySelector('[data-a="sdopen"][data-v^="'+s.hs+'|"]'),note:/Chỉ xem các ngày được phân dạy thay/.test(h)}},S0);
 ok('Bảng chấm công học sinh: bé hiện với ô ngày được phân, không có ô ngày khác, không có số tổng, không xuất tệp',T.so&&T.d1&&!T.d2&&!T.sd&&T.note&&!T.exported,T);
 /* sau khi bỏ dạy thay thì mất quyền */
 const G=await ev(s=>{DB.sub=[];return{on1:canKidOn(s.hs,s.d1,s.sid),kids:myKids().some(k=>k.id===s.hs)}},S0);
 ok('bỏ dạy thay: không còn quyền với bé',!G.on1&&!G.kids,G);
 await b.close();
 ok('không lỗi trang',errs.length===0,errs);
 console.log(`\nKẾT QUẢ: ${passes} đạt, ${fails} lỗi`);process.exit(fails?1:0)})();
