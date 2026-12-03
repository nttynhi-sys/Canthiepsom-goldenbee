/* Chấm công 1-1: thẻ mỗi giáo viên chia hai nhóm Trẻ dạy chính và Trẻ dạy thay (trẻ của giáo viên khác mà giáo viên này dạy thay); không có cột riêng, học bù nằm trong nhóm dạy chính như ca của giáo viên */
const {open,login}=require('./h.js');
let fails=0,passes=0;
const ok=(n,c,x)=>{if(c){passes++;console.log('PASS',n)}else{fails++;console.log('FAIL',n,x===undefined?'':JSON.stringify(x).slice(0,600))}};
(async()=>{
 for(const role of ['tt','gv']){
  const {b,page,errs}=await open();await login(page,role);
  const ev=(f,a)=>page.evaluate(f,a),W=ms=>page.waitForTimeout(ms||150);
  const P=await ev(()=>{const has=s=>DB.lich.some(l=>l.type==='11'&&l.gv===s.id),t=seesAll()?DB.staff.filter(isTeacher).find(has):stBy(U.id),o=DB.staff.filter(isTeacher).find(s=>s.id!==t.id&&has(s));
   const lo=DB.lich.find(l=>l.type==='11'&&l.gv===o.id&&l.day>=1&&l.day<=5&&!kHas(kidBy(l.hs),t.id)&&kidBy(l.hs).st==='dang');
   const kOwn=DB.kids.find(x=>x.st==='dang'&&DB.lich.some(l=>l.hs===x.id&&l.type==='11'&&l.gv===t.id));
   let d=addD(TODAY,-2);while(!isSch(d)||isClosed(d)||dow(d)!==lo.day)d=addD(d,-1);const m=d.slice(0,7);
   /* t dạy thay một buổi của bé thuộc giáo viên o; bé của t cũng có một buổi học bù do t dạy */
   DB.sub=(DB.sub||[]).filter(x=>!(x.d===d&&x.sid===lo.id));DB.sub.push({id:'dtz1',d,sid:lo.id,hs:lo.hs,gv:t.id,og:o.id,by:'x',at:TODAY});
   DB.att[d+'|'+lo.id+'|'+lo.hs]='cm';
   DB.lich.push({id:'lbz2',hs:kOwn.id,type:'bu',date:d,slot:'18:00',gv:t.id});
   S.cc={tab:'m11',m};go('cc');render();
   return{gv:t.id,gn:sn(t.id),og:o.id,sub:lo.hs,own:kOwn.id,m}});
  const T=await ev(p=>{const x=cc11List(p.m,ccOneRows(p.m)).find(y=>y.gv===p.gv),f=(a,id)=>a.find(o=>o.k.id===id);
   return{subIds:x.kidsSub.map(o=>o.k.id),mainIds:x.kidsMain.map(o=>o.k.id),subN:f(x.kidsSub,p.sub)&&f(x.kidsSub,p.sub).n,subCm:f(x.kidsSub,p.sub)&&f(x.kidsSub,p.sub).cm,ownBu:f(x.kidsMain,p.own)&&f(x.kidsMain,p.own).days.some(r=>r.kind==='bu'),n:x.n,tot:x.kids.reduce((a,o)=>a+o.n,0),subInMain:x.kidsMain.some(o=>o.k.id===p.sub)}},P);
  ok(role+': trẻ của giáo viên khác mà mình dạy thay hiện ở nhóm Trẻ dạy thay, có buổi có mặt',T.subIds.includes(P.sub)&&T.subN>=1&&T.subCm>=1&&!T.subInMain,T);
  ok(role+': trẻ dạy chính (kể cả buổi học bù của mình) vẫn ở nhóm Trẻ dạy chính',T.mainIds.includes(P.own)&&T.ownBu,T);
  ok(role+': tổng ca bằng tổng hai nhóm',T.tot===T.n,T);
  const H=await ev(p=>{const card=[...document.querySelectorAll('#main .card')].find(c=>c.querySelector('h2')&&c.querySelector('h2').textContent===p.gn);
   return{th:[...card.querySelectorAll('thead th')].map(x=>x.textContent.trim()),grp:[...card.querySelectorAll('.ccgrp')].map(x=>x.textContent.trim()),sum:!!card.querySelector('.ccsum'),has:card.textContent.includes(kidBy(p.sub).n),head:card.querySelector('p.mu').textContent}},P);
  ok(role+': bảng có hai nhóm Trẻ dạy chính và Trẻ dạy thay, không thêm cột, có dòng Tổng',H.grp.length===2&&/Trẻ dạy chính/.test(H.grp[0])&&/Trẻ dạy thay/.test(H.grp[1])&&!H.th.includes('Học bù')&&H.sum,H);
  ok(role+': tên bé dạy thay hiện trong thẻ và tiêu đề ghi số bé dạy thay',H.has&&/bé dạy thay/.test(H.head),H);
  /* Chi tiết nhóm dạy thay mở riêng, hiện ngày giờ kèm (thay) */
  await page.click('[data-a="ccdet"][data-v="'+P.gv+'|'+P.sub+'|dt"]');await W(200);
  ok(role+': bấm Chi tiết ở nhóm dạy thay hiện ngày giờ buổi dạy thay (thay)',/\(thay\)/.test(await page.textContent('.ccdet')));
  /* giáo viên gốc: không có trẻ đó ở nhóm dạy chính khi mọi buổi trong tháng đã được dạy thay; số buổi được thay không tính */
  const G=await ev(p=>{const x=cc11List(p.m,ccOneRows(p.m)).find(y=>y.gv===p.og);return x?{given:x.given}:null},P);
  ok(role+': giáo viên gốc ghi nhận buổi được thay (không tính vào ca của mình)',!G||G.given>=1,G);
  ok(role+': không lỗi trang',errs.length===0,errs);
  await b.close()}
 console.log(`\nKẾT QUẢ: ${passes} đạt, ${fails} lỗi`);process.exit(fails?1:0)})();
