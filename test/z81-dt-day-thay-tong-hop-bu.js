/* Nút DT (dạy thay) ở điểm danh; bảng chấm công trẻ tổng hợp đủ khi giáo viên sửa buổi học bù thành nghỉ, có dòng Tổng */
const {open,login}=require('./h.js');
let fails=0,passes=0;
const ok=(n,c,x)=>{if(c){passes++;console.log('PASS',n)}else{fails++;console.log('FAIL',n,x===undefined?'':JSON.stringify(x).slice(0,600))}};
(async()=>{
 for(const role of ['tt','gv']){
  const {b,page,errs}=await open();await login(page,role);
  const ev=(f,a)=>page.evaluate(f,a),W=ms=>page.waitForTimeout(ms||150);
  /* dựng một buổi 1-1 đã qua có dạy thay (đổi giờ) */
  const P=await ev(()=>{let d=addD(TODAY,-1),pick=null;
   for(let i=0;i<40&&!pick;i++){d=addD(TODAY,-1-i);if(!isSch(d)||isClosed(d))continue;const L=dayList(d).filter(x=>x.kind==='11'&&x.kids.length&&!x.sub&&(seesAll()?true:x.gv!==U.id));if(L.length>=1)pick={d,a:L[0],b:L[1]||null}}
   if(!pick)return null;const sub=seesAll()?DB.staff.find(s=>isTeacher(s)&&s.id!==pick.a.gv):stBy(U.id);   /* giáo viên: mình là người dạy thay của buổi do giáo viên khác dạy */
   DB.sub=(DB.sub||[]).filter(x=>!(x.d===pick.d&&x.sid===pick.a.sid));DB.sub.push({id:'dtx1',d:pick.d,sid:pick.a.sid,hs:pick.a.kids[0].id,gv:sub.id,og:pick.a.gv,by:'x',at:TODAY,slot:'18:00'});
   S.dd={tab:'roll',date:pick.d,m:pick.d.slice(0,7),q:'',pr:'',fl:'',gv:'',kid:'',un:false};go('dd');render();
   return{d:pick.d,sid:pick.a.sid,hs:pick.a.kids[0].id,sn:sn(sub.id),og:sn(pick.a.gv),other:seesAll()&&pick.b&&!subOf(pick.d,pick.b.sid)?pick.b.sid:null}});
  ok(role+': có buổi để thử',!!P,P);
  ok(role+': mỗi buổi 1-1 có nút DT, buổi có dạy thay sáng màu',await ev(p=>{const a=document.querySelector('[data-a="dtopen"][data-v="'+p.d+'|'+p.sid+'"]');return !!a&&a.classList.contains('y')},P));
  await page.click('[data-a="dtopen"][data-v="'+P.d+'|'+P.sid+'"]');await page.waitForSelector('.mdl');
  const tx=await page.textContent('.mdl');
  ok(role+': bấm DT hiện tên giáo viên dạy thay và giờ dạy thay',tx.includes(P.sn)&&/18:00/.test(tx)&&/Giờ dạy thay/.test(tx)&&/Giờ học thường lệ/.test(tx),tx.slice(0,300));
  await page.click('[data-a="mx"]');await W();
  if(P.other){await page.click('[data-a="dtopen"][data-v="'+P.d+'|'+P.other+'"]');await page.waitForSelector('.mdl');
   ok(role+': buổi không dạy thay: báo không có dạy thay',/Không có dạy thay/.test(await page.textContent('.mdl')));await page.click('[data-a="mx"]');await W()}
  /* bảng chấm công tháng: ô có dạy thay có dấu DT, bấm ô mở hộp có nút DT */
  await ev(p=>{S.dd={tab:'sheet',date:p.d,m:p.d.slice(0,7),q:'',pr:'',fl:'',gv:'',kid:p.hs,un:false};go('dd');render()},P);await W();
  ok(role+': bảng chấm công tháng: ô ngày có dạy thay có dấu DT',await ev(p=>{const el=document.querySelector('button.dcell[data-v="'+p.hs+'|'+p.d+'"]');return !!el&&!!el.querySelector('.dtm')},P));
  await ev(p=>{ACT.scopen(p.hs+'|'+p.d);render()},P);await W();
  ok(role+': hộp sửa nhanh một ô có nút DT',(await page.$$('.mdl [data-a="dtopen"]')).length>=1);
  await page.click('.mdl [data-a="dtopen"]');await W();
  ok(role+': từ hộp sửa nhanh bấm DT cũng thấy tên giáo viên dạy thay',(await page.textContent('.mdl')).includes(P.sn));
  await ev(()=>{S.modal=null;render()});
  /* tổng hợp: buổi học bù bị giáo viên sửa thành nghỉ vẫn được tính, chưa ghi được tính vào Chưa ghi */
  const R=await ev(()=>{const k=DB.kids.find(x=>x.st==='dang'&&DB.lich.some(l=>l.hs===x.id&&l.type==='11'));const l0=DB.lich.find(l=>l.hs===k.id&&l.type==='11');
   let d=addD(TODAY,-3);while(!isSch(d)||isClosed(d)||dow(d)===0)d=addD(d,-1);const m=d.slice(0,7);
   DB.lich.push({id:'lbx9',hs:k.id,type:'bu',date:d,slot:'17:00',gv:l0.gv});const key=d+'|lbx9|'+k.id,o={};
   for(const c of [null,'cm','p','kp','tt']){if(c)DB.att[key]=c;else delete DB.att[key];const r=settle(k,m);o[c||'none']={cell:(r.cells[d]||[]).join(),bu:r.bu,p:r.p,kp:r.kp,tt:r.tt,none:r.none,refund:r.refund}}
   return o});
  ok(role+': học bù chưa ghi tính vào Chưa ghi',R.none.none>R.cm.none&&/\?/.test(R.none.cell),R.none);
  ok(role+': học bù có mặt tính cột Bù',R.cm.bu>R.none.bu&&/B/.test(R.cm.cell),R.cm);
  ok(role+': học bù sửa thành nghỉ P/KP/TT vẫn tổng hợp ở cột nghỉ',R.p.p>R.cm.p&&R.kp.kp>R.cm.kp&&R.tt.tt>R.cm.tt&&R.p.none===R.cm.none,R);
  ok(role+': ô hiện đúng ký hiệu P, K, N cho buổi bù nghỉ',/P/.test(R.p.cell)&&/K/.test(R.kp.cell)&&/N/.test(R.tt.cell),R);
  ok(role+': học bù nghỉ không làm đổi số tiền hoàn',R.p.refund===R.cm.refund&&R.kp.refund===R.cm.refund,R);
  /* dòng Tổng của bảng chấm công trẻ */
  await ev(()=>{S.dd={tab:'sheet',date:WD,m:CM,q:'',pr:'',fl:'',gv:'',kid:'',un:false};go('dd');render()});await W();
  const T=await ev(()=>{const rows=sheetRows(),row=document.querySelector('table.sheet tfoot .sumrow');if(!row)return null;const c=[...row.children].map(x=>x.textContent.trim()),n=c.length,off=canMoney()?4:0;
   return{n:rows.length,txt:c[0],cm:+c[n-off-7],none:+c[n-off-1],cmE:rows.reduce((a,x)=>a+x.r.cm,0),noneE:rows.reduce((a,x)=>a+x.r.none,0)}});
  ok(role+': bảng chấm công trẻ có dòng Tổng, khớp tổng của mọi trẻ (không chỉ trang đang xem)',T&&T.cm===T.cmE&&T.none===T.noneE&&new RegExp('Tổng '+T.n+' trẻ').test(T.txt),T);
  ok(role+': không lỗi trang',errs.length===0,errs);
  await b.close()}
 console.log(`\nKẾT QUẢ: ${passes} đạt, ${fails} lỗi`);process.exit(fails?1:0)})();
