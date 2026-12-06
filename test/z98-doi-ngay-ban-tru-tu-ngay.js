/* Đổi ngày bán trú từ một ngày bất kỳ: các ngày trước giữ lịch cũ, từ ngày đó về sau theo lịch mới; học phí, ngày nghỉ lễ, điểm danh theo ngày */
const {open,login}=require('./h.js');
let fails=0,passes=0;
const ok=(n,c,x)=>{if(c){passes++;console.log('PASS',n)}else{fails++;console.log('FAIL',n,x===undefined?'':JSON.stringify(x).slice(0,500))}};
(async()=>{const {b,page,errs}=await open();await login(page,'tt');
 const ev=(f,a)=>page.evaluate(f,a),W=ms=>page.waitForTimeout(ms||100);
 const K=await ev(()=>{const k=DB.kids.find(k=>k.st==='dang'&&k.bt&&k.gr&&btOf(k).join()==='1,2,3,4,5'),m=CM;
  DB.hol=(DB.hol||[]).filter(h=>h.d.slice(0,7)!==m);delete k.fs;delete k.fe;delete k.bth;k.btd=[1,2,3,4,5];
  const d15=m+'-15';return{id:k.id,m,from:d15}});
 const B=await ev(a=>{const k=kidBy(a.id);const bt=x=>sched(k,a.m).filter(y=>y.kind==='bt'&&!y.xtra&&(x?x(y.d):1)).length;return{all:bt(),inv:invoice(k,a.m)}},K);
 /* đổi từ ngày 15: chỉ còn T2, T4, T6 */
 const R=await ev(a=>{S.v='hs';S.modal={t:'hs',id:a.id};const k=kidBy(a.id);
  const f=document.createElement('form');f.innerHTML='<input name="bt" value="1"><input name="gr" value="'+k.gr+'"><input name="from" value="'+a.from+'">'+'';
  return 0},K);
 const C=await ev(a=>{const k=kidBy(a.id);
  /* áp dụng trực tiếp qua cùng cấu trúc dữ liệu mà form tạo: kiểm tra đọc theo ngày */
  k.bth=[{from:'',days:[1,2,3,4,5]},{from:a.from,days:[1,3,5]}];k.btd=btOn(k,TODAY);
  const out=sched(k,a.m).filter(y=>y.kind==='bt'&&!y.xtra),before=out.filter(y=>y.d<a.from),after=out.filter(y=>y.d>=a.from);
  const badB=before.some(y=>![1,2,3,4,5].includes(dow(y.d))),badA=after.some(y=>![1,3,5].includes(dow(y.d)));
  const mdates=mDates(a.m);const ex=mdates.filter(d=>d>=a.from&&!isClosed(d)&&[2,4].includes(dow(d))).length,exB=mdates.filter(d=>d<a.from&&!isClosed(d)&&dow(d)>=1&&dow(d)<=5).length;
  return{n:out.length,badB,badA,inv:invoice(k,a.m),btNow:btOf(k).join(),on:btOn(k,a.from).join(),before:btOn(k,a.m+'-01').join(),lost:ex}},K);
 ok('trước ngày đổi vẫn đủ T2–T6, từ ngày đổi chỉ còn T2, T4, T6',!C.badB&&!C.badA&&C.on==='1,3,5'&&C.before==='1,2,3,4,5',C);
 ok('số ngày bán trú tính phí giảm đúng số ngày bỏ từ ngày đổi (T3, T5), học phí tháng thay đổi',await ev(a=>{const k=kidBy(a.id),n=sched(k,a.m).filter(y=>y.kind==='bt'&&!y.xtra).length,lost=mDates(a.m).filter(d=>d>=a.from&&!isClosed(d)&&[2,4].includes(dow(d))).length;return n===a.nOld-lost&&invoice(k,a.m)!==a.invOld},Object.assign({},K,{invOld:B.inv,nOld:B.all})));
 const D=await ev(a=>{const k=kidBy(a.id),dd=(f)=>mDates(a.m).find(x=>f(x)&&!isClosed(x)),d=dd(x=>x>=a.from&&dow(x)===1),d2=dd(x=>x>=a.from&&dow(x)===2),d0=dd(x=>x<a.from&&dow(x)===2);
  const inList=dt=>dayList(dt).some(r=>r.kind==='bt'&&r.kids.some(x=>x.id===k.id));
  return{d,d2,d0,bth:JSON.stringify(k.bth),mon:inList(d),tueAfter:inList(d2),tueBefore:d0?inList(d0):true}},K);
 ok('Điểm danh theo ngày: từ ngày đổi bé không còn trong thứ Ba, trước ngày đổi vẫn còn, thứ Hai vẫn còn',D.mon&&!D.tueAfter&&D.tueBefore,D);
 /* giao diện: form có ô Áp dụng từ ngày và thực sự đổi theo ngày */
 const U=await ev(a=>{const k=kidBy(a.id);delete k.bth;k.btd=[1,2,3,4,5];S.v='hs';S.hs=Object.assign(S.hs||{},{id:a.id,tab:'lh'});S.modal={t:'hs',id:a.id,tab:'lh'};render();
  const f=document.getElementById('btf');return{has:!!f&&!!f.elements.from,dv:f&&f.elements.from?f.elements.from.value:''}},K);
 ok('thẻ Bán trú ở hồ sơ bé có ô "Áp dụng thay đổi từ ngày"',U.has,U);
 const F=await ev(a=>{const k=kidBy(a.id),f=document.getElementById('btf');if(!f)return{err:'no form'};
  f.elements.from.value=a.from;[1,2,3,4,5,6].forEach(w=>{f.elements['bd'+w].checked=[1,3,5].includes(w)});
  const r=FORM.btf(f);return{r,bth:k.bth&&k.bth.map(x=>x.from+':'+x.days.join('')),on:btOn(k,a.from).join(),pre:btOn(k,addD(a.from,-1)).join()}},K);
 ok('lưu từ ngày: lịch sử có mốc ban đầu và mốc mới, đọc đúng theo ngày',F.bth&&F.bth.length===2&&F.on==='1,3,5'&&F.pre==='1,2,3,4,5',F);
 const E=await ev(a=>{const k=kidBy(a.id);const h=document.body.textContent;render();return /Lịch sử đổi ngày bán trú/.test(document.querySelector('#main')?document.querySelector('#main').textContent+(document.querySelector('.modal')?document.querySelector('.modal').textContent:''):h)||bthList(k).includes('Lịch sử')},K);
 ok('hiện lịch sử đổi ngày bán trú',E);
 const G=await ev(a=>{const k=kidBy(a.id);ACT.bthdel(a.id+'|'+a.from);const asked=S.modal&&S.modal.t==='ask';ACT.askyes();const r={asked,bth:!!k.bth,btd:k.btd.join(),on:btOn(k,a.from).join()};k.bth=[{from:'',days:[1,2,3,4,5]},{from:a.from,days:[1,3,5]}];S.modal={t:'hs',id:a.id,tab:'lh'};render();return r},K);
 ok('Bỏ thay đổi này: hỏi xác nhận, bỏ mốc, lịch trở lại như trước',G.asked&&!G.bth&&G.on==='1,2,3,4,5',G);
 /* đổi cả lịch cũ (bỏ trống ngày) */
 const H=await ev(a=>{const k=kidBy(a.id);k.bth=[{from:'',days:[1,2,3,4,5]},{from:a.from,days:[1,3,5]}];const f=document.getElementById('btf')||(()=>{S.modal={t:'hs',id:a.id,tab:'lh'};render();return document.getElementById('btf')})();
  f.elements.from.value='';[1,2,3,4,5,6].forEach(w=>{f.elements['bd'+w].checked=[1,2].includes(w)});FORM.btf(f);return{bth:!!k.bth,btd:k.btd.join(),on:btOn(k,a.from).join(),pre:btOn(k,addD(a.from,-20)).join()}},K);
 ok('bỏ trống ngày: đổi cả lịch cũ, xóa lịch sử',!H.bth&&H.btd==='1,2'&&H.on==='1,2'&&H.pre==='1,2',H);
 ok('không lỗi trang',errs.length===0,errs);
 await b.close();console.log(`\n${passes} PASS, ${fails} FAIL`);process.exit(fails?1:0)})();
