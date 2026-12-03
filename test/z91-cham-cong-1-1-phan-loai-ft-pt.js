/* Chấm công 1-1: phân loại giáo viên Fulltime và Partime (bảng tổng hợp và thẻ từng giáo viên) */
const {open,login}=require('./h.js');
let fails=0,passes=0;
const ok=(n,c,x)=>{if(c){passes++;console.log('PASS',n)}else{fails++;console.log('FAIL',n,x===undefined?'':JSON.stringify(x).slice(0,600))}};
(async()=>{
 const {b,page,errs}=await open();await login(page,'tt');
 const ev=(f,a)=>page.evaluate(f,a);
 const P=await ev(()=>{const t=DB.staff.filter(isTeacher).filter(s=>DB.lich.some(l=>l.type==='11'&&l.gv===s.id));
  /* bảo đảm có cả hai loại */
  if(t[0])t[0].ft=true;if(t[1])t[1].ft=false;
  const l=DB.lich.find(l=>l.type==='11'&&l.gv===t[0].id);let d=addD(TODAY,-2);while(!isSch(d)||isClosed(d)||dow(d)!==l.day)d=addD(d,-1);
  S.cc={tab:'m11',m:d.slice(0,7)};go('cc');render();return{ft:t[0].id,pt:t[1].id}});
 const H=await ev(p=>{const g=[...document.querySelectorAll('#main .card')].find(c=>c.querySelector('h2')&&/Tổng hợp theo giáo viên/.test(c.querySelector('h2').textContent));
  const rows=[...g.querySelectorAll('tbody tr')].map(r=>({g:r.classList.contains('ccgrp'),s:r.classList.contains('ccsum'),t:r.textContent.trim().slice(0,40),loai:(r.children[1]||{}).textContent}));
  const heads=[...document.querySelectorAll('#main h2.ccgh')].map(x=>x.textContent.trim());
  const cards=[...document.querySelectorAll('#main h2')].map(x=>x.textContent.trim());
  return{rows,heads,cards,sn:{f:sn(p.ft),p:sn(p.pt)}}},P);
 const gi=H.rows.map((r,i)=>r.g?i:-1).filter(i=>i>=0);
 ok('bảng tổng hợp có hai dòng nhóm Fulltime rồi Partime',gi.length===2&&/Fulltime/.test(H.rows[gi[0]].t)&&/Partime/.test(H.rows[gi[1]].t),H.rows);
 const fRows=H.rows.slice(gi[0]+1,gi[1]).filter(r=>!r.g&&!r.s),pRows=H.rows.slice(gi[1]+1).filter(r=>!r.g&&!r.s);
 ok('nhóm Fulltime chỉ chứa giáo viên Fulltime, Partime chỉ Partime',fRows.length&&pRows.length&&fRows.every(r=>r.loai==='Fulltime')&&pRows.every(r=>r.loai==='Partime'),{fRows,pRows});
 ok('mỗi nhóm có dòng Cộng',H.rows.filter(r=>r.s).length===2);
 ok('hai tiêu đề nhóm ở phần thẻ từng giáo viên (Fulltime trước)',H.heads.length===2&&/Fulltime/.test(H.heads[0])&&/Partime/.test(H.heads[1]),H.heads);
 ok('không lỗi trang',errs.length===0,errs);
 await b.close();
 console.log(`\nKẾT QUẢ: ${passes} đạt, ${fails} lỗi`);process.exit(fails?1:0)})();
