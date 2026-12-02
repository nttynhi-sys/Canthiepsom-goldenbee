/* Cloud: học bù không thực hiện được, hoàn muộn: kết quả xử lý lưu ở records (mk), khoản hoàn ghi riêng ở money_records (lg, late); máy khác nhận được */
const {chromium}=require('playwright');const path=require('path');
const {makeServer}=require('./cloud-mock.js');
const URL='file://'+path.resolve(__dirname,'../src/build/page-test.html')+'?cloud';
let pass=0,fail=0;const ok=(n,c,x)=>{if(c){pass++;console.log('PASS',n)}else{fail++;console.log('FAIL',n,x===undefined?'':JSON.stringify(x).slice(0,600))}};
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
let users={'tt@gb.vn':{pw:'pw1',uid:'u-tt',role:'tt',name:'Trưởng TT',email:'tt@gb.vn'}};
async function newPage(b,srv,errs){const ctx=await b.newContext({viewport:{width:1366,height:900}});
 const page=await ctx.newPage();
 page.on('pageerror',e=>errs.push('PAGEERROR '+e.message));
 page.on('console',m=>{if(m.type()==='error'&&!/Failed to load resource|ERR_|net::/.test(m.text()))errs.push('CONSOLE '+m.text())});
 await page.route(/fonts\.(googleapis|gstatic)\.com|cdnjs\.cloudflare\.com/,r=>r.abort());
 await ctx.addInitScript(()=>{window.GB_API='https://gb.test'});await page.route('https://gb.test/api/accounts',r=>r.fulfill({status:200,contentType:'application/json',body:JSON.stringify({accounts:[]})}));await srv.attach(page);await page.goto(URL);
 return{ctx,page}}
async function login(page,e,p){await page.waitForSelector('#login');await page.fill('#lg-e',e);await page.fill('#lg-p',p);await page.click('#login button[type=submit]')}
(async()=>{const b=await chromium.launch();const errs=[];
 const srv=makeServer(Object.assign({},users));
 let {ctx,page}=await newPage(b,srv,errs);
 await login(page,'tt@gb.vn','pw1');await page.waitForSelector('[data-a="csetup"]');await page.click('[data-a="csetup"][data-v="demo"]');await page.waitForSelector('.nav');
 for(let i=0;i<30&&(srv.recs.size<3000);i++)await sleep(500);await sleep(1500);
 const P=await page.evaluate(()=>{const pm=sm(CM,-1),nm=sm(CM,1);
  const k=DB.kids.find(k=>k.st==='dang'&&!k.bt&&DB.lich.filter(l=>l.hs===k.id&&l.type==='11'&&l.day>=1&&l.day<=5).length>=1);const l=DB.lich.find(x=>x.hs===k.id&&x.type==='11'&&x.day>=1&&x.day<=5);
  DB.mk=DB.mk.filter(r=>r.hs!==k.id);DB.lg=DB.lg.filter(e=>e.hs!==k.id);
  const d=mDates(pm).filter(x=>dow(x)===l.day&&!isClosed(x))[0];DB.att[attKey(d,l.id,k.id)]='tt';
  const bd=addD(TODAY,-1),lb={id:'lbc1',type:'bu',date:bd,slot:'18:00',gv:l.gv,hs:k.id,mk:'mkc1'};DB.lich.push(lb);DB.att[attKey(bd,lb.id,k.id)]='kp';
  DB.mk.push({id:'mkc1',hs:k.id,from:{d,sid:l.id,kind:'11',slot:l.slot},by:'tt',why:'GV nghỉ',s:'xn',props:[{id:'p0',d:bd,slot:'18:00',gv:l.gv}],pick:'p0',log:[]});
  S.hp={tab:'tq',m:CM,st:'',q:''};go('hp');render();return{id:k.id,nm,fee:feeSlot(k,l.id),pct:DB.cfg.rule.ttRefund}});
 await page.waitForSelector('[data-a="mkresopen"]');
 await page.evaluate(()=>{const b=[...document.querySelectorAll('[data-a="mkresopen"]')].find(x=>x.dataset.v==='mkc1');b.click()});
 await page.waitForSelector('[data-a="mkreshoan"]');await page.click('[data-a="mkreshoan"]');await page.waitForSelector('[data-a="askyes"]');await page.click('[data-a="askyes"]');
 const amt=Math.round(P.fee*P.pct/100);
 let rl,rm;for(let i=0;i<40;i++){await sleep(400);rl=[...srv.mon.entries()].find(([k,v])=>k.startsWith('lg|')&&v.data&&v.data.mk==='mkc1'&&!v.del);rm=srv.recs.get('mk|mkc1');if(rl&&rm&&rm.data&&rm.data.res)break}
 ok('máy chủ nhận khoản hoàn muộn ở money_records (lg): kind hoan, late, đúng số tiền, tháng kế tiếp',!!rl&&rl[1].data.kind==='hoan'&&rl[1].data.late===1&&rl[1].data.amt===amt&&rl[1].data.m===P.nm,rl&&rl[1].data);
 ok('máy chủ nhận kết quả xử lý ở records (mk): đóng, có res, tham chiếu khoản hoàn',!!rm&&rm.data.s==='huy'&&rm.data.res&&rm.data.res.t==='hoan'&&rm.data.res.amt===amt&&rm.data.res.lg===rl[1].data.id,rm&&rm.data);
 ok('khoản hoàn muộn là dữ liệu tiền: không nằm ở records',![...srv.recs.keys()].some(k=>k.startsWith('lg|')));
 await ctx.close();
 ({ctx,page}=await newPage(b,srv,errs));await login(page,'tt@gb.vn','pw1');await page.waitForSelector('.nav');await sleep(2500);
 const Q=await page.evaluate(p=>{const k=kidBy(p.id),f=monthFee(k,p.nm),r=DB.mk.find(x=>x.id==='mkc1');return{late:f.late,res:r&&r.res&&r.res.amt,status:r&&r.s,fee:mkStatusText(r),due:mkDue().some(x=>x.id==='mkc1')}},P);
 ok('đăng nhập máy khác: thấy khoản hoàn muộn trong học phí kỳ sau, trạng thái không bù được, không còn trong hàng đợi',Q.late===amt&&Q.res===amt&&Q.status==='huy'&&!Q.due&&/Không bù được: đã hoàn/.test(Q.fee),Q);
 /* hoàn tác: máy chủ gỡ khoản hoàn */
 await page.evaluate(()=>{ACT.mkresundo('mkc1');render()});await page.waitForSelector('[data-a="askyes"]');await page.click('[data-a="askyes"]');
 let gone=false;for(let i=0;i<40;i++){await sleep(400);gone=![...srv.mon.entries()].some(([k,v])=>k.startsWith('lg|')&&v.data&&v.data.mk==='mkc1'&&!v.del);const m2=srv.recs.get('mk|mkc1');if(gone&&m2&&m2.data&&!m2.data.res)break}
 const m3=srv.recs.get('mk|mkc1');
 ok('hoàn tác: máy chủ gỡ khoản hoàn và bỏ kết quả xử lý',gone&&m3&&!m3.data.res&&m3.data.s==='dk',m3&&m3.data);
 await ctx.close();
 console.log('\nLỗi trang:',errs.length?errs.join('\n'):'không');
 console.log(`\nKẾT QUẢ: ${pass} đạt, ${fail} lỗi`);await b.close();process.exit(fail||errs.length?1:0)})();
