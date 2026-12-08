/* Phiếu thu: hóa đơn đã lập theo giá cũ rồi đổi giá riêng -> dòng chênh không gọi là "thỏa thuận", người lập thấy cảnh báo đỏ; dòng nhập tay vẫn là thỏa thuận */
const {open,login}=require('./h.js');
let fails=0,passes=0;
const ok=(n,c,x)=>{if(c){passes++;console.log('PASS',n)}else{fails++;console.log('FAIL',n,x===undefined?'':JSON.stringify(x).slice(0,500))}};
(async()=>{
 const {b,page,errs}=await open();const ev=(f,a)=>page.evaluate(f,a);
 await login(page,'tt');
 const a=await ev(`(()=>{const k=DB.kids.find(x=>x.st==='dang'&&!x.bt)||DB.kids[0];k.bt=false;delete k.fs;delete k.fe;DB.set={};DB.kpr={};
  DB.lich=DB.lich.filter(l=>l.hs!==k.id);const gv=(DB.staff.find(s=>isTeacher(s))||{}).id;
  [1,3,5].forEach((d,i)=>DB.lich.push({id:'lq'+i,type:'11',day:d,slot:'17:00',gv,hs:k.id,lt:'ng'}));
  DB.lg=DB.lg.filter(e=>e.hs!==k.id);const m=sm(CM,1),base=invoice(k,m);
  DB.lg.push({id:'hpx',hs:k.id,date:m+'-01',kind:'hp',amt:base,m,note:'x'});
  DB.kpr[k.id]={ng:Math.round(feeSlot(k,'lq0')/2)};
  const h=hdHtml(k,m,{f:true,l:false,q:'',pay:'cu'});S.modal=null;ACT.hdopen(k.id);S.modal.m=m;render();
  return{id:k.id,m,base,cur:invoice(k,m),adj:/Chênh lệch theo hóa đơn đã lập/.test(h),old:/thỏa thuận/.test(h),w:!!document.getElementById('hd-warn2'),wt:(document.getElementById('hd-warn2')||{}).textContent}})()`);
 ok('giá đã đổi: invoice khác hóa đơn đã lập',a.base!==a.cur,a);
 ok('dòng chênh gọi đúng tên, không là thỏa thuận',a.adj&&!a.old,a);
 ok('người lập thấy cảnh báo đỏ kèm hai số',a.w&&/đã lập/.test(a.wt),a);
 const c=await ev(`(()=>{const k=kidBy(${JSON.stringify(a.id)});const m=${JSON.stringify(a.m)};DB.lg.forEach(e=>{if(e.id==='hpx')e.man=1});const h=hdHtml(k,m,{f:true,l:false,q:'',pay:'cu'});S.modal=null;ACT.hdopen(k.id);S.modal.m=m;render();return{t:/Điều chỉnh theo thỏa thuận/.test(h),w:!!document.getElementById('hd-warn2')}})()`);
 ok('dòng nhập tay: vẫn là thỏa thuận, không cảnh báo',c.t&&!c.w,c);
 const d=await ev(`(()=>{const k=kidBy(${JSON.stringify(a.id)});const m=${JSON.stringify(a.m)};DB.lg.forEach(e=>{if(e.id==='hpx'){delete e.man;e.amt=invoice(k,m)}});S.modal=null;ACT.hdopen(k.id);S.modal.m=m;render();return{w:!!document.getElementById('hd-warn2'),h:/Chênh lệch|thỏa thuận/.test(hdHtml(k,m,{f:true,l:false,q:'',pay:'cu'}))}})()`);
 ok('hóa đơn khớp: không cảnh báo, không dòng chênh',!d.w&&!d.h,d);
 ok('không lỗi trang',errs.length===0,errs);
 await b.close();console.log(`\nKẾT QUẢ: ${passes} đạt, ${fails} lỗi`);process.exit(fails?1:0)})();
