/* Chấm công 1-1: mỗi giáo viên hiện cả trẻ dạy chính lẫn trẻ dạy bù (hai nhóm), kể cả trẻ chưa có ca trong tháng và trẻ được giao dạy bù đang chờ xếp giờ; không có cột Học bù riêng */
const {open,login}=require('./h.js');
let fails=0,passes=0;
const ok=(n,c,x)=>{if(c){passes++;console.log('PASS',n)}else{fails++;console.log('FAIL',n,x===undefined?'':JSON.stringify(x).slice(0,600))}};
(async()=>{
 for(const role of ['tt','gv']){
  const {b,page,errs}=await open();await login(page,role);
  const ev=(f,a)=>page.evaluate(f,a),W=ms=>page.waitForTimeout(ms||150);
  const P=await ev(()=>{const has=s=>DB.lich.some(l=>l.type==='11'&&l.gv===s.id),t=seesAll()?DB.staff.filter(isTeacher).find(has):stBy(U.id),o=DB.staff.filter(isTeacher).find(s=>s.id!==t.id&&has(s));
   const kOther=DB.kids.find(x=>x.st==='dang'&&DB.lich.some(l=>l.hs===x.id&&l.type==='11'&&l.gv===o.id)&&!DB.lich.some(z=>z.hs===x.id&&z.gv===t.id)&&!kHas(x,t.id));
   const kOwn=DB.kids.find(x=>x.st==='dang'&&DB.lich.some(l=>l.hs===x.id&&l.type==='11'&&l.gv===t.id));
   const kWait=DB.kids.find(x=>x.st==='dang'&&x.id!==kOther.id&&x.id!==kOwn.id&&!kHas(x,t.id)&&!DB.lich.some(z=>z.hs===x.id&&z.gv===t.id));
   let d=addD(TODAY,-2);while(!isSch(d)||isClosed(d)||dow(d)===0)d=addD(d,-1);const m=d.slice(0,7);
   /* bé của giáo viên khác được t dạy bù (có mặt); bé của t cũng có một buổi bù; bé thứ ba đã đăng ký học bù, t được giao nhưng chưa xếp giờ */
   DB.lich.push({id:'lbz1',hs:kOther.id,type:'bu',date:d,slot:'17:00',gv:t.id},{id:'lbz2',hs:kOwn.id,type:'bu',date:d,slot:'18:00',gv:t.id});
   DB.att[d+'|lbz1|'+kOther.id]='cm';DB.att[d+'|lbz2|'+kOwn.id]='p';
   const sid=DB.lich.find(l=>l.hs===kWait.id&&l.type==='11'),l0=sid||{id:'lw0',slot:'09:00'};
   if(!sid)DB.lich.push({id:'lw0',hs:kWait.id,type:'11',day:1,slot:'09:00',gv:t.id});
   DB.lich.find(l=>l.id===l0.id).gv=t.id;
   DB.mk.push({id:'mkz1',hs:kWait.id,from:{d,sid:l0.id,kind:'11',slot:l0.slot},by:'gv',why:'Thử',s:'dk',props:[],pick:null,log:[]});
   S.cc={tab:'m11',m};go('cc');render();
   return{gv:t.id,gn:sn(t.id),other:kOther.id,own:kOwn.id,wait:kWait.id,m}});
  const T=await ev(p=>{const x=cc11List(p.m,ccOneRows(p.m)).find(y=>y.gv===p.gv),f=(a,id)=>a.find(o=>o.k.id===id);
   return{main:x.kidsMain.map(o=>o.k.id),bu:x.kidsBu.map(o=>o.k.id),other:f(x.kidsBu,p.other)&&f(x.kidsBu,p.other).cm,ownBu:!!f(x.kidsBu,p.own),ownMain:!!f(x.kidsMain,p.own),wait:f(x.kidsBu,p.wait)&&f(x.kidsBu,p.wait).wait,n:x.n,tot:x.kids.reduce((a,o)=>a+o.n,0),nk:x.nk}},P);
  ok(role+': trẻ của giáo viên khác được giao dạy bù hiện ở nhóm Trẻ dạy bù',T.bu.includes(P.other)&&T.other===1&&!T.main.includes(P.other),T);
  ok(role+': trẻ dạy chính vẫn hiện ở nhóm Trẻ dạy chính, buổi bù của chính bé đó hiện riêng ở nhóm dạy bù',T.ownMain&&T.ownBu,T);
  ok(role+': trẻ được giao dạy bù đang chờ xếp giờ cũng hiện (nhóm dạy bù, nhãn chờ xếp giờ)',T.wait===true,T);
  ok(role+': tổng ca bằng tổng hai nhóm',T.tot===T.n,T);
  const H=await ev(p=>{const card=[...document.querySelectorAll('#main .card')].find(c=>c.querySelector('h2')&&c.querySelector('h2').textContent===p.gn);
   return{th:[...card.querySelectorAll('thead th')].map(x=>x.textContent.trim()),grp:[...card.querySelectorAll('.ccgrp')].map(x=>x.textContent.trim()),txt:card.textContent,sum:!!card.querySelector('.ccsum')}},P);
  ok(role+': bảng có hai nhóm Trẻ dạy chính và Trẻ dạy bù, không thêm cột Học bù',H.grp.length===2&&/Trẻ dạy chính/.test(H.grp[0])&&/Trẻ dạy bù/.test(H.grp[1])&&!H.th.includes('Học bù')&&H.sum,H);
  ok(role+': tên bé dạy bù hiện trong thẻ giáo viên',await ev(p=>{const card=[...document.querySelectorAll('#main .card')].find(c=>c.querySelector('h2')&&c.querySelector('h2').textContent===p.gn);return card.textContent.includes(kidBy(p.other).n)&&card.textContent.includes(kidBy(p.wait).n)},P));
  /* Chi tiết của nhóm dạy bù mở riêng, không lẫn với nhóm dạy chính của cùng bé */
  await page.click('[data-a="ccdet"][data-v="'+P.gv+'|'+P.other+'|bu"]');await W(200);
  ok(role+': bấm Chi tiết ở nhóm dạy bù hiện ngày giờ buổi bù (bù)',/\(bù\)/.test(await page.textContent('.ccdet')));
  await page.click('[data-a="ccdet"][data-v="'+P.gv+'|'+P.own+'|bu"]');await W(200);
  ok(role+': Chi tiết dạy bù của bé dạy chính không mở nhóm dạy chính',await ev(p=>!S.cc.det[p.gv+'|'+p.own],P));
  ok(role+': không lỗi trang',errs.length===0,errs);
  await b.close()}
 console.log(`\nKẾT QUẢ: ${passes} đạt, ${fails} lỗi`);process.exit(fails?1:0)})();
