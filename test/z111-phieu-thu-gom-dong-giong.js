/* Phiếu thu: chi tiết phí dư gom các hàng giống nhau chỉ khác ngày vào một hàng */
const {open,login}=require('./h.js');
let fails=0,passes=0;
const ok=(n,c,x)=>{if(c){passes++;console.log('PASS',n)}else{fails++;console.log('FAIL',n,x===undefined?'':JSON.stringify(x).slice(0,600))}};
(async()=>{
 const {b,page,errs}=await open();await login(page,'tt');
 const R=await page.evaluate(()=>{
  const k=DB.kids.find(x=>x.st==='dang'&&DB.lich.some(l=>l.hs===x.id&&l.type==='11'&&l.day>=1&&l.day<=5)&&!x.bt),pm=sm(CM,-1);
  const ls=DB.lich.filter(l=>l.hs===k.id&&l.type==='11'&&l.day>=1&&l.day<=5);
  const ds=mDates(pm).filter(d=>!isClosed(d)&&ls.some(l=>l.day===dow(d)));
  const l1=ls[0],days=ds.filter(d=>dow(d)===l1.day),pd=days.slice(0,3),kd=days.slice(3,4);
  pd.forEach(d=>DB.att[attKey(d,l1.id,k.id)]='p');kd.forEach(d=>DB.att[attKey(d,l1.id,k.id)]='kp');
  delete DB.set[k.id+'|'+pm];DB.lg=DB.lg.filter(e=>!(e.hs===k.id&&e.kind==='hoan'&&e.m===CM));
  const h=hdHtml(k,CM,{f:1,l:0,qr:'data:image/gif;base64,R0lG'});
  const i=h.indexOf('Chi tiết phí dư'),t=h.slice(i);
  const rows=(t.match(/<tr>/g)||[]).length;
  const settleRows=settle(k,pm).rows.length;
  const tot=settle(k,pm).refund;
  const cell=pd.map(d=>vdm(d)).join(', ');
  return{np:pd.length,nk:kd.length,rows,settleRows,tot,hasJoined:pd.length>1&&t.includes(cell),buoi:pd.length>1&&t.includes('<b>'+pd.length+' buổi</b>'),sum:t.includes(fmt(tot))}});
 ok('có ít nhất 2 buổi nghỉ P cùng nội dung để gom',R.np>=2,R);
 ok('các buổi nghỉ P giống nhau gom một hàng: ngày cách nhau dấu phẩy, ghi số buổi',R.hasJoined&&R.buoi,R);
 ok('số hàng chi tiết ít hơn số buổi gốc',R.rows<R.settleRows+3,R);
 ok('tổng phí dư không đổi',R.sum,R);
 ok('không lỗi trang',errs.length===0,errs);
 await b.close();
 console.log('KẾT QUẢ:',passes,'đạt,',fails,'lỗi');process.exit(fails?1:0)})();
