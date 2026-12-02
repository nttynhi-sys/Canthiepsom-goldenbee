/* Điểm danh học sinh: giáo viên ghi chú từng buổi (ví dụ "Nghỉ nhưng học bù"), chấm có mặt vẫn ghi chú được; hiện ở bảng ngày, bảng tháng, Chấm công 1-1, cổng phụ huynh, phiếu thu */
const {open,login}=require('./h.js');
let fails=0,passes=0;
const ok=(n,c,x)=>{if(c){passes++;console.log('PASS',n)}else{fails++;console.log('FAIL',n,x===undefined?'':JSON.stringify(x).slice(0,600))}};
(async()=>{
 for(const role of ['gv','tt']){
  const {b,page,errs}=await open();await login(page,role);
  const ev=(f,a)=>page.evaluate(f,a),W=ms=>page.waitForTimeout(ms||150);
  const P=await ev(()=>{let d=addD(TODAY,-1),s=null;for(let i=0;i<40&&!s;i++){d=addD(TODAY,-1-i);if(!isSch(d)||isClosed(d))continue;s=dayList(d).find(x=>x.kind==='11'&&x.kids.length&&(seesAll()?true:rowHas(x,U.id))&&canKidOn(x.kids[0].id,d,x.sid))}
   if(!s)return null;DB.atn={};delete DB.att[attKey(d,s.sid,s.kids[0].id)];S.dd={tab:'roll',date:d,m:d.slice(0,7),q:'',pr:'',fl:'',gv:'',kid:'',un:false};go('dd');render();
   return{d,sid:s.sid,hs:s.kids[0].id,kn:s.kids[0].n,key:attKey(d,s.sid,s.kids[0].id)}});
  ok(role+': có buổi 1-1 để thử',!!P,P);
  await page.waitForSelector('input.an');
  ok(role+': mỗi dòng điểm danh có ô ghi chú và nút "Nghỉ nhưng học bù"',(await page.$$('input.an')).length>0&&/Nghỉ nhưng học bù/.test(await page.textContent('#main')));
  /* chấm có mặt rồi vẫn ghi chú được */
  await ev(p=>{ACT.att(p.d+'|'+p.sid+'|'+p.hs+'|cm');render()},P);await W();
  const sel='input.an[data-v="'+P.key+'"]';
  await page.fill(sel,'Có mặt nhưng về sớm 10 phút');await page.press(sel,'Tab');await W(200);
  const A1=await ev(p=>({att:DB.att[p.key],an:(DB.atn||{})[p.key]}),P);
  ok(role+': đã chấm có mặt vẫn ghi chú được, điểm danh không đổi',A1.att==='cm'&&A1.an==='Có mặt nhưng về sớm 10 phút',A1);
  /* nút ghi nhanh: nghỉ nhưng học bù, bấm lại thì bỏ */
  await page.click('[data-a="atnq"][data-v^="'+P.key+'|"]');await W(200);
  const A2=await ev(p=>(DB.atn||{})[p.key],P);
  ok(role+': nút "Nghỉ nhưng học bù" ghi nhanh vào ô ghi chú',A2==='Nghỉ nhưng học bù'&&(await page.$eval(sel,e=>e.value))==='Nghỉ nhưng học bù',A2);
  /* chuyển sang nghỉ P: ghi chú vẫn còn */
  await ev(p=>{ACT.att(p.d+'|'+p.sid+'|'+p.hs+'|p');render()},P);await W();
  ok(role+': đổi trạng thái điểm danh không làm mất ghi chú',(await ev(p=>(DB.atn||{})[p.key],P))==='Nghỉ nhưng học bù');
  await page.click('[data-a="atnq"][data-v^="'+P.key+'|"]');await W(200);
  ok(role+': bấm lại nút ghi nhanh thì xóa ghi chú',!(await ev(p=>p.key in (DB.atn||{}),P)));
  /* giới hạn độ dài và khoảng trắng */
  await page.fill(sel,'x'.repeat(200));await page.press(sel,'Tab');await W(200);
  const L=await ev(p=>((DB.atn||{})[p.key]||'').length,P);
  ok(role+': ghi chú tối đa 120 ký tự',L===120,L);
  await page.fill(sel,'Nghỉ nhưng học bù');await page.press(sel,'Tab');await W(200);
  /* hiện ở bảng chấm công tháng và hộp sửa nhanh */
  await ev(p=>{S.dd={tab:'sheet',date:p.d,m:p.d.slice(0,7),q:'',pr:'',fl:'',gv:'',kid:p.hs,un:false};go('dd');render()},P);await W();
  const sh=await ev(p=>{const el=document.querySelector('button.dcell[data-v="'+p.hs+'|'+p.d+'"]');return el?{title:el.title,mark:!!el.querySelector('.anm')}:null},P);
  ok(role+': bảng chấm công tháng có dấu ✎ và hiện ghi chú khi rê chuột',sh&&sh.mark&&/Nghỉ nhưng học bù/.test(sh.title),sh);
  await ev(p=>{ACT.scopen(p.hs+'|'+p.d);render()},P);await W();
  ok(role+': hộp sửa nhanh một ô có ô ghi chú với nội dung đã lưu',(await page.$eval('.mdl input.an',e=>e.value))==='Nghỉ nhưng học bù');
  /* Chấm công 1-1: chip ngày có ghi chú */
  await ev(p=>{S.modal=null;S.cc={tab:'m11',m:p.d.slice(0,7)};go('cc');render();for(let i=0;i<40;i++){const b=[...document.querySelectorAll('[data-a="ccdeta"]')].find(x=>/Mở mọi/.test(x.textContent));if(!b)break;b.click()}},P);await W();
  const ch=await ev(p=>{const els=[...document.querySelectorAll('.chipb[data-v="'+p.hs+'|'+p.d+'"]')].map(el=>({t:el.title,x:el.textContent}));return els.find(e=>/Ghi chú/.test(e.t))||els[0]||null},P);
  ok(role+': Chấm công 1-1: ngày có ghi chú hiện dấu ✎ và nội dung',ch&&/✎/.test(ch.x)&&/Nghỉ nhưng học bù/.test(ch.t),ch);
  /* không ghi chú được cho bé không phải của mình (giáo viên) */
  if(role==='gv'){
   const X=await ev(p=>{const other=DB.kids.find(k=>!canKid(k.id)&&DB.lich.some(l=>l.hs===k.id));if(!other)return{skip:1};const l=DB.lich.find(x=>x.hs===other.id&&x.type==='11'),key=attKey(p.d,l.id,other.id);
    const t=document.createElement('input');t.dataset.v=key;CHG.atn('trộm ghi chú',t);return{wrote:key in (DB.atn||{})}},P);
   ok('giáo viên: không ghi chú được cho bé không phụ trách',X.skip||X.wrote===false,X)}
  ok(role+': không lỗi trang',errs.length===0,errs);
  await b.close()}
 /* Văn phòng chỉ xem: thấy ghi chú, không có ô nhập */
 {const {b,page,errs}=await open();await login(page,'vp');
  const R=await page.evaluate(()=>{let d=addD(TODAY,-1),s=null;for(let i=0;i<40&&!s;i++){d=addD(TODAY,-1-i);if(!isSch(d)||isClosed(d))continue;s=dayList(d).find(x=>x.kind==='11'&&x.kids.length)}
   const k=s.kids[0],key=attKey(d,s.sid,k.id);DB.atn={};DB.atn[key]='Nghỉ nhưng học bù';S.dd={tab:'roll',date:d,m:d.slice(0,7),q:'',pr:'',fl:'',gv:'',kid:'',un:false};go('dd');render();
   return{inputs:document.querySelectorAll('input.an').length,txt:/Ghi chú:.*Nghỉ nhưng học bù/.test(document.querySelector('#main').textContent)}});
  ok('Văn phòng chỉ xem điểm danh: thấy ghi chú, không có ô nhập',R.inputs===0&&R.txt,R);
  ok('không lỗi trang (Văn phòng)',errs.length===0,errs);await b.close()}
 /* phụ huynh: thấy ghi chú ở lịch tháng, thẻ ghi chú và chi tiết phiếu thu */
 {const {b,page,errs}=await open();await login(page,'ph');
  const R=await page.evaluate(()=>{const m=sm(CM,-1);let k=null,l=null,d=null;
   for(const x of myKids().filter(y=>y.st==='dang')){for(const ll of DB.lich.filter(z=>z.hs===x.id&&z.type==='11'&&z.day>=1&&z.day<=5)){const dd=mDates(m).filter(q=>dow(q)===ll.day&&!isClosed(q))[0];if(dd&&schedF(x,m).some(r=>r.d===dd&&r.sid===ll.id&&r.kind==='11'&&!r.inc)){k=x;l=ll;d=dd;break}}if(k)break}
   if(!k)return{skip:1};DB.atn={};DB.atn[attKey(d,l.id,k.id)]='Nghỉ nhưng học bù';DB.att[attKey(d,l.id,k.id)]='tt';
   S.cp=Object.assign({kid:k.id,tab:'ch',m},S.cp||{});S.cp.m=m;S.cp.tab='ch';S.cp.kid=k.id;go('cp');render();
   const html=document.querySelector('#main').innerHTML;
   return{card:/Ghi chú của giáo viên/.test(html)&&/Nghỉ nhưng học bù/.test(html),mark:/class="anm"/.test(html),inputs:document.querySelectorAll('input.an').length,pdf:hdHtml(k,sm(m,1),{f:1}).includes('Ghi chú: Nghỉ nhưng học bù')}});
  ok('phụ huynh thấy thẻ "Ghi chú của giáo viên" và dấu ✎ ở lịch tháng của bé, không sửa được',R.skip||(R.card&&R.mark&&R.inputs===0),R);
  ok('phiếu thu của phụ huynh ghi ghi chú ở chi tiết buổi nghỉ',R.skip||R.pdf,R);
  ok('không lỗi trang (phụ huynh)',errs.length===0,errs);await b.close()}
 console.log(`\nKẾT QUẢ: ${passes} đạt, ${fails} lỗi`);process.exit(fails?1:0)})();
