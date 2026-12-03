/* Sửa ngày giờ học bù đã xếp nhầm */
const {open,login}=require('./h.js');
let fails=0,passes=0;
const ok=(n,c,x)=>{if(c){passes++;console.log('PASS',n)}else{fails++;console.log('FAIL',n,x===undefined?'':JSON.stringify(x).slice(0,500))}};
(async()=>{const {b,page,errs}=await open();await login(page,'tt');
 const ev=(f,a)=>page.evaluate(f,a),W=ms=>page.waitForTimeout(ms||80);
 /* tạo yêu cầu bù đã xếp (xn) ở một ngày rảnh */
 const S1=await ev(()=>{const l=DB.lich.find(x=>x.type==='11'),r={id:'mkE'+uid(),hs:l.hs,from:{d:addD(TODAY,-2),sid:l.id,kind:'11',slot:l.slot},by:'tt',why:'t',s:'dk',props:[],pick:null,log:[]};
  DB.mk.push(r);const gv=mkGV(r),free=[];
  for(let i=3;i<60&&free.length<3;i++){const c=addD(TODAY,i);if(isW(c)&&!conflict({date:c,slot:'19:00',gv,hs:l.hs}))free.push(c)}
  const x={id:'lb'+uid(),type:'bu',date:free[0],slot:'19:00',gv,hs:l.hs,mk:r.id};DB.lich.push(x);r.props=[{id:'p0',d:x.date,slot:x.slot,gv,by:'tt'}];r.pick='p0';r.s='xn';
  DB.att[attKey(x.date,x.id,r.hs)]='cm';DB.atn[attKey(x.date,x.id,r.hs)]='ghi chú thử';
  return{id:r.id,lid:x.id,hs:r.hs,gv,free}});
 await ev(id=>{S.modal={t:'mkd',id};render()},S1.id);
 ok('hiện nút Sửa ngày giờ học bù khi đã xác nhận',!!(await page.$('[data-a="mkedit"]')));
 await page.click('[data-a="mkedit"]');await page.waitForSelector('#mkef');
 await page.fill('#me-d',S1.free[1]);await page.fill('#me-t','18:30');await page.click('#mkef button[type=submit]');await W();
 const R=await ev(a=>{const r=DB.mk.find(x=>x.id===a.id),l=DB.lich.find(x=>x.id===a.lid);return{l:l.date+'|'+l.slot,id:l.id,pick:r.props[0].d+'|'+r.props[0].slot,s:r.s,lg:r.log[r.log.length-1].tx,n:DB.lich.filter(x=>x.mk===a.id).length,
  oldAtt:DB.att[attKey(a.free[0],a.lid,a.hs)],newAtt:DB.att[attKey(a.free[1],a.lid,a.hs)],newAtn:DB.atn[attKey(a.free[1],a.lid,a.hs)]}},S1);
 ok('lịch bù đổi sang ngày giờ mới, giữ mã buổi, chỉ một buổi',R.l===S1.free[1]+'|18:30'&&R.id===S1.lid&&R.n===1&&R.s==='xn',R);
 ok('đề xuất và nhật ký được cập nhật',R.pick===S1.free[1]+'|18:30'&&/Sửa lịch học bù/.test(R.lg),R);
 ok('điểm danh và ghi chú chuyển theo ngày mới',R.oldAtt===undefined&&R.newAtt==='cm'&&R.newAtn==='ghi chú thử',R);
 await ev(id=>{S.modal={t:'mkd',id};render()},S1.id);await page.click('[data-a="mkedit"]');await page.waitForSelector('#mkef');
 await page.fill('#me-t','06:00');await page.click('#mkef button[type=submit]');await W();
 ok('giờ ngoài khung bị từ chối',/Giờ bắt đầu phải từ/.test(await page.textContent('#mkef .err')));
 const T=await ev(()=>{const l=DB.lich.find(x=>x.type==='11'&&x.day>=1&&x.day<=5&&x.gv===S.modal.gv);if(!l)return null;let d=addD(TODAY,1);for(let i=0;i<14&&dow(d)!==l.day;i++)d=addD(d,1);return{d,slot:l.slot}});
 if(T){await page.fill('#me-d',T.d);await page.fill('#me-t',T.slot);await page.click('#mkef button[type=submit]');await W();
  ok('trùng giờ giáo viên đã có ca: báo lỗi, không đổi',(await page.textContent('#mkef .err')).length>0&&(await ev(a=>DB.lich.find(x=>x.id===a.lid).date,S1))===S1.free[1])}
 await ev(()=>{S.modal=null});
 ok('không lỗi trình duyệt',errs.length===0,errs);
 await b.close();console.log(`\n${passes} PASS, ${fails} FAIL`);process.exit(fails?1:0)})();
