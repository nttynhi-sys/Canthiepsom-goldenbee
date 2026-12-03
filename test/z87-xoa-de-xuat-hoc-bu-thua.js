/* Tự xóa đề xuất học bù khi bé đã đi học bình thường hoặc đã học bù */
const {open,login}=require('./h.js');
let fails=0,passes=0;
const ok=(n,c,x)=>{if(c){passes++;console.log('PASS',n)}else{fails++;console.log('FAIL',n,x===undefined?'':JSON.stringify(x).slice(0,500))}};
(async()=>{const {b,page,errs}=await open();await login(page,'tt');
 const ev=(f,a)=>page.evaluate(f,a);
 const mk=(off)=>ev(o=>{const ls=DB.lich.filter(x=>x.type==='11');let l=ls[o||0];const d=addD(TODAY,-3),r={id:'mkZ'+uid(),hs:l.hs,from:{d,sid:l.id,kind:'11',slot:l.slot},by:'tt',why:'t',s:'dk',props:[],pick:null,log:[]};
  DB.mk.push(r);DB.att[d+'|'+l.id+'|'+l.hs]='kp';return{id:r.id,d,sid:l.id,hs:l.hs}},off);
 /* a) đổi điểm danh gốc sang có mặt bằng ACT.att */
 let A=await mk(0);
 await ev(a=>{ACT.att(a.d+'|'+a.sid+'|'+a.hs+'|cm');render()},A);
 ok('chấm lại có mặt: đề xuất học bù bị xóa',await ev(id=>!DB.mk.some(r=>r.id===id),A.id));
 /* b) vẫn nghỉ thì giữ */
 A=await mk(0);await ev(()=>render());
 ok('còn nghỉ: đề xuất giữ nguyên',await ev(id=>DB.mk.some(r=>r.id===id),A.id));
 /* c) đã xác nhận lịch bù, chưa học, bé lại đi học đúng buổi gốc: xóa cả yêu cầu và buổi bù */
 await ev(a=>{const r=DB.mk.find(x=>x.id===a.id);DB.lich.push({id:'lbZ1',type:'bu',date:addD(TODAY,5),slot:'19:00',gv:'x',hs:a.hs,mk:a.id});r.s='xn';DB.att[a.d+'|'+a.sid+'|'+a.hs]='cm';mkPrune()},A);
 ok('đã xếp bù nhưng buổi gốc có mặt: xóa yêu cầu và buổi bù',await ev(a=>!DB.mk.some(r=>r.id===a.id)&&!DB.lich.some(l=>l.id==='lbZ1'),A));
 /* d) bé đã học bù (buổi bù có mặt, chưa gắn yêu cầu) */
 A=await mk(0);const n0=await ev(a=>DB.mk.filter(r=>r.hs===a.hs&&(r.s==='dk'||r.s==='tt')).length,A);
 await ev(a=>{DB.lich.push({id:'lbZ2',type:'bu',date:addD(TODAY,-1),slot:'19:00',gv:'x',hs:a.hs});DB.att[addD(TODAY,-1)+'|lbZ2|'+a.hs]='cm';mkPrune();render()},A);
 ok('đã dạy bù có mặt: một đề xuất chờ của bé bị xóa',await ev(a=>DB.mk.filter(r=>r.hs===a.hs&&(r.s==='dk'||r.s==='tt')).length,A)===n0-1);
 ok('buổi bù đã học vẫn giữ',await ev(()=>DB.lich.some(l=>l.id==='lbZ2')));
 ok('không lỗi trình duyệt',errs.length===0,errs);
 await b.close();console.log(`\n${passes} PASS, ${fails} FAIL`);process.exit(fails?1:0)})();
