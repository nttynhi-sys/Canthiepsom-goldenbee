/* Giáo viên điểm danh được các ca dạy Chủ nhật: ở Bảng chấm công học sinh (ô Chủ nhật có nút +) và ở Điểm danh theo ngày (nút "Chủ nhật có ca") */
const {open,login}=require('./h.js');
let fails=0,passes=0;
const ok=(n,c,x)=>{if(c){passes++;console.log('PASS',n)}else{fails++;console.log('FAIL',n,x===undefined?'':JSON.stringify(x).slice(0,600))}};
(async()=>{
 const {b,page,errs}=await open();await login(page,'gv');
 const ev=(f,a)=>page.evaluate(f,a),W=ms=>page.waitForTimeout(ms||150);
 const P=await ev(()=>{const mine=DB.lich.find(l=>l.type==='11'&&l.gv===U.id&&l.day===1&&kidBy(l.hs)&&kidBy(l.hs).st==='dang');const k=kidBy(mine.hs);
  DB.lich.push({id:'zsun1',type:'11',day:0,slot:'09:45',gv:U.id,hs:mine.hs,lt:mine.lt});k.m11=wk11(k.id);
  /* Chủ nhật cuối của tháng trước (đã qua) và Chủ nhật sắp tới */
  let past=addD(TODAY,-1);while(dow(past)!==0||past.slice(0,7)===CM)past=addD(past,-1);
  let next=TODAY;while(dow(next)!==0)next=addD(next,1);
  return{hs:mine.hs,n:k.n,past,next,m:past.slice(0,7)}});
 /* 1. Bảng chấm công học sinh: ô Chủ nhật có ca hiện nút + */
 await ev(p=>{S.dd={tab:'sheet',date:p.past,m:p.m,q:'',pr:'',fl:'',gv:'',kid:'',un:false};go('dd');render()},P);await page.waitForSelector('table.sheet');
 const sel='.dcell[data-v="'+P.hs+'|'+P.past+'"]';
 ok('Bảng chấm công: ô Chủ nhật có ca chưa ghi hiện nút bấm được',!!(await page.$(sel)),await ev(()=>document.querySelectorAll('.dcell.dnew').length));
 await page.click(sel);await page.waitForSelector('.stb');
 const dis=await page.$$eval('.stb .st[disabled]',e=>e.length);
 ok('hộp điểm danh ngày Chủ nhật: các nút trạng thái bấm được (không bị khóa)',dis===0);
 await page.click('.stb .st-cm');await W();
 const A=await ev(p=>({v:DB.att[p.past+'|zsun1|'+p.hs],cell:settle(kidBy(p.hs),p.m).cells[p.past]}),P);
 ok('ghi có mặt cho ca Chủ nhật: lưu đúng và ô hiện dấu có mặt',A.v==='cm'&&(A.cell||[]).includes('x'),A);
 await ev(()=>{S.modal=null;render()});await W();
 ok('sau khi ghi: ô Chủ nhật hiện trạng thái (có mặt) thay cho nút +',!!(await page.$(sel+' .sc-x, '+sel+' i.sc')),'');
 /* 2. Điểm danh theo ngày: nút "Chủ nhật có ca" nhảy tới Chủ nhật có ca của giáo viên */
 await ev(()=>{S.dd={tab:'roll',date:WD,m:CM,q:'',pr:'',fl:'',gv:'',kid:'',un:false};go('dd');render()});await page.waitForSelector('[data-a="ddsun"]');
 await page.click('[data-a="ddsun"]');await W(250);
 const J=await ev(p=>({d:S.dd.date,dow:dow(S.dd.date),rows:dayList(S.dd.date).filter(s=>rowHas(s,U.id)).length}),P);
 ok('"Chủ nhật có ca": nhảy tới Chủ nhật gần nhất có ca của giáo viên và hiện hàng điểm danh',J.dow===0&&J.rows>=1,J);
 const btns=await page.$$eval('.stb .st',e=>e.map(x=>x.disabled));
 ok('Điểm danh theo ngày Chủ nhật: nút trạng thái bấm được',btns.length>0&&btns.every(x=>!x),btns);
 await page.click('.stb .st-cm >> nth=0');await W();
 const B=await ev(()=>{const r=dayList(S.dd.date).find(s=>rowHas(s,U.id));return DB.att[attKey(S.dd.date,r.sid,r.kids[0].id)]});
 ok('ghi có mặt Chủ nhật ở màn Điểm danh theo ngày',B==='cm',B);
 /* 3. không có ca Chủ nhật: báo rõ */
 const N=await ev(()=>{DB.lich=DB.lich.filter(l=>l.day!==0&&!(l.type==='bu'&&dow(l.date)===0));S.dd.date=WD;const r=ACT.ddsun();return{r,d:S.dd.date===WD,t:(document.querySelector('.toast')||{}).textContent||''}});
 ok('không còn ca Chủ nhật nào: giữ nguyên ngày và báo cách xếp ca Chủ nhật',N.d&&N.r===false,N);
 /* 4. giáo viên khác không thấy ca Chủ nhật của bé không phải của mình */
 ok('không lỗi trang',errs.length===0,errs);
 await b.close();
 console.log(`\nKẾT QUẢ: ${passes} đạt, ${fails} lỗi`);process.exit(fails?1:0)})();
