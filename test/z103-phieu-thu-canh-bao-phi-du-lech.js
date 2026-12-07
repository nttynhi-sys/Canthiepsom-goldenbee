/* Phiếu thu: cảnh báo đỏ cho người lập phiếu khi phí dư đang trừ lệch số tính theo điểm danh; không lệch thì không hiện; không nằm trong phiếu xuất */
const {open,login}=require('./h.js');
let fails=0,passes=0;
const ok=(n,c,x)=>{if(c){passes++;console.log('PASS',n)}else{fails++;console.log('FAIL',n,x===undefined?'':JSON.stringify(x).slice(0,500))}};
(async()=>{
 const {b,page,errs}=await open();const ev=(f,a)=>page.evaluate(f,a);
 await login(page,'tt');
 const setup=()=>{const k=DB.kids.find(x=>x.st==='dang'&&!x.bt)||DB.kids[0];k.bt=false;delete k.fs;delete k.fe;DB.set={};
  DB.lich=DB.lich.filter(l=>l.hs!==k.id);const gv=(DB.staff.find(s=>isTeacher(s))||{}).id;
  [[1,'gq'],[3,'gq'],[5,'gq'],[2,'ng'],[4,'ng']].forEach(([d,lt],i)=>DB.lich.push({id:'lz'+i,type:'11',day:d,slot:'17:00',gv,hs:k.id,lt}));
  DB.lg=DB.lg.filter(e=>e.hs!==k.id);const pm=sm(CM,-1);
  schedF(k,pm).filter(x=>x.kind==='11').slice(0,3).forEach(x=>{DB.att[x.d+'|'+x.sid+'|'+k.id]='p'});return k};
 const a=await ev(`(()=>{const k=(${setup})();const live=Math.round(settle(k,sm(CM,-1)).refund);ACT.hdopen(k.id);render();return{id:k.id,live,w:!!document.getElementById('hd-warn')}})()`);
 ok('số tự tính, không lệch: không có cảnh báo',a.live>0&&!a.w,a);
 const c=await ev(`(()=>{const k=kidBy(${JSON.stringify(a.id)});const pm=sm(CM,-1);DB.lg.push({id:'hoanx',hs:k.id,date:CM+'-01',kind:'hoan',amt:126000,m:CM,note:'cũ'});S.modal=null;ACT.hdopen(k.id);render();const w=document.getElementById('hd-warn');return{t:w?w.textContent:'',html:hdHtml(k,CM,{f:true,l:false,q:'',pay:'cu'})}})()`);
 ok('khoản đã ghi lệch số tính: có cảnh báo đỏ kèm hai số',/126\.000/.test(c.t)&&new RegExp(a.live.toLocaleString('vi-VN').replace(/\./g,'\\.')).test(c.t),c.t);
 ok('cảnh báo không nằm trong nội dung phiếu thu xuất ra',!/Phí dư .* đang là/.test(c.html)&&!/⚠/.test(c.html));
 const d=await ev(`(()=>{const k=kidBy(${JSON.stringify(a.id)});DB.set[k.id+'|'+sm(CM,-1)]={ref:'x',amt:500000,at:TODAY,man:1};S.modal=null;ACT.hdopen(k.id);render();const w=document.getElementById('hd-warn');return w?w.textContent:''})()`);
 ok('số nhập tay lệch: có cảnh báo, ghi rõ nhập tay',/nhập tay/.test(d),d);
 const e=await ev(`(()=>{const k=kidBy(${JSON.stringify(a.id)});delete DB.set[k.id+'|'+sm(CM,-1)];DB.lg=DB.lg.filter(x=>x.id!=='hoanx');S.modal=null;ACT.hdopen(k.id);render();return!!document.getElementById('hd-warn')})()`);
 ok('về tự động: cảnh báo biến mất',e===false);
 await ev(()=>ACT.demo('ph'));
 const f=await ev(`(()=>{try{return typeof hdWarn==='function'?hdWarn(DB.kids[0],CM):'nofn'}catch(x){return 'err '+x}})()`);
 ok('phụ huynh không bao giờ thấy cảnh báo',f==='',f);
 ok('không lỗi trang',errs.length===0,errs);
 await b.close();console.log(`\nKẾT QUẢ: ${passes} đạt, ${fails} lỗi`);process.exit(fails?1:0)})();
