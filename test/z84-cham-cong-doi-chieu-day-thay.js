/* Chấm công 1-1: đối chiếu dạy thay cho mọi giáo viên; nhắc dạy thay ở tháng khác; buổi không khớp được báo lý do */
const {open,login}=require('./h.js');
let fails=0,passes=0;
const ok=(n,c,x)=>{if(c){passes++;console.log('PASS',n)}else{fails++;console.log('FAIL',n,x===undefined?'':JSON.stringify(x).slice(0,700))}};
(async()=>{
 for(const role of ['tt','gv']){
  const {b,page,errs}=await open();await login(page,role);
  const ev=(f,a)=>page.evaluate(f,a),W=ms=>page.waitForTimeout(ms||150);
  const P=await ev(()=>{DB.sub=[];const pm=sm(CM,-1);
   const T=DB.staff.filter(s=>s.st==='dang'&&isTeacher(s));const me=seesAll()?null:U.id;
   const ls=DB.lich.filter(l=>l.type==='11'&&l.day>=1&&l.day<=5&&kidBy(l.hs)&&kidBy(l.hs).st==='dang'&&(!me||l.gv!==me));
   const l0=ls[0],og=l0.gv,sb=me?stBy(me):T.find(t=>t.id!==og);
   const dayIn=(m,l)=>mDates(m).find(x=>dow(x)===l.day&&!isClosed(x));
   const dPrev=dayIn(pm,l0),dCur=dayIn(CM,l0);
   DB.sub.push({id:'zr1',d:dPrev,sid:l0.id,hs:l0.hs,gv:sb.id,og,by:'t',at:TODAY});
   DB.sub.push({id:'zr2',d:dCur,sid:l0.id,hs:l0.hs,gv:sb.id,og,by:'t',at:TODAY});
   S.cc={m:CM,tab:'11',det:{}};S.tab='cc';go('cc');S.cc.m=CM;S.cc.tab='11';render();
   return{pm,dPrev,dCur,sb:sb.id}});
  ok(role+': dựng được 2 buổi dạy thay ở 2 tháng',!!P.dPrev&&!!P.dCur,P);
  const R1=await ev(()=>{const R=ccOneRows(S.cc.m||CM);return{rec:ccSubRec(CM,R).map(r=>[r.x.id,r.ok]),oth:ccSubOther(CM)}},);
  ok(role+': tháng này: buổi dạy thay hiện khớp ở Chấm công 1-1',R1.rec.length===1&&R1.rec[0][1]===true,R1);
  ok(role+': nhắc có dạy thay ở tháng khác',R1.oth.length===1&&R1.oth[0].m===P.pm&&R1.oth[0].n===1,R1);
  const html=await ev(()=>{S.cc.m=CM;return ccRecon(CM)});
  ok(role+': thẻ Đối chiếu dạy thay có nút sang tháng khác',/data-a="ccgo"/.test(html)&&/Đối chiếu dạy thay/.test(html),html.slice(0,200));
  const R2=await ev(p=>{ACT.ccgo(p.pm);const R=ccOneRows(S.cc.m),rec=ccSubRec(S.cc.m,R);const st=cc11List(S.cc.m,R).find(x=>x.gv===p.sb);return{m:S.cc.m,rec:rec.map(r=>r.ok),subIn:st&&st.subIn,kidsSub:st&&st.kidsSub.length}},P);
  ok(role+': sang tháng trước: buổi dạy thay hiện ở "Trẻ dạy thay" của người dạy thay',R2.m===P.pm&&R2.rec.length===1&&R2.rec[0]===true&&R2.subIn===1&&R2.kidsSub===1,R2);
  /* mọi giáo viên: tổng "Dạy thay" ở bảng = số buổi khớp */
  const R3=await ev(()=>{const m=S.cc.m,R=ccOneRows(m),L=cc11List(m,R),rec=ccSubRec(m,R);return{sum:L.reduce((a,x)=>a+x.subIn,0),okN:rec.filter(r=>r.ok).length,given:L.reduce((a,x)=>a+x.given,0)}});
  ok(role+': tổng cột Dạy thay = tổng cột Được thay = số buổi khớp (mọi giáo viên)',R3.sum===R3.okN&&(!role.includes('tt')||R3.given===R3.okN)&&(role==='tt'||R3.given===0),R3);
  /* buổi không khớp: bé ngưng học */
  const R4=await ev(()=>{const m=S.cc.m,s0=DB.sub[0],l=DB.lich.find(y=>y.id===s0.sid),k=kidBy(l.hs),old=k.st;k.st='nghi';const r=ccSubRec(m,ccOneRows(m)).find(r=>r.x.id===s0.id);k.st=old;return{ok:r.ok,why:r.why}});
  ok(role+': bé đã ngưng học: báo không khớp kèm lý do',R4.ok===false&&/ngưng học/.test(R4.why),R4);
  ok(role+': màn Chấm công 1-1 có thẻ Đối chiếu dạy thay',await ev(()=>/Đối chiếu dạy thay/.test(cc11())&&/Trẻ dạy thay/.test(cc11())&&/ccgo/.test(cc11()+ccRecon(sm(S.cc.m,1)))),errs);
  ok(role+': không lỗi trang',errs.length===0,errs);
  await b.close()}
 console.log(`\nKẾT QUẢ: ${passes} đạt, ${fails} lỗi`);process.exit(fails?1:0)})();
