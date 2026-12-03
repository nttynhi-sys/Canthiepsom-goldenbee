/* Học bù: bảng theo tháng, gom theo giáo viên, sắp theo tên bé, đánh số thứ tự */
const {open,login}=require('./h.js');
let fails=0,passes=0;
const ok=(n,c,x)=>{if(c){passes++;console.log('PASS',n)}else{fails++;console.log('FAIL',n,x===undefined?'':JSON.stringify(x).slice(0,500))}};
(async()=>{const {b,page,errs}=await open();await login(page,'tt');
 const ev=(f,a)=>page.evaluate(f,a),W=ms=>page.waitForTimeout(ms||100);
 /* tạo vài yêu cầu trong tháng hiện tại cho hai giáo viên */
 await ev(()=>{const ls=DB.lich.filter(x=>x.type==='11');const gs=[...new Set(ls.map(l=>l.gv))].slice(0,2);let n=0;
  gs.forEach(g=>ls.filter(l=>l.gv===g).slice(0,3).forEach(l=>{DB.mk.push({id:'mkQ'+(n++)+uid(),hs:l.hs,from:{d:TODAY.slice(0,7)+'-0'+(1+n%8),sid:l.id,kind:'11',slot:l.slot},by:'tt',why:'t',s:'dk',props:[],pick:null,log:[]})}));
  S.v='hb';render()});
 await page.waitForSelector('#hbm');
 const R=await ev(()=>{const hs=[...document.querySelectorAll('.card h3')].filter(h=>/yêu cầu/.test(h.textContent));
  return hs.map(h=>{const t=h.nextElementSibling.querySelectorAll('tbody tr');return{n:t.length,stt:[...t].map(r=>r.children[0].textContent),names:[...t].map(r=>r.children[1].textContent)}})});
 ok('có nhóm theo giáo viên (>=2) kèm bảng',R.length>=2,R.length);
 ok('STT từng giáo viên đánh số 1..n',R.every(g=>g.stt.every((v,i)=>+v===i+1)),R.map(g=>g.stt));
 ok('trong nhóm sắp theo tên bé',R.every(g=>g.names.every((v,i)=>!i||g.names[i-1].localeCompare(v,'vi')<=0)),R.map(g=>g.names));
 await ev(()=>{DB.mk.push({id:'mkOld'+uid(),hs:DB.kids[0].id,from:{d:'2026-01-05',sid:DB.lich.find(x=>x.type==='11').id,kind:'11',slot:'09:00'},by:'tt',why:'t',s:'dk',props:[],pick:null,log:[]});S.hb.m=TODAY.slice(0,7);render()});
 ok('có nút xem tất cả tháng khi còn yêu cầu chờ ở tháng khác',!!(await page.$('[data-a="hball"]')));await page.click('[data-a="hball"]');await W();
 ok('bấm Xem tất cả tháng bỏ lọc tháng',await ev(()=>S.hb.m===''));
 await page.selectOption('#hbm','');await W();
 ok('chọn Tất cả tháng vẫn vẽ được',!!(await page.$('.card h3')));
 await page.screenshot({path:'/tmp/hb.png'});
 ok('không lỗi trình duyệt',errs.length===0,errs);
 await b.close();console.log(`\n${passes} PASS, ${fails} FAIL`);process.exit(fails?1:0)})();
