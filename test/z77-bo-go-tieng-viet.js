/* Bộ gõ tiếng Việt (IME): ô tìm kiếm không bị vẽ lại khi đang soạn chữ; kết quả lọc đúng khi soạn xong; con trỏ giữ nguyên */
const {open,login}=require('./h.js');
let fails=0,passes=0;
const ok=(n,c,x)=>{if(c){passes++;console.log('PASS',n)}else{fails++;console.log('FAIL',n,x===undefined?'':JSON.stringify(x).slice(0,600))}};
(async()=>{
 const {b,page,errs}=await open();await login(page,'tt');
 const ev=(f,a)=>page.evaluate(f,a),W=ms=>page.waitForTimeout(ms||150);
 await ev(()=>{S.hp={tab:'tq',m:CM,st:'',q:''};go('hp');render()});await page.waitForSelector('#hpq');
 const cdp=await page.context().newCDPSession(page);
 await page.focus('#hpq');
 await ev(()=>{window.__n=document.querySelector('#hpq')});
 /* soạn chữ "ngữ" bằng bộ gõ: 'ng' -> 'ngu' -> 'ngữ' (đang soạn, chưa chốt) */
 await cdp.send('Input.imeSetComposition',{text:'ng',selectionStart:2,selectionEnd:2});await W(200);
 await cdp.send('Input.imeSetComposition',{text:'ngu',selectionStart:3,selectionEnd:3});await W(200);
 await cdp.send('Input.imeSetComposition',{text:'ngữ',selectionStart:3,selectionEnd:3});await W(200);
 const mid=await ev(()=>{const el=document.querySelector('#hpq');return{same:el===window.__n,focus:document.activeElement===el,val:el.value}});
 ok('đang soạn chữ: ô tìm kiếm không bị thay mới và vẫn giữ tiêu điểm',mid.same&&mid.focus,mid);
 ok('đang soạn chữ: ô hiện đúng chữ đang soạn',mid.val==='ngữ',mid);
 /* chốt chữ */
 await cdp.send('Input.insertText',{text:'ngữ'});await W(400);
 const end=await ev(()=>({q:S.hp.q,val:document.querySelector('#hpq').value,focus:document.activeElement&&document.activeElement.id}));
 ok('soạn xong: bộ lọc nhận đúng chữ có dấu',end.q==='ngữ'&&end.val==='ngữ',end);
 ok('soạn xong: ô vẫn giữ tiêu điểm để gõ tiếp',end.focus==='hpq',end);
 /* gõ tiếp một chữ có dấu nữa sau dấu cách */
 await page.keyboard.type(' ');await W(150);
 await cdp.send('Input.imeSetComposition',{text:'tri',selectionStart:3,selectionEnd:3});await W(150);
 await cdp.send('Input.imeSetComposition',{text:'trị',selectionStart:3,selectionEnd:3});await W(150);
 await cdp.send('Input.insertText',{text:'trị'});await W(400);
 const two=await ev(()=>({q:S.hp.q,val:document.querySelector('#hpq').value}));
 ok('gõ nhiều chữ tiếng Việt liên tiếp: nội dung đủ, đúng dấu',two.val==='ngữ trị'&&two.q==='ngữ trị',two);
 /* gõ thường (không bộ gõ) vẫn lọc từng ký tự và giữ con trỏ khi sửa giữa chuỗi */
 await ev(()=>{S.hp.q='';render()});await page.waitForSelector('#hpq');
 await page.fill('#hpq','abcd');await W(250);
 await ev(()=>{const el=document.querySelector('#hpq');el.focus();el.setSelectionRange(2,2)});
 await page.keyboard.type('X');await W(250);
 const mid2=await ev(()=>{const el=document.querySelector('#hpq');return{val:el.value,pos:el.selectionStart,q:S.hp.q}});
 ok('gõ thường chen giữa chuỗi: con trỏ ở lại sau ký tự vừa gõ, không nhảy về cuối',mid2.val==='abXcd'&&mid2.pos===3&&mid2.q==='abXcd',mid2);
 ok('không lỗi trang',errs.length===0,errs);
 await b.close();
 console.log(`\nKẾT QUẢ: ${passes} đạt, ${fails} lỗi`);process.exit(fails?1:0)})();
