/* 1) ca 1-1 nhiều giáo viên dạy chung: hiện tên người chấm, giáo viên khác không chấm đè, Quản lý sửa được
   2) bé bán trú có ca 1-1: điểm danh riêng "Học bán trú" và "Học 1-1" (ghi bán trú không tự đổi 1-1) */
const {open,login}=require('./h.js');
let fails=0,passes=0;
const ok=(n,c,x)=>{if(c){passes++;console.log('PASS',n)}else{fails++;console.log('FAIL',n,x===undefined?'':JSON.stringify(x).slice(0,700))}};
(async()=>{
 /* ===== 1) khóa người chấm, đăng nhập Trưởng Trung tâm dựng dữ liệu rồi đổi người dùng ===== */
 {const {b,page,errs}=await open();await login(page,'tt');
  const ev=(f,a)=>page.evaluate(f,a);
  const P=await ev(()=>{
   const T=DB.staff.filter(s=>s.st==='dang'&&s.role==='gv'&&isTeacher(s));const a=T[0],c=T[1];
   const k=DB.kids.find(x=>x.st==='dang'&&!x.bt);if(!k)return null;
   DB.lich=DB.lich.filter(l=>l.hs!==k.id);
   const d=(()=>{let x=addD(TODAY,-1);while(!isSch(x)||isClosed(x)||dow(x)===0)x=addD(x,-1);return x})();
   DB.lich.push({id:'zk1',hs:k.id,gv:a.id,type:'11',lt:'ng',day:dow(d),slot:'08:00'},{id:'zk2',hs:k.id,gv:c.id,type:'11',lt:'ng',day:dow(d),slot:'10:00'});
   kSet(k,[a.id,c.id]);DB.atb={};
   return{k:k.id,d,a:a.id,c:c.id}});
  ok('dựng được bé 1-1 có hai giáo viên dạy chung',!!P,P);
  /* giáo viên A chấm ca của mình */
  await ev(p=>{U=stBy(p.a);S.user=U;},P).catch(()=>{});
  const R1=await ev(p=>{const me=stBy(p.a);window.__U0=U;U=me;let r={};ACT.att(p.d+'|zk1|'+p.k+'|cm');r.cm=DB.att[p.d+'|zk1|'+p.k+'|cm'.split('|')[0]];
   r.val=DB.att[p.d+'|zk1|'+p.k];r.by=DB.atb[p.d+'|zk1|'+p.k];return r},P);
  ok('giáo viên A chấm có mặt: lưu cả tên người chấm',R1.val==='cm'&&R1.by===P.a,R1);
  const R2=await ev(p=>{U=stBy(p.c);const before=DB.att[p.d+'|zk1|'+p.k],res=ACT.att(p.d+'|zk1|'+p.k+'|kp');return{res,before,after:DB.att[p.d+'|zk1|'+p.k],lock:attLock(p.d,'zk1',p.k)}},P);
  ok('giáo viên B không chấm đè lên ca A đã chấm',R2.res===false&&R2.after==='cm'&&R2.lock===P.a,R2);
  const html=await ev(p=>stb(p.d,{sid:'zk1',kind:'11'},kidBy(p.k),true),P);
  ok('nút hiện tên giáo viên đã chấm và bị khóa với giáo viên B',/Chấm bởi/.test(html)&&/disabled/.test(html),html.slice(0,300));
  const R3=await ev(p=>{U=stBy(p.c);ACT.att(p.d+'|zk2|'+p.k+'|cm');return{v:DB.att[p.d+'|zk2|'+p.k],by:DB.atb[p.d+'|zk2|'+p.k]}},P);
  ok('giáo viên B vẫn chấm được ca khác giờ của mình',R3.v==='cm'&&R3.by===P.c,R3);
  const R4=await ev(p=>{U=stBy(p.a);const r=ACT.att(p.d+'|zk1|'+p.k+'|p');return{r,v:DB.att[p.d+'|zk1|'+p.k]}},P);
  ok('giáo viên A (người chấm) tự sửa được',R4.v==='p',R4);
  const R5=await ev(p=>{const ql=DB.staff.find(s=>s.role==='ql'&&s.st==='dang')||DB.staff.find(s=>s.role==='tt');U=ql;const r=ACT.att(p.d+'|zk1|'+p.k+'|kp');return{r,v:DB.att[p.d+'|zk1|'+p.k],lock:attLock(p.d,'zk1',p.k)}},P);
  ok('Trưởng Trung tâm/Quản lý sửa được ca đã có người chấm',R5.v==='kp'&&!R5.lock,R5);
  const R6=await ev(p=>{U=stBy(p.c);DB.atb={};const r=ACT.att(p.d+'|zk1|'+p.k+'|tt');return{r,v:DB.att[p.d+'|zk1|'+p.k],lock:attLock(p.d,'zk1',p.k)}},P);
  ok('dữ liệu cũ chưa có người chấm thì không khóa',R6.lock===''&&R6.v==='tt',R6);
  ok('không lỗi trang',errs.length===0,errs);await b.close()}
 /* ===== 2) bán trú kèm 1-1: hai mục riêng ===== */
 {const {b,page,errs}=await open();await login(page,'tt');
  const ev=(f,a)=>page.evaluate(f,a);
  const P=await ev(()=>{
   let d=addD(TODAY,-1);const k=DB.kids.find(x=>x.st==='dang'&&x.bt&&x.gr&&DB.lich.some(l=>l.hs===x.id&&l.type==='11'));if(!k)return null;
   while(!(isSch(d)&&!isClosed(d)&&dow(d)!==0&&btHas(k,dow(d))&&incSession(k,d)))d=addD(d,-1);
   const li=incSession(k,d);delete DB.att[d+'|'+k.gr+'|'+k.id];delete DB.att[d+'|'+li+'|'+k.id];
   S.dd={tab:'roll',date:d,m:d.slice(0,7),q:'',pr:'',fl:'',gv:'',kid:'',un:false};go('dd');render();
   return{k:k.id,gr:k.gr,d,li}});
  ok('có bé bán trú kèm ca 1-1 trong gói',!!P,P);
  const html=await ev(()=>document.body.innerText);
  ok('Điểm danh theo ngày: bé bán trú có hai mục "Học bán trú" và "Học 1-1"',/Học bán trú/.test(html)&&/Học 1-1 ·/.test(html),html.slice(0,200));
  const R=await ev(p=>{const g=p.d+'|'+p.gr+'|'+p.k,o=p.d+'|'+p.li+'|'+p.k;
   ACT.att(g+'|cm');const a={bt:DB.att[g],one:DB.att[o]||''};
   ACT.att(o+'|p');const b2={bt:DB.att[g],one:DB.att[o]};
   ACT.att(g+'|kp');const c2={bt:DB.att[g],one:DB.att[o]};
   ACT.att(g+'|kp');   /* bấm lại: xóa bán trú */
   const d2={bt:DB.att[g]||'',one:DB.att[o]};
   return{a,b2,c2,d2}},P);
  ok('ghi bán trú có mặt không tự ghi 1-1',R.a.bt==='cm'&&R.a.one==='',R);
  ok('ghi riêng 1-1 nghỉ P trong khi bán trú vẫn có mặt',R.b2.bt==='cm'&&R.b2.one==='p',R);
  ok('đổi bán trú sang KP không đổi ca 1-1 đã ghi',R.c2.bt==='kp'&&R.c2.one==='p',R);
  ok('xóa bán trú không xóa 1-1',R.d2.bt===''&&R.d2.one==='p',R);
  const S1=await ev(p=>{const k=kidBy(p.k),m=p.d.slice(0,7),r=settle(k,m);ACT.att(p.d+'|'+p.gr+'|'+p.k+'|cm');const r2=settle(k,m);return{c11:r2.c11[p.d],bt:(r2.cells[p.d]||[]).join(),none:r2.none-r.none}},P);
  ok('Bảng chấm công học sinh có thêm dấu riêng cho học 1-1 (bán trú có mặt, 1-1 nghỉ P)',S1.c11==='P'&&S1.bt==='x',S1);
  const cell=await ev(p=>{AN_IDX=anIndex();return cellH(kidBy(p.k),settle(kidBy(p.k),p.d.slice(0,7)),p.d)},P);
  ok('ô ngày của bảng chấm công hiện nhãn "1-1"',/s11t/.test(cell),cell.slice(0,300));
  const hbq=await ev(p=>{ const k=kidBy(p.k);return mkCands(k.id).some(x=>x.d===p.d&&x.sid===p.li)},P);
  ok('1-1 nghỉ P khi bán trú có mặt: được tạo học bù',hbq===true,hbq);
  ok('không lỗi trang',errs.length===0,errs);await b.close()}
 console.log(`\nKẾT QUẢ: ${passes} đạt, ${fails} lỗi`);process.exit(fails?1:0)})();
