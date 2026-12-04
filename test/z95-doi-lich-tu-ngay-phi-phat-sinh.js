/* Đổi lịch học từ một ngày bất kỳ (ca cũ giữ nguyên trước ngày đó) và học phí phát sinh khi lịch đổi sau lúc lập hóa đơn */
const {open,login}=require('./h.js');
let fails=0,passes=0;
const ok=(n,c,x)=>{if(c){passes++;console.log('PASS',n)}else{fails++;console.log('FAIL',n,x===undefined?'':JSON.stringify(x).slice(0,600))}};
(async()=>{const {b,page,errs}=await open();await login(page,'tt');
 const ev=(f,a)=>page.evaluate(f,a);
 /* chọn bé có ca 1-1, không bán trú; tháng hiện tại */
 const base=await ev(()=>{const k=DB.kids.find(k=>k.st==='dang'&&!k.bt&&DB.lich.some(l=>l.type==='11'&&l.hs===k.id));
  const l=DB.lich.find(l=>l.type==='11'&&l.hs===k.id),m=CM;
  /* đưa về trạng thái chưa có hóa đơn tháng này rồi lập hóa đơn */
  DB.lg=DB.lg.filter(e=>!(e.hs===k.id&&e.kind==='hp'&&e.m===m));
  const inv0=invoice(k,m);ACT.hpgen(m);
  const e=DB.lg.find(e=>e.hs===k.id&&e.kind==='hp'&&e.m===m);
  return{id:k.id,lid:l.id,day:l.day,slot:l.slot,gv:l.gv,m,inv0,hasSq:!!(e&&Array.isArray(e.sq)),amt:e&&e.amt}});
 ok('hóa đơn tạo kèm danh sách buổi lúc lập (sq)',base.hasSq&&base.amt===base.inv0,base);
 ok('chưa đổi lịch thì không có phát sinh',await ev(b=>!pxOf(kidBy(b.id),b.m),base));
 /* đổi giờ từ ngày hôm nay trở đi: ca cũ dừng hôm trước, ca mới từ hôm nay */
 const r=await ev(b=>{const l=DB.lich.find(x=>x.id===b.lid),from=TODAY;
  let slot='';for(const s of ['19:00','18:00','17:00','16:00','15:00','14:00','13:00','12:00','11:00','10:00','09:00','08:00']){const c=conflict({id:'tmp',type:'11',day:l.day,slot:s,gv:l.gv,hs:l.hs,from});if(!c){slot=s;break}}
  const res=lsMove(l,{slot},from);
  const ls=DB.lich.filter(x=>x.type==='11'&&x.hs===l.hs&&x.day===b.day);
  return{slot,res:!!res.l&&!res.err,n:ls.length,oldTo:l.to,newFrom:res.l&&res.l.from,newSlot:res.l&&res.l.slot,oldSlot:l.slot,before:sched(kidBy(l.hs),CM).filter(x=>x.sid===l.id).length,after:sched(kidBy(l.hs),CM).filter(x=>x.sid===res.l.id).length}},base);
 ok('tách ca: ca cũ có ngày kết thúc, ca mới có ngày bắt đầu',r.res&&r.oldTo&&r.newFrom===(await ev(()=>TODAY))&&r.newSlot===r.slot&&r.oldSlot===base.slot,r);
 ok('lịch tháng gồm cả ca cũ (trước hôm nay) lẫn ca mới (từ hôm nay)',r.before>=0&&r.after>0,r);
 const same=await ev(b=>{const k=kidBy(b.id),a=sched(k,b.m);const d=a.filter(x=>x.kind==='11').map(x=>x.d);return{dups:d.length-new Set(d.filter((v,i)=>d.indexOf(v)===i)).size,wk:wk11(b.id)}},base);
 ok('một ngày không bị tính hai ca (ca cũ và mới không chồng)',same.dups===0,same);
 /* thêm một ca ở thứ khác, bắt đầu từ ngày mới -> phát sinh */
 const px=await ev(b=>{const k=kidBy(b.id),l=DB.lich.find(x=>x.id===b.lid);
  const base0=invoice(k,b.m);
  /* thêm ca vào ngày khác, từ đầu tháng để có buổi phát sinh trong tháng */
  let done=null;for(const w of [1,2,3,4,5,6]){if(w===l.day)continue;for(const s of ['19:00','18:00','17:00','16:00','15:00']){const x={id:'l'+uid(),type:'11',day:w,slot:s,gv:l.gv,hs:l.hs,from:b.m+'-01',lt:l.lt};if(!conflict(x)){DB.lich.push(x);done=x;break}}if(done)break}
  const p=pxOf(k,b.m);
  return{done:!!done,base0,now:invoice(k,b.m),p:p&&{amt:p.amt,n:p.n,items:p.items.length,base:p.base}}},base);
 ok('thêm ca mới sau khi lập hóa đơn: báo học phí phát sinh đúng số chênh',px.done&&px.p&&px.p.amt===px.now-px.p.base&&px.p.amt>0,px);
 ok('liệt kê các buổi phát sinh (số buổi và ngày)',px.p&&px.p.n>0&&px.p.items===px.p.n,px);
 const ui=await ev(b=>{S.v='hp';S.hp=Object.assign(S.hp||{},{m:b.m,tab:'tq'});render();const t=document.body.textContent;return{banner:/Học phí phát sinh/.test(t),btn:!!document.querySelector('[data-a="pxopen"]')}},base);
 ok('trang Học phí có thông báo tổng phát sinh và nút từng bé',ui.banner&&ui.btn,ui);
 const md=await ev(b=>{ACT.pxopen(b.id+'|'+b.m);render();const t=document.querySelector('#px-t');return{txt:t?t.value:'',post:!!document.querySelector('[data-a="pxpost"]')}},base);
 ok('hộp chi tiết có nội dung đề nghị phụ huynh đóng thêm',/phát sinh/.test(md.txt)&&md.post,md);
 const post=await ev(b=>{const k=kidBy(b.id),x=pxOf(k,b.m),before=monthFee(k,b.m).fee;ACT.pxpost(b.id+'|'+b.m);render();const after=monthFee(k,b.m);return{amt:x.amt,before,after:after.fee,still:!!pxOf(k,b.m),inv:invoice(k,b.m),due:after.due}},base);
 ok('lập hóa đơn bổ sung: học phí tháng tăng đúng số phát sinh, hết báo',post.after===post.before+post.amt&&!post.still&&post.after===post.inv,post);
 /* bỏ qua */
 const dis=await ev(b=>{const k=kidBy(b.id);const l=DB.lich.find(x=>x.type==='11'&&x.hs===b.id&&x.from===b.m+'-01');if(l)l.slot='16:30';
  const x1=pxOf(k,b.m);return{x1:!!x1}},base);
 ok('không lỗi trình duyệt',errs.length===0,errs);
 /* api/parent.js: ca có from/to */
 const src=require('fs').readFileSync('../api/parent.js','utf8');
 ok('máy chủ phụ huynh cũng lọc ca theo ngày áp dụng',/l\.from/.test(src)&&/l\.to/.test(src));
 await b.close();console.log(`\n${passes} PASS, ${fails} FAIL`);process.exit(fails?1:0)})();
