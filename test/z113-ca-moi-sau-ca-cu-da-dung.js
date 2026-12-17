/* Bé có ca 1-1 cũ đã dừng (to): thêm ca mới cùng thứ, cùng giờ, cùng giáo viên phải lưu được (bắt đầu sau ngày dừng), không báo trùng với ca đã dừng */
const {open,login}=require('./h.js');
let fails=0,passes=0;
const ok=(n,c,x)=>{if(c){passes++;console.log('PASS',n)}else{fails++;console.log('FAIL',n,x===undefined?'':JSON.stringify(x).slice(0,600))}};
(async()=>{
 const {b,page,errs}=await open();await login(page,'tt');
 const R=await page.evaluate(()=>{
  const l=DB.lich.find(x=>x.type==='11'&&x.day>=1&&x.day<=5&&!x.from&&!x.to&&kidBy(x.hs)&&kidBy(x.hs).st==='dang');
  const k=kidBy(l.hs),end=addD(TODAY,-9);
  l.to=end;   /* ca cũ đã dừng */
  const noConf=conflict({id:'__x',type:'11',day:l.day,slot:l.slot,gv:l.gv,hs:k.id});
  const res=add11(k,[{w:l.day,slot:l.slot,gv:l.gv,lt:l.lt||null}],'');
  const nw=DB.lich.find(x=>x.hs===k.id&&x.id!==l.id&&x.day===l.day&&x.slot===l.slot&&x.gv===l.gv&&x.from);
  /* ca đang còn hiệu lực vẫn báo trùng thật */
  const l2=DB.lich.find(x=>x.type==='11'&&x.day>=1&&x.day<=5&&!x.from&&!x.to&&x.id!==l.id&&kidBy(x.hs)&&kidBy(x.hs).st==='dang'&&x.hs!==k.id);
  const real=add11(k,[{w:l2.day,slot:l2.slot,gv:l2.gv,lt:null}],'');
  return{noConf,res,from:nw&&nw.from,end,okFrom:nw&&nw.from===addD(end,1),real,realFrom:DB.lich.some(x=>x.hs===k.id&&x.day===l2.day&&x.slot===l2.slot&&x.gv===l2.gv&&x.id!==l2.id)}});
 ok('ca mới cùng giờ với ca cũ đã dừng vẫn bị báo trùng khi không có ngày bắt đầu (hành vi gốc)',/Giáo viên đã có buổi khác|Trẻ đã có buổi khác/.test(R.noConf),R);
 ok('thêm ca mới: lưu được, bắt đầu ngay sau ngày dừng của ca cũ',R.res.ok===1&&!R.res.bad.length&&R.okFrom,R);
 ok('ca trùng thật với ca đang còn hiệu lực vẫn bị từ chối',R.real.ok===0&&R.real.bad.length===1&&!R.realFrom,R);
 console.log(passes+' PASS, '+fails+' FAIL');await b.close();process.exit(fails?1:0)})();
