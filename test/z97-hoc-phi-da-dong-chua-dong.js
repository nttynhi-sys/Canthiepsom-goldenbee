/* Học phí: tab "Đã đóng / Chưa đóng" — danh sách trẻ đã đóng và tổng đã đóng, trẻ chưa đóng và tổng cần đóng */
const {open,login}=require('./h.js');
let fails=0,passes=0;
const ok=(n,c,x)=>{if(c){passes++;console.log('PASS',n)}else{fails++;console.log('FAIL',n,x===undefined?'':JSON.stringify(x).slice(0,500))}};
(async()=>{const {b,page,errs}=await open();await login(page,'tt');
 const ev=(f,a)=>page.evaluate(f,a),W=ms=>page.waitForTimeout(ms||100);
 /* dựng: bé A đóng đủ, bé B đóng một phần, bé C chưa đóng gì */
 const K=await ev(()=>{const m=CM,ks=DB.kids.filter(k=>k.st==='dang'&&feeBreak(k,m).gross>0).slice(0,3);
  ks.forEach(k=>{DB.lg=DB.lg.filter(e=>!(e.hs===k.id&&(e.kind==='hp'||e.kind==='thu'||e.kind==='hoan')&&e.m===m));for(const key of Object.keys(DB.set))if(key.startsWith(k.id+'|'))delete DB.set[key];
   DB.lg.push({id:'z97h'+k.id,hs:k.id,date:m+'-01',kind:'hp',amt:1000000,m,note:'Học phí',man:1})});
  const [a,bb,c]=ks;DB.lg.push({id:'z97a',hs:a.id,date:m+'-05',kind:'thu',amt:1000000,m,note:'thu'},{id:'z97b',hs:bb.id,date:m+'-05',kind:'thu',amt:400000,m,note:'thu'});
  return{a:a.id,b:bb.id,c:c.id,m}});
 const R=await ev(a=>{const P=hpPaidSplit(a.m,'');const ids=x=>x.map(y=>y.k.id);return{inDone:ids(P.done),inTodo:ids(P.todo),inPart:ids(P.part),inNone:ids(P.none),doneSum:P.doneSum,todoSum:P.todoSum,left:P.todo.filter(x=>x.k.id===a.b).map(x=>x.left),due:monthFee(kidBy(a.b),a.m).due}},K);
 ok('bé đóng đủ nằm ở danh sách đã đóng, bé đóng một phần và chưa đóng nằm ở chưa đóng',R.inDone.includes(K.a)&&!R.inTodo.includes(K.a)&&R.inTodo.includes(K.b)&&R.inTodo.includes(K.c)&&!R.inDone.includes(K.b),{a:K.a,done:R.inDone.length,todo:R.inTodo.length});
 ok('ba nhóm: đóng đủ / đóng còn thiếu (đã nhập số tiền) / chưa đóng hẳn',R.inPart.includes(K.b)&&!R.inNone.includes(K.b)&&R.inNone.includes(K.c)&&!R.inPart.includes(K.c)&&!R.inPart.includes(K.a)&&!R.inNone.includes(K.a),{part:R.inPart.length,none:R.inNone.length});
 ok('còn phải đóng của bé đóng một phần = phải đóng trừ đã đóng',R.left[0]===R.due-400000&&R.left[0]>0,{left:R.left,due:R.due});
 const U=await ev(a=>{S.v='hp';S.hp={tab:'dd',m:a.m,st:'',q:''};render();const t=document.querySelector('#main').textContent,ths=[...document.querySelectorAll('#main th')].map(x=>x.textContent.trim());
  const P=hpPaidSplit(a.m,'');return{tab:[...document.querySelectorAll('#main .tab')].some(x=>x.textContent.trim()==='Đã đóng / Thiếu / Chưa đóng'),h1:/Trẻ đã đóng học phí \(\d+\)/.test(t),h2:/Trẻ chưa đóng học phí \(\d+\)/.test(t),tot1:/Tổng đã đóng \(\d+ bé\)/.test(t),h3:/Trẻ đóng còn thiếu học phí \(\d+\)/.test(t),tot2:/Tổng đóng còn thiếu \(\d+ bé\)/.test(t),tot3:/Tổng chưa đóng \(\d+ bé\)/.test(t),col:ths.includes('Còn thiếu'),sum:t.includes(fnum(P.doneSum))&&t.includes(fnum(P.partSum))&&t.includes(fnum(P.noneSum)),x:!!document.querySelector('[data-a="hpdxl"]')}},K);
 ok('có tab, hai danh sách, tổng đã đóng và tổng cần đóng, cột còn phải đóng, nút Excel',Object.values(U).every(Boolean),U);
 const S2=await ev(a=>{S.hp.q='zzzkhongco';render();const t=document.querySelector('#main').textContent;S.hp.q='';return/Chưa có bé nào đã đóng/.test(t)&&/Không có bé nào đóng thiếu/.test(t)&&/Tất cả các bé đã đóng học phí/.test(t)},K);
 ok('tìm không thấy: hiện thông báo rỗng ở cả hai danh sách',S2);
 for(const role of ['vp']){const o=await open();await login(o.page,role);const r=await o.page.evaluate(()=>{S.v='hp';S.hp={tab:'dd',m:CM,st:'',q:''};render();return/Trẻ chưa đóng học phí/.test(document.querySelector('#main').textContent)});ok(role+': xem được danh sách đã đóng / chưa đóng',r);await o.b.close()}
 {const o=await open();await login(o.page,'gv');const r=await o.page.evaluate(()=>{try{S.v='hp';render()}catch(e){}return/Trẻ chưa đóng học phí/.test(document.querySelector('#main').textContent)});ok('giáo viên không thấy dữ liệu học phí',!r);await o.b.close()}
 ok('không lỗi trang',errs.length===0,errs);
 await b.close();console.log(`\n${passes} PASS, ${fails} FAIL`);process.exit(fails?1:0)})();
