/* Chấm công 1-1: bảng từng bé của mỗi giáo viên hiện rõ học sinh học bù (cột Học bù, nhãn Chỉ học bù / Có học bù), cả bé không thuộc ca thường lệ của giáo viên đó */
const {open,login}=require('./h.js');
let fails=0,passes=0;
const ok=(n,c,x)=>{if(c){passes++;console.log('PASS',n)}else{fails++;console.log('FAIL',n,x===undefined?'':JSON.stringify(x).slice(0,600))}};
(async()=>{
 for(const role of ['tt','gv']){
  const {b,page,errs}=await open();await login(page,role);
  const ev=(f,a)=>page.evaluate(f,a),W=ms=>page.waitForTimeout(ms||150);
  const P=await ev(()=>{const has=s=>DB.lich.some(l=>l.type==='11'&&l.gv===s.id),t=seesAll()?DB.staff.filter(isTeacher).find(has):stBy(U.id),o=DB.staff.filter(isTeacher).find(s=>s.id!==t.id&&has(s));
   /* bé của giáo viên khác học bù với giáo viên t; bé của chính t có thêm một buổi bù */
   const kOther=DB.kids.find(x=>x.st==='dang'&&DB.lich.some(l=>l.hs===x.id&&l.type==='11'&&l.gv===o.id&&!DB.lich.some(z=>z.hs===x.id&&z.gv===t.id)));
   const kOwn=DB.kids.find(x=>x.st==='dang'&&DB.lich.some(l=>l.hs===x.id&&l.type==='11'&&l.gv===t.id));
   let d=addD(TODAY,-2);while(!isSch(d)||isClosed(d)||dow(d)===0)d=addD(d,-1);const m=d.slice(0,7);
   DB.lich.push({id:'lbz1',hs:kOther.id,type:'bu',date:d,slot:'17:00',gv:t.id},{id:'lbz2',hs:kOwn.id,type:'bu',date:d,slot:'18:00',gv:t.id});
   DB.att[d+'|lbz1|'+kOther.id]='cm';DB.att[d+'|lbz2|'+kOwn.id]='p';
   S.cc={tab:'m11',m};go('cc');render();
   return{gv:t.id,gn:sn(t.id),other:kOther.id,own:kOwn.id,on:kOther.n,m}});
  const T=await ev(p=>{const x=cc11List(p.m,ccOneRows(p.m)).find(y=>y.gv===p.gv),a=x.kids.find(o=>o.k.id===p.other),b=x.kids.find(o=>o.k.id===p.own);return{a:a&&{n:a.n,bu:a.bu,cm:a.cm},b:b&&{bu:b.bu,p:b.p},bu:x.bu}},P);
  ok(role+': bé của giáo viên khác học bù với giáo viên này có trong bảng từng bé',T.a&&T.a.bu===1&&T.a.cm===1,T);
  ok(role+': bé của mình có thêm buổi bù nghỉ P vẫn tổng hợp (cột P)',T.b&&T.b.bu>=1&&T.b.p>=1,T);
  const H=await ev(p=>{const card=[...document.querySelectorAll('#main .card')].find(c=>c.querySelector('h2')&&c.querySelector('h2').textContent===p.gn);const th=[...card.querySelectorAll('thead th')].map(x=>x.textContent.trim());
   const row=[...card.querySelectorAll('tbody tr')].find(r=>r.textContent.includes(p.on)&&!r.classList.contains('ccdet')),sum=card.querySelector('.ccsum');
   return{th,tag:row&&/Chỉ học bù/.test(row.textContent),bu:row&&+row.children[3].textContent.trim(),sum:sum&&+sum.children[3].textContent.trim(),hd:card.querySelector('p.mu').textContent}},P);
  ok(role+': bảng có cột Học bù',H.th.includes('Học bù'),H.th);
  ok(role+': dòng bé chỉ học bù có nhãn "Chỉ học bù" và số buổi bù',H.tag&&H.bu===1,H);
  ok(role+': dòng Tổng cộng đúng số buổi bù và tiêu đề thẻ ghi số buổi học bù',H.sum>=2&&/buổi học bù/.test(H.hd),H);
  /* bấm Chi tiết: chip ngày ghi (bù) */
  await page.click('[data-a="ccdet"][data-v="'+P.gv+'|'+P.other+'"]');await W(200);
  ok(role+': Chi tiết hiện ngày giờ buổi học bù kèm chữ (bù)',/\(bù\)/.test(await page.textContent('.ccdet')));
  ok(role+': không lỗi trang',errs.length===0,errs);
  await b.close()}
 console.log(`\nKẾT QUẢ: ${passes} đạt, ${fails} lỗi`);process.exit(fails?1:0)})();
