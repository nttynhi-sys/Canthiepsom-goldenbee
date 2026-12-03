/* Học phí: cột GV phụ trách, tên bé không bị cắt dòng */
const {open,login}=require('./h.js');
let fails=0,passes=0;
const ok=(n,c,x)=>{if(c){passes++;console.log('PASS',n)}else{fails++;console.log('FAIL',n,x===undefined?'':JSON.stringify(x).slice(0,500))}};
(async()=>{const {b,page,errs}=await open();await login(page,'tt');
 const ev=(f,a)=>page.evaluate(f,a);
 await ev(()=>{S.v='hp';render()});
 const H=await ev(()=>{const t=[...document.querySelectorAll('table')].find(t=>/GV phụ trách/.test(t.tHead.textContent));return t?[...t.tHead.querySelectorAll('th')].map(x=>x.textContent):[]});
 ok('bảng học phí có cột GV phụ trách ngay sau Bé',H[0]==='Bé'&&H[1]==='GV phụ trách',H);
 const R=await ev(()=>{const t=[...document.querySelectorAll('table')].find(t=>/GV phụ trách/.test(t.tHead.textContent)),tr=t.querySelector('tbody tr'),k=DB.kids.find(x=>tr.children[0].textContent.startsWith(x.n));return{gv:tr.children[1].textContent,exp:kTs(k).map(sn),nw:getComputedStyle(tr.children[0].querySelector('b')).whiteSpace,name:tr.children[0].querySelector('b').getBoundingClientRect().height<30}});
 ok('ô GV hiện đúng giáo viên của bé',R.exp.every(n=>R.gv.includes(n)),R);
 ok('tên bé không xuống dòng',R.nw==='nowrap'&&R.name,R);
 const hasTab=await ev(()=>{const t=[...document.querySelectorAll('[data-a="hptab"],[data-a="hpt"]')];return t.length});
 ok('không lỗi trình duyệt',errs.length===0,errs);
 await page.screenshot({path:'/tmp/hp.png'});
 await b.close();console.log(`\n${passes} PASS, ${fails} FAIL`);process.exit(fails?1:0)})();
