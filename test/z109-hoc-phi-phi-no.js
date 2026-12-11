/* Học phí: Phí nợ (số tiền + nội dung) cộng vào phải đóng của tháng, hiện trên phiếu thu */
const {open,login}=require('./h.js');
let fails=0,passes=0;
const ok=(n,c,x)=>{if(c){passes++;console.log('PASS',n)}else{fails++;console.log('FAIL',n,x===undefined?'':JSON.stringify(x).slice(0,500))}};
(async()=>{
 const {b,page,errs}=await open();const ev=(f,a)=>page.evaluate(f,a);
 await login(page,'tt');
 const a=await ev(`(()=>{const k=DB.kids.find(x=>x.st==='dang');DB.lg=DB.lg.filter(e=>e.hs!==k.id);const m=CM,b=monthFee(k,m);return{id:k.id,due:b.due,no:b.no}})()`);
 ok('chưa có phí nợ: 0',a.no===0,a);
 const c=await ev(`(()=>{const k=kidBy(${JSON.stringify(a.id)});S.v='hp';S.hp=Object.assign({},S.hp,{t:'debt',m:CM});ACT.noopen(k.id+'|'+CM);render();const has=!!document.getElementById('nof');
  document.getElementById('no-a').value='1.250.000';document.getElementById('no-n').value='Nợ học phí tháng 10';
  document.getElementById('nof').dispatchEvent(new Event('submit',{cancelable:true,bubbles:true}));
  const f=monthFee(k,CM);return{has,no:f.no,due:f.due,n:f.nitems.map(e=>e.note),kind:DB.lg.filter(e=>e.kind==='no').length}})()`);
 ok('hộp nhập mở và lưu phí nợ',c.has&&c.no===1250000&&c.kind===1,c);
 ok('phải đóng cộng thêm phí nợ',c.due>=1250000,c);
 const d=await ev(`(()=>{const k=kidBy(${JSON.stringify(a.id)});const h=hdHtml(k,CM,{f:1,l:0,q:0});return{has:/Phí nợ/.test(h)&&/Nợ học phí tháng 10/.test(h)&&/1\\.250\\.000/.test(h)}})()`);
 ok('phiếu thu có dòng Phí nợ, nội dung và số tiền',d.has,d);
 const e=await ev(`(()=>{const k=kidBy(${JSON.stringify(a.id)});const id=DB.lg.find(x=>x.kind==='no').id;ACT.nodel(id);return monthFee(k,CM).no})()`);
 ok('xóa phí nợ về 0',e===0,e);
 const g=await ev(`(()=>{const k=kidBy(${JSON.stringify(a.id)});DB.lg.push({id:'en1',hs:k.id,date:TODAY,kind:'no',amt:500000,m:CM,note:'x'});return feeBreak(k,CM).no})()`);
 ok('feeBreak (phụ huynh) cũng cộng phí nợ',g===500000,g);
 ok('không lỗi trang',errs.length===0,errs);
 await b.close();console.log(`\nKẾT QUẢ: ${passes} đạt, ${fails} lỗi`);process.exit(fails?1:0)})();
