/* Học bù có hạn: buổi nghỉ tháng trước đã hẹn bù nhưng quá hạn hoặc bù không được; Trưởng Trung tâm và Văn phòng gia hạn hoặc hoàn muộn vào học phí kỳ sau; phiếu thu ghi rõ */
const {open,login}=require('./h.js');
let fails=0,passes=0;
const ok=(n,c,x)=>{if(c){passes++;console.log('PASS',n)}else{fails++;console.log('FAIL',n,x===undefined?'':JSON.stringify(x).slice(0,700))}};
/* dựng dữ liệu: 2 buổi nghỉ tháng trước (một do GV nghỉ, một do phụ huynh nghỉ P), cả hai đã hẹn bù và quá hạn */
const SETUP=()=>{const pm=sm(CM,-1),nm=sm(CM,1);
 const ks=DB.kids.filter(k=>k.st==='dang'&&!k.bt&&DB.lich.filter(l=>l.hs===k.id&&l.type==='11'&&l.day>=1&&l.day<=5).length>=2);
 const k=ks[0],ls=DB.lich.filter(l=>l.hs===k.id&&l.type==='11'&&l.day>=1&&l.day<=5),out=[];
 DB.mk=DB.mk.filter(r=>r.hs!==k.id);DB.lg=DB.lg.filter(e=>e.hs!==k.id);DB.set=Object.fromEntries(Object.entries(DB.set).filter(([x])=>!x.startsWith(k.id+'|')));
 [['tt','GV nghỉ'],['p','Gia đình có việc']].forEach(([code,why],i)=>{const l=ls[i],d=mDates(pm).filter(x=>dow(x)===l.day&&!isClosed(x)).slice(i)[0];
  DB.att[attKey(d,l.id,k.id)]=code;
  const bd=addD(TODAY,-1-i),lb={id:'lbt'+i,type:'bu',date:bd,slot:'18:00',gv:l.gv,hs:k.id,mk:'mkt'+i};
  DB.lich.push(lb);DB.att[attKey(bd,lb.id,k.id)]='kp';   /* hẹn bù nhưng bé không đến */
  DB.mk.push({id:'mkt'+i,hs:k.id,from:{d,sid:l.id,kind:'11',slot:l.slot},by:'tt',why,s:'xn',props:[{id:'p0',d:bd,slot:'18:00',gv:l.gv}],pick:'p0',log:[]});
  out.push({id:'mkt'+i,d,sid:l.id,code,fee:feeSlot(k,l.id)})});
 return{k:k.id,kn:k.n,pm,nm,out}};
(async()=>{
 for(const role of ['tt','vp']){
  const {b,page,errs}=await open();await login(page,role);
  const ev=(f,a)=>page.evaluate(f,a),W=ms=>page.waitForTimeout(ms||150);
  const P=await ev(SETUP);
  const A=P.out[0],B=P.out[1];
  /* 1. trước khi quyết định: buổi đã xác nhận bù thì phí dư tháng trước không tính, hạn mặc định hết tháng sau tháng nghỉ */
  const S0=await ev(p=>{const k=kidBy(p.k),s=settle(k,p.pm),r=DB.mk.find(x=>x.id===p.out[0].id);return{refund:s.refund,dl:mkDl(r),due:mkDue().map(x=>x.id),late:surplusPrev(k,p.nm).late}},P);
  ok(role+': buổi đã xác nhận bù không tính hoàn ở phí dư tháng nghỉ',S0.refund===0,S0);
  ok(role+': hạn bù mặc định là hết tháng sau tháng nghỉ',S0.dl===addDays(P.pm),{dl:S0.dl});
  ok(role+': cả 2 buổi (bù hỏng, quá hạn) vào hàng đợi quá hạn',S0.due.includes('mkt0')&&S0.due.includes('mkt1'),S0.due);
  /* 2. hiện ở Việc cần làm, Học phí (và Học bù với tt) */
  await ev(()=>{go('dash');render()});await W();
  ok(role+': Dashboard có việc "buổi học bù quá hạn, chờ xử lý"',/buổi học bù quá hạn, chờ xử lý/.test(await page.textContent('#main')));
  await ev(()=>{S.hp={tab:'tq',m:CM,st:'',q:''};go('hp');render()});await W();
  ok(role+': trang Học phí có thẻ hàng đợi với nút Xử lý',await page.isVisible('[data-a="mkresopen"]')&&/Buổi học bù quá hạn, chờ xử lý/.test(await page.textContent('#main')));
  /* 3. buổi do GV nghỉ: phía phụ huynh chưa gia hạn thì không tính được */
  await ev(id=>{ACT.mkresopen(id);S.modal.fault='ph';render()},A.id);await W();
  ok(role+': buổi GV nghỉ, lỗi phía phụ huynh: bắt gia hạn một lần trước (nút hoàn khóa)',/gia hạn một lần/.test(await page.textContent('.mdl'))&&await page.$eval('[data-a="mkreshoan"]',e=>e.disabled));
  /* 4. gia hạn một lần */
  const ex=await ev(a=>{const m=S.modal;const d=addD(TODAY,3);m.ext={d,t:'17:00',g:DB.lich.find(l=>l.mk===a.id).gv};ACT.mkresext(a.id);const r=DB.mk.find(x=>x.id===a.id),l=DB.lich.find(x=>x.mk===a.id);return{ext:r.ext,s:r.s,dl:r.dl,date:l&&l.date,slot:l&&l.slot,err:(S.modal||{}).err||'',want:d}},A);
  ok(role+': gia hạn một lần: dời lịch bù, đặt hạn mới, vẫn là đã xác nhận',ex.ext===1&&ex.s==='xn'&&ex.date===ex.want&&ex.slot==='17:00'&&ex.dl>=ex.want,ex);
    ok(role+': đã gia hạn một lần thì không còn ở hàng đợi (còn trong hạn)',!(await ev(id=>mkDue().some(x=>x.id===id),A.id)));
  /* 5. buổi do phụ huynh nghỉ P, không bù được: lỗi phía phụ huynh -> hoàn 70% */
  await ev(id=>{ACT.mkresopen(id);S.modal.fault='ph';render()},B.id);await W();
  const calc=await ev(id=>{const c=mkResCalc(DB.mk.find(x=>x.id===id),'ph'),t=mkResCalc(DB.mk.find(x=>x.id===id),'tt');return{ph:c.amt,tt:t.amt,base:c.base,pLoss:DB.cfg.rule.pLoss,ttRefund:DB.cfg.rule.ttRefund}},B.id);
  ok(role+': tính tiền: phía phụ huynh (nghỉ P) hoàn (100-pLoss)%, phía Trung tâm hoàn ttRefund%',calc.ph===Math.round(calc.base*(100-calc.pLoss)/100)&&calc.tt===Math.round(calc.base*calc.ttRefund/100),calc);
  await page.click('[data-a="mkreshoan"]');await W();
  ok(role+': bấm Hoàn: hộp xác nhận hiện',await page.isVisible('[data-a="askyes"]'));
  await page.click('[data-a="askyes"]');await W(250);
  const R=await ev(a=>{const k=kidBy(a.k),r=DB.mk.find(x=>x.id==='mkt1'),e=DB.lg.find(x=>x.mk==='mkt1');
   const sp=surplusPrev(k,a.nm),f=monthFee(k,a.nm),s=settle(k,a.pm),row=s.rows.find(x=>x.d===a.out[1].d);
   return{s:r.s,res:r.res,hasLich:DB.lich.some(l=>l.mk==='mkt1'),e,late:sp.late,sur:sp.amt,monthLate:f.late,refund:s.refund,rowRf:row&&row.rf,note:row&&row.note,notices:DB.nt.filter(n=>n.aud==='ph'&&n.tg===a.k).length}},P);
  ok(role+': sau khi hoàn: yêu cầu đóng (không bù được), gỡ lịch bù, ghi nhận kết quả',R.s==='huy'&&R.res&&R.res.t==='hoan'&&R.res.f==='ph'&&!R.hasLich,R);
  ok(role+': khoản hoàn ghi riêng vào sổ học phí kỳ sau (kind hoan, late, tháng kế tiếp)',R.e&&R.e.kind==='hoan'&&R.e.late===1&&R.e.m===P.nm&&R.e.amt===calc.ph,R.e);
  ok(role+': khoản hoàn muộn tính vào phí dư của học phí tháng kế tiếp',R.late===calc.ph&&R.monthLate===calc.ph&&R.sur>=calc.ph,R);
  ok(role+': phí dư tháng nghỉ không tính lại buổi này (không tính hai lần)',R.rowRf===0&&/Không bù được/.test(R.note||''),R);
  /* 6. số nhập tay ghi đè phí dư cơ bản nhưng không xóa hoàn muộn */
  const M=await ev(a=>{const k=kidBy(a.k);const before=surplusPrev(k,a.nm).amt;surManual(k,a.nm,100000);const sp=surplusPrev(k,a.nm);const v=sp.amt,l=sp.late;surManual(k,a.nm,null);return{before,v,l}},P);
  ok(role+': nhập tay phí dư cơ bản vẫn cộng hoàn muộn (không bị ghi đè, không nhân đôi)',M.v===100000+M.l&&M.l===calc.ph,M);
  /* 7. phiếu thu ghi rõ */
  const H=await ev(a=>{const k=kidBy(a.k);return hdHtml(k,a.nm,{f:1})},P);
  ok(role+': phiếu thu có mục "Buổi nghỉ chờ học bù", dòng hoàn muộn và số tiền',/Buổi nghỉ chờ học bù/.test(H)&&/Hoàn buổi nghỉ chưa học bù được/.test(H)&&/Không bù được: đã hoàn/.test(H),H.slice(0,100));
  /* 8. hoàn tác */
  await ev(()=>{ACT.mkresundo('mkt1');render()});await page.click('[data-a="askyes"]');await W(250);
  const U1=await ev(a=>({s:DB.mk.find(x=>x.id==='mkt1').s,res:!!DB.mk.find(x=>x.id==='mkt1').res,e:DB.lg.some(e=>e.mk==='mkt1'),late:surplusPrev(kidBy(a.k),a.nm).late}),P);
  ok(role+': hoàn tác: gỡ khoản hoàn, bỏ kết quả, về "Chờ đề xuất giờ"',U1.s==='dk'&&!U1.res&&!U1.e&&U1.late===0,U1);
  /* 9. không hoàn (buổi GV nghỉ sau gia hạn, lỗi phía phụ huynh: như nghỉ P) và lỗi phía Trung tâm hoàn đủ */
  await ev(id=>{ACT.mkresopen(id);S.modal.fault='tt';S.modal.amt=null;render()},'mkt0');
  const old=await ev(()=>{const r=DB.mk.find(x=>x.id==='mkt0');r.dl=addD(TODAY,-1);return mkDue().some(x=>x.id==='mkt0')});
  ok(role+': sau gia hạn mà quá hạn lần nữa thì vào hàng đợi lại',old===true);
  await ev(()=>{ACT.mkresopen('mkt0');S.modal.fault='tt';render()});await W();
  await page.click('[data-a="mkreshoan"]');await page.click('[data-a="askyes"]');await W(250);
  const T=await ev(a=>{const e=DB.lg.find(x=>x.mk==='mkt0');return{amt:e&&e.amt,fee:a.out[0].fee,pct:DB.cfg.rule.ttRefund}},P);
  ok(role+': lỗi phía Trung tâm: hoàn đủ theo ttRefund%',T.amt===Math.round(T.fee*T.pct/100),T);
  /* 10. bé ngưng học: không hoàn */
  const N=await ev(a=>{const k=kidBy(a.k);k.st='nghi';const c=mkResCalc({hs:k.id,from:{d:a.out[1].d,sid:a.out[1].sid,kind:'11'}},'tt');k.st='dang';return c},P);
  ok(role+': bé đã ngưng can thiệp: không hoàn theo quy định',N.amt===0&&/ngưng/.test(N.why),N);
  ok(role+': không lỗi trang',errs.length===0,errs);
  await b.close()}
 /* phụ huynh: xin hủy lịch bù đã xác nhận thì chỉ gửi đề nghị, Trung tâm quyết định; thấy hạn bù và kết quả */
 {const {b,page,errs}=await open();await login(page,'ph');
  const ev=(f,a)=>page.evaluate(f,a),W=ms=>page.waitForTimeout(ms||150);
  const K=await ev(()=>{const k=myKids().find(x=>x.st==='dang'&&DB.lich.some(l=>l.hs===x.id&&l.type==='11'));const l=DB.lich.find(x=>x.hs===k.id&&x.type==='11'&&x.day>=1&&x.day<=5),pm=sm(CM,-1);
   const d=mDates(pm).filter(x=>dow(x)===l.day&&!isClosed(x))[0];DB.att[attKey(d,l.id,k.id)]='tt';const bd=addD(TODAY,3);
   DB.lich.push({id:'lbp1',type:'bu',date:bd,slot:'18:00',gv:l.gv,hs:k.id,mk:'mkp1'});
   DB.mk.push({id:'mkp1',hs:k.id,from:{d,sid:l.id,kind:'11',slot:l.slot},by:'ph',why:'GV nghỉ',s:'xn',props:[{id:'p0',d:bd,slot:'18:00',gv:l.gv}],pick:'p0',log:[]});
   S.hb={f:''};go('hb');render();return{id:k.id,dl:mkDl(DB.mk.find(x=>x.id==='mkp1'))}});
  await W();await ev(()=>{ACT.mkopen('mkp1');render()});await W();
  const tx=await page.textContent('.mdl');
  ok('phụ huynh thấy hạn học bù trong hộp học bù của bé',/Hạn học bù/.test(tx)&&tx.includes(await ev(d=>vd(d),K.dl)),tx.slice(0,200));
  ok('phụ huynh không có nút quyết định hoàn hay gia hạn',!(await page.$('[data-a="mkresopen"]')));
  await page.click('[data-a="mkno"]');await page.waitForSelector('[data-a="askyes"]');await page.click('[data-a="askyes"]');await W(200);
  const R=await ev(()=>{const r=DB.mk.find(x=>x.id==='mkp1');return{s:r.s,rq:r.rq&&r.rq.by,res:!!r.res,lich:DB.lich.some(l=>l.mk==='mkp1'),lg:DB.lg.some(e=>e.mk==='mkp1')}});
  ok('phụ huynh xin hủy lịch bù đã xác nhận: chỉ ghi đề nghị, giữ lịch bù, không tự hoàn tiền',R.s==='xn'&&R.rq==='ph'&&!R.res&&R.lich&&!R.lg,R);
  ok('không lỗi trang (phụ huynh)',errs.length===0,errs);await b.close()}
 /* giáo viên và phụ huynh: không thấy hàng đợi, không tự quyết */
 {const {b,page}=await open();await login(page,'gv');
  const r=await page.evaluate(()=>({can:canMoney(),card:mkDueCard()===''}));
  ok('giáo viên không có quyền quyết định hoàn muộn và không thấy thẻ hàng đợi',r.can===false&&r.card);await b.close()}
 console.log(`\nKẾT QUẢ: ${passes} đạt, ${fails} lỗi`);process.exit(fails?1:0)})();
function addDays(pm){const [y,m]=pm.split('-').map(Number),d=new Date(Date.UTC(y,m+1,0));return d.toISOString().slice(0,10)}
