/* Bé ngưng học: lịch 1-1 của bé hết hiệu lực từ ngày ngưng, giáo viên của bé trống khung giờ đó để xếp bé khác */
const {open,login}=require('./h.js');
let fails=0,passes=0;
const ok=(n,c,x)=>{if(c){passes++;console.log('PASS',n)}else{fails++;console.log('FAIL',n,x===undefined?'':JSON.stringify(x).slice(0,600))}};
(async()=>{
 const {b,page,errs}=await open();await login(page,'tt');
 const R=await page.evaluate(()=>{
  const l=DB.lich.find(x=>x.type==='11'&&x.day>=1&&x.day<=5&&!x.from&&!x.to&&kidBy(x.hs)&&kidBy(x.hs).st==='dang');
  const k=kidBy(l.hs),other=DB.kids.find(x=>x.id!==k.id&&x.st==='dang');
  /* một ngày tương lai cùng thứ với ca */
  let fut=addD(TODAY,7);while(dow(fut)!==l.day||isClosed(fut))fut=addD(fut,1);
  let past=addD(TODAY,-7);while(dow(past)!==l.day)past=addD(past,-1);
  const probe={date:fut,slot:l.slot,gv:l.gv,hs:other.id,id:'__probe'};
  const before=conflict(probe),onB=dsLessonsOn(fut).some(x=>x.id===l.id),pastB=dsLessonsOn(past).some(x=>x.id===l.id);
  S.modal={t:'hsstop',id:k.id,err:''};
  const f=document.createElement('form');f.innerHTML='<input name="d" value="'+addD(TODAY,-1)+'">';
  FORM.hsstopf(f);
  const after=conflict(probe),onA=dsLessonsOn(fut).some(x=>x.id===l.id),pastA=dsLessonsOn(past).some(x=>x.id===l.id);
  const lhF=lhEnt({mode:'gv',gv:l.gv},fut,l.slot).some(e=>e.l&&e.l.id===l.id),lhP=lhEnt({mode:'gv',gv:l.gv},past,l.slot).some(e=>e.l&&e.l.id===l.id);
  const sf=kStopFrom(k);
  /* học lại */
  k.st='dang';delete k.stopAt;delete k.fe;
  const back=conflict(probe),onR=dsLessonsOn(fut).some(x=>x.id===l.id);
  /* dữ liệu cũ: ngưng nhưng chưa có ngày ngưng */
  k.st='nghi';delete k.stopAt;delete k.fe;
  const legacy=conflict(probe),legacyPast=dsLessonsOn(past).some(x=>x.id===l.id);
  k.st='dang';
  return{before,onB,pastB,after,onA,pastA,lhF,lhP,sf,stopAt:addD(TODAY,0),back,onR,legacy,legacyPast}});
 ok('trước khi ngưng: giáo viên bận ở khung giờ của bé',/Giáo viên đã có buổi khác/.test(R.before)&&R.onB,R);
 ok('ngưng học: giáo viên được trống khung giờ đó để xếp bé khác',R.after===''&&!R.onA,R);
 ok('ngày trước ngày ngưng giữ nguyên lịch (lịch sử)',R.pastB&&R.pastA&&R.lhP&&!R.lhF,R);
 ok('ngày ngưng liên kết với ngày học cuối (ngày sau ngày học cuối)',R.sf===R.stopAt,R);
 ok('cho học lại: lịch trở lại, giáo viên lại bận',/Giáo viên đã có buổi khác/.test(R.back)&&R.onR,R);
 ok('bé ngưng từ trước (chưa có ngày ngưng): giáo viên cũng được trống ở nơi kiểm tra trùng giờ',R.legacy==='',R);
 ok('không lỗi trang',errs.length===0,errs);
 await b.close();console.log('KẾT QUẢ:',passes,'đạt,',fails,'lỗi');process.exit(fails?1:0)})();
