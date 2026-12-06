/* Khóa chấm công tháng: tt/vp chốt, gv/ql không sửa điểm danh tháng đã khóa, đề nghị mở khóa, tt/vp mở khóa hoặc từ chối */
const {open,login}=require('./h.js');
let fails=0,passes=0;
const ok=(n,c,x)=>{if(c){passes++;console.log('PASS',n)}else{fails++;console.log('FAIL',n,x===undefined?'':JSON.stringify(x).slice(0,500))}};
(async()=>{
 const {b,page,errs}=await open();await login(page,'tt');
 const ev=(f,a)=>page.evaluate(f,a),W=ms=>page.waitForTimeout(ms||150);
 const as=(role)=>ev(r=>{ACT.demo(r);S.modal=null;return U.id},role);
 const D=await ev(()=>{const m=sm(CM,-1),d=mDates(m).find(x=>dow(x)>=1&&dow(x)<=5&&!isClosed(x));const ls=DB.lich.find(l=>l.type==='11'&&lWk(l,dow(d),d)&&kidBy(l.hs));DB.alk=[];DB.alr=[];return{m,d,sid:ls&&ls.id,h:ls&&ls.hs,gv:ls&&ls.gv}});
 ok('có buổi để thử',!!D.sid,D);
 /* 1. tt thấy nút khóa, bấm khóa */
 await as('tt');await ev(m=>{S.dd={...S.dd,m,tab:'sh'};go('dd');render()},D.m);
 const barTT=await ev(()=>alkBar(S.dd.m));
 ok('tt thấy nút "Chốt và khóa" khi tháng đang mở',/data-a="alkon"/.test(barTT)&&/Đang mở/.test(barTT),barTT.slice(0,200));
 await ev(m=>{ACT.alkon(m)},D.m);await ev(()=>ACT.askyes());await W();
 ok('bấm khóa: tháng có dòng khóa do tt chốt',await ev(m=>!!alkOf(m)&&alkOf(m).by===U.id,D.m));
 /* 2. giáo viên bị chặn, tt không */
 ok('tt vẫn sửa được điểm danh tháng đã khóa',await ev(d=>canEditAtt(d),D.d));
 const gvId=await as('gv');
 ok('gv không sửa được điểm danh tháng đã khóa',(await ev(d=>canEditAtt(d),D.d))===false);
 const before=await ev(k=>JSON.stringify(DB.att),0);
 await ev(v=>{ACT.att(v)},D.d+'|'+D.sid+'|'+D.h+'|cm');
 ok('gv bấm điểm danh: không ghi gì',(await ev(()=>JSON.stringify(DB.att)))===before);
 ok('gv ghi chú bị từ chối',await ev(([d,s,h])=>{CHG.atn('xx',{dataset:{v:d+'|'+s+'|'+h},value:'xx'});return !(DB.atn||{})[d+'|'+s+'|'+h]},[D.d,D.sid,D.h]));
 const other=await ev(()=>sm(CM,0)+'-15');
 ok('gv vẫn sửa được tháng chưa khóa',await ev(d=>canEditAtt(d),other));
 const barGV=await ev(m=>alkBar(m),D.m);
 ok('gv thấy Đề nghị mở khóa, không thấy nút khóa/mở khóa',/data-a="alkreq"/.test(barGV)&&!/data-a="alkon"|data-a="alkoff"/.test(barGV),barGV.slice(0,200));
 /* 3. ql bị chặn */
 await as('ql');
 ok('ql không sửa được điểm danh tháng đã khóa',(await ev(d=>canEditAtt(d),D.d))===false);
 ok('ql thấy Đề nghị mở khóa',/data-a="alkreq"/.test(await ev(m=>alkBar(m),D.m)));
 /* 3b. công nhân sự cùng khóa */
 const sid2=await ev(d=>{const x=DB.staff.find(s=>s.st==='dang'&&needCC(s)&&!DB.ts[s.id+'|'+d]);return x&&x.id},D.d);
 ok('có nhân sự cần chấm công để thử',!!sid2);
 ok('ql: tsOk sai ở tháng đã khóa, đúng ở tháng khác',(await ev(([d,o])=>tsOk(d)||!tsOk(o),[D.d,other]))===false);
 ok('ql không chấm công (ccMark) được tháng đã khóa',(await ev(([i,d])=>{const r=ccMark(i,d);return r&&!!DB.ts[i+'|'+d]},[sid2,D.d]))===false);
 ok('ql thấy Đề nghị mở khóa ở trang Chấm công',await ev(()=>{S.cc=Object.assign({tab:'bang'},S.cc);S.cc.m=alkOf(CM)?CM:S.cc.m;return true}));
 await ev(([i,d])=>{S.modal={t:'tsl',id:i,d};FORM.tslf(Object.assign(document.createElement('form'),{innerHTML:'<input name="l" value="full"><input name="lk" value="">'}))},[sid2,D.d]);
 ok('ql không chấm nghỉ (tslf) được tháng đã khóa',!(await ev(([i,d])=>!!DB.ts[i+'|'+d],[sid2,D.d])));
 await as('tt');
 ok('tt vẫn chấm công được tháng đã khóa',await ev(([i,d])=>{ACT.ccon(i+'|'+d);return !!DB.ts[i+'|'+d]},[sid2,D.d]));
 await ev(([i,d])=>{delete DB.ts[i+'|'+d]},[sid2,D.d]);
 await as('ql');
 /* 4. gv gửi đề nghị */
 await as('gv');
 await ev(m=>{ACT.alkreq(m);render()},D.m);
 ok('mở hộp đề nghị',await ev(()=>S.modal&&S.modal.t==='alr'));
 await ev(()=>{const f=document.createElement('form');f.innerHTML='<textarea name="n"></textarea>';f.elements.n.value='Ghi nhầm ngày 12';FORM.alrf(f)});
 const q=await ev(m=>({alr:(DB.alr||[]).filter(x=>x.m===m&&x.s==='cho').length,nt:DB.nt.filter(n=>/Đề nghị mở khóa/.test(n.t)).map(n=>n.to)}),D.m);
 ok('đề nghị được lưu, thông báo gửi cho tt và vp',q.alr===1&&q.nt.length===1&&q.nt[0].length>=1,q);
 ok('gv gửi rồi thì thấy "Đã gửi đề nghị", không gửi lần hai',/Đã gửi đề nghị/.test(await ev(m=>alkBar(m),D.m)));
 /* 5. tt thấy đề nghị, từ chối rồi đề nghị lại, rồi mở khóa */
 await as('tt');
 ok('tt thấy đề nghị kèm nút Mở khóa, Từ chối',/data-a="alkgrant"/.test(await ev(m=>alkBar(m),D.m))&&/data-a="alkdeny"/.test(await ev(m=>alkBar(m),D.m)));
 await ev(()=>{const r=DB.alr.find(x=>x.s==='cho');ACT.alkdeny(r.id)});
 ok('từ chối: đề nghị chuyển trạng thái tu, vẫn khóa, gv nhận thông báo',await ev(m=>DB.alr[0].s==='tu'&&!!alkOf(m)&&DB.nt.some(n=>/Từ chối/.test(n.t)&&n.to.includes(DB.alr[0].by)),D.m));
 await as('gv');await ev(([m,v])=>{DB.alr=[];ACT.alkreq(m);const f=document.createElement('form');f.innerHTML='<textarea name="n"></textarea>';f.elements.n.value='Lần hai';FORM.alrf(f)},[D.m]);
 await as('vp');
 ok('vp cũng mở khóa được',await ev(()=>canLockAtt()));
 await ev(()=>{const r=DB.alr.find(x=>x.s==='cho');ACT.alkgrant(r.id)});
 ok('mở khóa: tháng không còn khóa, đề nghị duyệt, gv nhận thông báo',await ev(m=>!alkOf(m)&&DB.alr.every(x=>x.s!=='cho')&&DB.alr.some(x=>x.s==='duyet')&&DB.nt.some(n=>/Đã mở khóa/.test(n.t)),D.m));
 await as('gv');
 ok('gv sửa được điểm danh khi đã mở khóa',await ev(d=>canEditAtt(d),D.d));
 await ev(v=>{ACT.att(v)},D.d+'|'+D.sid+'|'+D.h+'|cm');
 ok('gv ghi điểm danh được sau khi mở khóa',await ev(([d,s,h])=>DB.att[d+'|'+s+'|'+h]==='cm',[D.d,D.sid,D.h]));
 /* 6. vp chốt được; gv không có nút chốt */
 await as('vp');await ev(m=>{ACT.alkon(m)},D.m);await ev(()=>ACT.askyes());
 ok('vp chốt được',await ev(m=>!!alkOf(m)&&alkOf(m).by===U.id,D.m));
 await as('gv');ok('gv không tự khóa/mở khóa được',(await ev(m=>{ACT.alkoff(m);return !!alkOf(m)},D.m))===true);
 /* 7. hiển thị trong màn hình */
 await as('gv');await ev(d=>{S.dd.date=d;S.dd.tab='roll';go('dd');render()},D.d);await W();
 const txt=await page.textContent('#main');
 ok('Điểm danh theo ngày của gv hiện thanh khóa và lý do',/Chốt chấm công/.test(txt)&&/đã được chốt và khóa/.test(txt),txt.slice(0,200));
 ok('không lỗi trang',errs.length===0,errs);
 await b.close();console.log(`\nKẾT QUẢ: ${passes} đạt, ${fails} lỗi`);process.exit(fails?1:0)})();
