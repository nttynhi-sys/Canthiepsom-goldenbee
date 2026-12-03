/* Chấm công 1-1: mỗi giáo viên một bảng tổng hợp theo bé (tổng ca, buổi học, buổi phép, công tổng); bấm Chi tiết mới hiện các ngày giờ cụ thể */
const {open,login}=require('./h.js');
let fails=0,passes=0;
const ok=(n,c,x)=>{if(c){passes++;console.log('PASS',n)}else{fails++;console.log('FAIL',n,x===undefined?'':JSON.stringify(x).slice(0,600))}};
(async()=>{
 for(const role of ['tt','gv']){
  const {b,page,errs}=await open();await login(page,role);
  const ev=(f,a)=>page.evaluate(f,a),W=ms=>page.waitForTimeout(ms||150);
  const P=await ev(()=>{const m=sm(CM,-1);S.cc={tab:'m11',m};go('cc');render();
   const L=cc11List(m,ccOneRows(m)).filter(x=>x.n&&(seesAll()||x.gv===U.id)),x=L.find(y=>y.kids.length>=2)||L[0],o=x.kids[0];
   return{m,gv:x.gv,kids:x.kids.map(k=>({id:k.k.id,n:k.n,cm:k.cm,p:k.p,kp:k.kp,days:k.days.length,cong:k.cong})),tot:x.kids.reduce((a,k)=>a+k.n,0),cong:x.cong,cards:L.length}});
  ok(role+': có bảng tổng hợp cho giáo viên có ca 1-1',P.cards>=1,P);
  /* mặc định: chỉ bảng tổng hợp, chưa có ngày giờ cụ thể */
  const D0=await ev(()=>{const tx=document.querySelector('#main').textContent;return{chips:document.querySelectorAll('.chipb').length,tags:document.querySelectorAll('.ccdet').length,h:["Tổng ca","Buổi học","Học bù","Buổi phép","Công tổng"].every(s=>tx.includes(s)),btn:document.querySelectorAll('[data-a="ccdet"]').length,sum:document.querySelectorAll('.ccsum').length,old:/Các ngày/.test(tx)}});
  ok(role+': mặc định chưa hiện ngày giờ cụ thể, chỉ có bảng tổng hợp',D0.chips===0&&D0.tags===0&&!D0.old,D0);
  ok(role+': bảng có cột Tổng ca, Buổi học, Buổi phép, Công tổng, nút Chi tiết từng bé và dòng Tổng',D0.h&&D0.btn>=P.kids.length&&D0.sum>=1,D0);
  /* dòng Tổng của giáo viên khớp tổng các bé */
  const T=await ev(g=>{const card=[...document.querySelectorAll('#main .card')].find(c=>c.querySelector('h2')&&c.querySelector('h2').textContent===sn(g));const r=card.querySelector('.ccsum');const c=[...r.children].map(x=>x.textContent.trim());return{tot:+c[1],cm:+c[2],cong:c[8]}},P.gv);
  ok(role+': dòng Tổng khớp tổng ca và công của giáo viên',T.tot===P.tot&&String(T.cong)===(await ev(c=>cgf(c),P.cong)),{T,P:P.tot});
  /* bấm Chi tiết một bé: chỉ bé đó hiện các ngày */
  const k0=P.kids[0];
  await page.click('[data-a="ccdet"][data-v="'+P.gv+'|'+k0.id+'"]');await W(200);
  const D1=await ev(a=>({chips:document.querySelectorAll('.ccdet .chipb,.ccdet span[title]').length,rows:document.querySelectorAll('.ccdet').length,txt:document.querySelector('[data-a="ccdet"][data-v="'+a.gv+'|'+a.id+'"]').textContent,exp:document.querySelector('[data-a="ccdet"][data-v="'+a.gv+'|'+a.id+'"]').getAttribute('aria-expanded')}),{gv:P.gv,id:k0.id});
  ok(role+': bấm Chi tiết một bé: hiện đúng các buổi của bé đó, nút đổi thành "Ẩn chi tiết"',D1.rows===1&&D1.chips>=1&&D1.chips<=k0.days&&/Ẩn chi tiết/.test(D1.txt)&&D1.exp==='true',D1);
  /* bấm lại: ẩn */
  await page.click('[data-a="ccdet"][data-v="'+P.gv+'|'+k0.id+'"]');await W(200);
  ok(role+': bấm lại thì ẩn các ngày giờ',(await ev(()=>document.querySelectorAll('.ccdet').length))===0);
  /* mở mọi chi tiết của giáo viên */
  await page.click('[data-a="ccdeta"][data-v="'+P.gv+'"]');await W(200);
  const D2=await ev(g=>({rows:document.querySelectorAll('.ccdet').length,btn:document.querySelector('[data-a="ccdeta"][data-v="'+g+'"]').textContent}),P.gv);
  ok(role+': "Mở mọi chi tiết" hiện chi tiết của tất cả bé của giáo viên đó',D2.rows===P.kids.length&&/Ẩn mọi chi tiết/.test(D2.btn),D2);
  /* chi tiết vẫn bấm điểm danh được (ngày giờ cụ thể) */
  ok(role+': ở phần chi tiết, các ngày vẫn là nút bấm để điểm danh',(await ev(()=>document.querySelectorAll('.ccdet .chipb').length))>=1);
  await page.click('[data-a="ccdeta"][data-v="'+P.gv+'"]');await W(200);
  ok(role+': "Ẩn mọi chi tiết" đóng hết',(await ev(()=>document.querySelectorAll('.ccdet').length))===0);
  /* Excel chi tiết vẫn có đủ ngày giờ (không đổi) */
  if(role==='tt'){
   await ev(()=>{window.__x=null;window.exportXLSX=async(n,sh)=>{window.__x={n,sh}}});await page.click('[data-a="cc11xl"]');await W(200);
   const X=await ev(()=>window.__x?window.__x.sh.map(s=>[s.n,s.rows.length]):null);
   ok('xuất Excel vẫn đủ sheet Tổng hợp và Chi tiết',X&&X[0][0]==='Tổng hợp'&&X[1][0]==='Chi tiết'&&X[1][1]>5,X)}
  ok(role+': không lỗi trang',errs.length===0,errs);
  await b.close()}
 console.log(`\nKẾT QUẢ: ${passes} đạt, ${fails} lỗi`);process.exit(fails?1:0)})();
