/* Chấm công 1-1: bấm vào ngày của bé để điểm danh ngay (mọi ngày, kể cả Chủ nhật và ngày sắp tới), cả giáo viên lẫn quản lý */
const {open,login}=require('./h.js');
let fails=0,passes=0;
const ok=(n,c,x)=>{if(c){passes++;console.log('PASS',n)}else{fails++;console.log('FAIL',n,x===undefined?'':JSON.stringify(x).slice(0,600))}};
(async()=>{
 for(const role of ['gv','tt']){
  const {b,page,errs}=await open();await login(page,role);
  const ev=(f,a)=>page.evaluate(f,a),W=ms=>page.waitForTimeout(ms||150);
  const P=await ev(r=>{const m=CM;
   /* thêm một ca Chủ nhật cho một bé của giáo viên (hoặc bé đầu tiên) để kiểm tra cả Chủ nhật */
   const base=DB.lich.find(l=>l.type==='11'&&l.day===1&&kidBy(l.hs)&&kidBy(l.hs).st==='dang'&&(r==='tt'||l.gv===U.id));
   DB.lich.push({id:'zc75',type:'11',day:0,slot:'09:45',gv:base.gv,hs:base.hs,lt:base.lt});
   S.cc={tab:'m11',m};go('cc');render();
   if(r==='gv')return{hs:base.hs,gv:base.gv,m};
   S.cc.tab='m11';render();return{hs:base.hs,gv:base.gv,m}},role);
  await ev(()=>{for(let i=0;i<40;i++){const b=[...document.querySelectorAll('[data-a="ccdeta"]')].find(x=>/Mở mọi/.test(x.textContent));if(!b)break;b.click()}});   /* chi tiết các ngày chỉ hiện khi bấm Chi tiết */
  await page.waitForSelector('.chipb');
  const n=await page.$$eval('.chipb',e=>e.length);
  ok(role+': các ngày của bé ở Chấm công 1-1 là nút bấm được',n>0,n);
  /* ngày sắp tới và Chủ nhật có nút */
  const D=await ev(p=>{const days=[...document.querySelectorAll('.chipb')].map(x=>x.dataset.v.split('|')[1]);return{fut:days.some(d=>d>TODAY),sun:days.some(d=>dow(d)===0),n:days.length}},P);
  ok(role+': có cả ngày sắp tới và ngày Chủ nhật bấm được',D.fut&&D.sun,D);
  await ev(()=>{S.cc.m=sm(CM,-1);render();if(!document.querySelector('.chipb')){for(let i=0;i<40;i++){const b=[...document.querySelectorAll('[data-a="ccdeta"]')].find(x=>/Mở mọi/.test(x.textContent));if(!b)break;b.click()}}});await W(200);   /* tháng trước: mọi ngày đã qua */
  /* bấm một ngày đã qua: mở hộp, ghi có mặt */
  const sel=await ev(p=>{const el=[...document.querySelectorAll('.chipb')].find(x=>{const [h,d]=x.dataset.v.split('|');return d<TODAY&&dow(d)!==0});if(!el)return null;const [h,d]=el.dataset.v.split('|'),l=DB.lich.find(y=>y.hs===h&&((y.type==='11'&&y.day===dow(d))||(y.type==='bu'&&y.date===d)));Object.keys(DB.att).filter(k=>k.startsWith(d+'|')&&k.endsWith('|'+h)).forEach(k=>delete DB.att[k]);render();return el.dataset.v},P);
  ok(role+': có ngày đã qua chưa điểm danh để thử',!!sel,sel);
  await page.click('.chipb[data-v="'+sel+'"]');await page.waitForSelector('.stb');
  const dis=await page.$$eval('.stb .st[disabled]',e=>e.length);
  ok(role+': hộp điểm danh ngày của bé mở được, nút trạng thái không bị khóa',dis===0);
  await page.click('.stb .st-cm >> nth=0');await W(200);
  const [hs,d]=sel.split('|');
  const A=await ev(a=>{const [h,dd]=a;return Object.entries(DB.att).filter(([k,v])=>k.startsWith(dd+'|')&&k.endsWith('|'+h)).map(x=>x[1])},[hs,d]);
  ok(role+': ghi có mặt ngay từ trang Chấm công 1-1',A.includes('cm'),A);
  /* đóng hộp: chip đổi sang trạng thái Có mặt */
  await ev(()=>{S.modal=null;render()});await W();
  const st=await ev(a=>{const [h,dd]=a;const el=document.querySelector('.chipb[data-v="'+h+'|'+dd+'"]');return el?el.querySelector('.tag').className:''},[hs,d]);
  ok(role+': sau khi ghi, ngày của bé đổi màu thành "có mặt"',/\bok\b/.test(st),st);
  /* ngày Chủ nhật */
  const sun=await ev(()=>{const el=[...document.querySelectorAll('.chipb')].find(x=>dow(x.dataset.v.split('|')[1])===0);return el?el.dataset.v:null});
  await page.click('.chipb[data-v="'+sun+'"]');await page.waitForSelector('.stb');
  await page.click('.stb .st-cm >> nth=0');await W(200);
  const [hs2,d2]=sun.split('|');
  const S2=await ev(a=>DB.att[a[1]+'|zc75|'+a[0]],[hs2,d2]);
  ok(role+': điểm danh được ca Chủ nhật từ trang Chấm công 1-1',S2==='cm',S2);
  ok(role+': không lỗi trang',errs.length===0,errs);
  await b.close()}
 console.log(`\nKẾT QUẢ: ${passes} đạt, ${fails} lỗi`);process.exit(fails?1:0)})();
