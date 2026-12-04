/* Điểm danh: cột GV phụ trách ở Điểm danh theo ngày (1-1 và bán trú) và Bảng chấm công học sinh */
const {open,login}=require('./h.js');
let fails=0,passes=0;
const ok=(n,c,x)=>{if(c){passes++;console.log('PASS',n)}else{fails++;console.log('FAIL',n,x===undefined?'':JSON.stringify(x).slice(0,500))}};
(async()=>{const {b,page,errs}=await open();await login(page,'tt');
 const ev=(f,a)=>page.evaluate(f,a);
 const H=async()=>ev(()=>[...document.querySelectorAll('table')].map(t=>[...t.tHead.querySelectorAll('th')].map(x=>x.textContent.trim())));
 /* ngày có ca 1-1 và bán trú */
 const d=await ev(()=>{for(let i=0;i<14;i++){const x=addD(TODAY,-i);if(isW(x)&&dayList(x).length)return x}return TODAY});
 await ev(d=>{S.v='dd';S.dd=Object.assign(S.dd||{},{date:d,tab:'roll'});render()},d);
 let hs=await H();
 ok('Điểm danh theo ngày: bảng 1-1 có cột GV phụ trách',hs.some(h=>h[0]==='Ca'&&h.includes('GV phụ trách')),hs);
 ok('Điểm danh theo ngày: bảng bán trú có cột GV phụ trách ngay sau Bé',hs.filter(h=>h[0]==='Bé').every(h=>h[1]==='GV phụ trách'),hs);
 const bt=await ev(()=>{const t=[...document.querySelectorAll('table')].find(t=>t.tHead.textContent.includes('Bé')&&!t.tHead.textContent.includes('Ca'));return t?t.querySelector('tbody tr').children[1].textContent.trim():null});
 ok('ô bán trú ghi tên giáo viên lớp',bt!==null&&bt.length>0,bt);
 await ev(()=>{S.v='dd';S.dd=Object.assign(S.dd||{},{tab:'sheet'});render()});
 hs=await H();
 const sh=hs.find(h=>h[0]==='Bé'&&h[1]==='Chương trình');
 ok('Bảng chấm công học sinh có cột GV phụ trách sau Chương trình',sh&&sh[2]==='GV phụ trách',hs.map(h=>h.slice(0,4)));
 const cell=await ev(()=>{const t=document.querySelector('table.sheet'),tr=t&&t.querySelector('tbody tr');return tr?tr.children[2].textContent.trim():null});
 ok('ô GV có nội dung',!!cell,cell);
 const fm=await ev(()=>{const g=DB.groups.find(g=>grTs(g).length>1),k=DB.kids.find(k=>k.bt&&k.gr===g.id);return{bt:gvBt(grTs(g)),exp:grTs(g).map(i=>sn(i).trim().split(/\s+/).pop()).join(' + '),one:gvOne(kTs(k)),exp1:kTs(k).map(i=>given(sn(i))).join(', ')}});
 ok('GV bán trú ghi gọn "Ni + Linh + Sun" (tên gọi nối bằng +)',fm.bt===fm.exp&&fm.bt.includes(' + '),fm);
 ok('GV 1-1 ghi gọn "Hồng Loan, Kim Anh" (hai chữ cuối, cách nhau dấu phẩy)',fm.one===fm.exp1,fm);
 const xl=await ev(async()=>{let got=null;window.exportXLSX=async(n,sh)=>{got=sh};S.v='dd';S.dd.tab='sheet';render();ACT.ddxl();return got&&got.map(x=>({n:x.n,h:x.rows[0].slice(0,4),r:x.rows[1]&&x.rows[1].slice(0,3)}))});
 ok('Excel: cả ba sheet có cột GV phụ trách sau Họ tên',xl&&xl.length===3&&xl.every(x=>x.h[2]==='GV phụ trách'),xl);
 ok('Excel: ô GV có tên giáo viên',xl&&xl[0].r&&xl[0].r[2]&&xl[0].r[2]!=='',xl&&xl[0]);
 ok('không lỗi trình duyệt',errs.length===0,errs);
 await b.close();console.log(`\n${passes} PASS, ${fails} FAIL`);process.exit(fails?1:0)})();
