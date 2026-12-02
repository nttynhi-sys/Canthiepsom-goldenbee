/* Cloud: ghi chú điểm danh lưu ở bảng records (collection atn, id = ngày|buổi|bé, dữ liệu là chữ); máy khác nhận được; xóa ghi chú thì máy chủ xóa bản ghi */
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
 const P=await page.evaluate(()=>{let d=null,s=null;for(let i=1;i<40&&!s;i++){d=addD(TODAY,-i);if(!isSch(d)||isClosed(d))continue;s=dayList(d).find(x=>x.kind==='11'&&x.kids.length)}
  if(!s)return null;const k=s.kids[0];S.dd={tab:'roll',date:d,m:d.slice(0,7),q:'',pr:'',fl:'',gv:'',kid:'',un:false};go('dd');render();return{d,sid:s.sid,hs:k.id,key:attKey(d,s.sid,k.id)}});
 ok('có buổi 1-1 đã qua để ghi chú',!!P,P);
 const sel='input.an[data-v="'+P.key+'"]';await page.waitForSelector(sel);
 await page.evaluate(p=>{DB.att[p.key]='cm';render()},P);await sleep(300);
 await page.fill(sel,'Nghỉ nhưng học bù');await page.press(sel,'Tab');
 let r1;for(let i=0;i<40;i++){await sleep(400);r1=srv.recs.get('atn|'+P.key);if(r1&&!r1.del&&r1.data)break}
 ok('máy chủ nhận ghi chú ở bảng records (collection atn), id = ngày|buổi|bé, dữ liệu là chữ',!!r1&&r1.data==='Nghỉ nhưng học bù',r1);
 ok('ghi chú không phải dữ liệu tiền: không nằm ở money_records',![...srv.mon.keys()].some(k=>k.startsWith('atn|')));
 await ctx.close();
 ({ctx,page}=await newPage(b,srv,errs));await login(page,'tt@gb.vn','pw1');await page.waitForSelector('.nav');await sleep(2500);
 const Q=await page.evaluate(p=>({an:(DB.atn||{})[p.key],att:DB.att[p.key]}),P);
 ok('đăng nhập máy khác: thấy ghi chú và điểm danh có mặt',Q.an==='Nghỉ nhưng học bù'&&Q.att==='cm',Q);
 await page.evaluate(p=>{S.dd={tab:'roll',date:p.d,m:p.d.slice(0,7),q:'',pr:'',fl:'',gv:'',kid:'',un:false};go('dd');render()},P);
 await page.waitForSelector('input.an[data-v="'+P.key+'"]');await page.fill('input.an[data-v="'+P.key+'"]','');await page.press('input.an[data-v="'+P.key+'"]','Tab');
 let gone=false;for(let i=0;i<40;i++){await sleep(400);const r=srv.recs.get('atn|'+P.key);gone=!r||r.del;if(gone)break}
 ok('xóa ghi chú: máy chủ xóa bản ghi',gone);
 await ctx.close();
 console.log('\nLỗi trang:',errs.length?errs.join('\n'):'không');
 console.log(`\nKẾT QUẢ: ${pass} đạt, ${fail} lỗi`);await b.close();process.exit(fail||errs.length?1:0)})();
