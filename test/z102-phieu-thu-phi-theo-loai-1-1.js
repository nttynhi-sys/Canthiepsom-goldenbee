/* Phiếu thu: ca 1-1 gom theo loại (mỗi loại một dòng, kèm các thứ, số buổi, đơn giá); ca chưa gắn loại có cảnh báo và dòng riêng */
const {open,login}=require('./h.js');
let fails=0,passes=0;
const ok=(n,c,x)=>{if(c){passes++;console.log('PASS',n)}else{fails++;console.log('FAIL',n,x===undefined?'':JSON.stringify(x).slice(0,600))}};
(async()=>{
 const {b,page,errs}=await open();
 const ev=(f,a)=>page.evaluate(f,a);
 await login(page,'tt');
 const r=await ev(()=>{
  const k=DB.kids.find(x=>x.st==='dang'&&!x.bt)||DB.kids.find(x=>x.st==='dang');k.bt=false;k.gr='';k.btd=[];delete k.bth;delete k.fs;delete k.fe;delete k.pxd;if(DB.kpr)delete DB.kpr[k.id];
  DB.lich=DB.lich.filter(l=>l.hs!==k.id);
  const gv=(DB.staff.find(s=>isTeacher(s))||{}).id;
  [[1,'gq','08:00'],[3,'gq','08:00'],[5,'gq','08:00'],[2,'ng','09:00'],[4,'ng','09:00']].forEach(([d,lt,sl],i)=>DB.lich.push({id:'lz'+i,type:'11',day:d,slot:sl,gv,hs:k.id,lt}));
  const m=sm(CM,1),xs=schedF(k,m),g=s11Groups(k,xs),inv=invoice(k,m);
  const n=(w)=>xs.filter(x=>x.kind==='11'&&dow(x.d)===w).length;
  return{id:k.id,m,g:g.map(o=>({name:o.name,days:o.days,n:o.n,unit:o.unit,amt:o.amt})),inv,exp:(n(1)+n(3)+n(5))*200000+(n(2)+n(4))*180000,n:xs.filter(x=>x.kind==='11').length}});
 ok('hai nhóm: vận động – giác quan và ngôn ngữ',r.g.length===2,r);
 const gq=r.g.find(o=>/vận động/i.test(o.name)),ng=r.g.find(o=>/ngôn ngữ/i.test(o.name));
 ok('vận động: Thứ 2, 4, 6 giá 200.000',gq&&gq.days==='Thứ 2, 4, 6'&&gq.unit===200000&&gq.amt===gq.n*200000,gq);
 ok('ngôn ngữ: Thứ 3, 5 giá 180.000',ng&&ng.days==='Thứ 3, 5'&&ng.unit===180000&&ng.amt===ng.n*180000,ng);
 ok('tổng học phí đúng bằng 200.000 × buổi vận động + 180.000 × buổi ngôn ngữ',r.inv===r.exp&&gq.n+ng.n===r.n,r);
 const html=await ev(([id,m])=>hdHtml(kidBy(id),m,{f:1}),[r.id,r.m]);
 ok('phiếu thu có dòng riêng cho từng loại, kèm thứ',/Học vận động – giác quan \(Thứ 2, 4, 6\)/.test(html)&&/Học cá nhân ngôn ngữ \(Thứ 3, 5\)/.test(html));
 ok('phiếu thu không còn dòng gộp "Can thiệp 1-1 tính riêng"',!/Can thiệp 1-1 tính riêng/.test(html));
 ok('phiếu thu có đơn giá 200.000 và 180.000',/200\.000/.test(html)&&/180\.000/.test(html));
 const w=await ev(([id,m])=>{DB.lich.find(l=>l.id==='lz0').lt=null;const k=kidBy(id),g=s11Groups(k,schedF(k,m));return{g:g.map(o=>o.name),no:s11NoLt(k),html:hdHtml(k,m,{f:1})}},[r.id,r.m]);
 ok('ca chưa gắn loại: có nhóm riêng "Chưa chọn loại" và được đếm để cảnh báo',w.g.some(x=>/Chưa chọn loại/.test(x))&&w.no===1&&/Chưa chọn loại/.test(w.html),w);
 await ev(([id])=>{S.hp={tab:'cn',m:CM};go('hp');render()},[r.id]);
 ok('không lỗi trang',errs.length===0,errs);
 await b.close();console.log(`\nKẾT QUẢ: ${passes} đạt, ${fails} lỗi`);process.exit(fails?1:0)})();
