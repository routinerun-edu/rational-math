// 미리보기(?demo): 실제 서버 코드 Code.gs를 이 기기 안의 가짜 시트로 돌린다. 어디에도 보내지 않는다.
let demoP;const demoServer=()=>demoP??=(async()=>{
const KEY='mr-demo-sheets6',src=await(await fetch('../class/Code.gs',{cache:'no-cache'})).text();
const db=jget(KEY)||{s:{},p:{}},save=()=>jset(KEY,db);
const Sh=n=>{const d=()=>db.s[n];return{getMaxRows:()=>1e6,insertRowsAfter(){},setFrozenRows(){},getLastRow:()=>d().length,getLastColumn:()=>Math.max(...d().map(r=>r.length)),getDataRange:()=>({getValues:()=>d().map(r=>[...r])}),
 deleteRow(i){d().splice(i-1,1);save()},
 getRange:(r,c,h,w)=>({getValues:()=>Array.from({length:h},(_,i)=>Array.from({length:w},(_,j)=>d()[r-1+i]?.[c-1+j]??'')),setValues(v){v.forEach((row,i)=>{const t=d()[r-1+i]??=[];row.forEach((x,j)=>t[c-1+j]=String(x).replace(/^'/,''))});save()}})}};
const ss={getSheetByName:n=>db.s[n]?Sh(n):null,insertSheet:n=>{db.s[n]=[];return Sh(n)}},cache={};
const hash=(x,k)=>{let a=7,b=11;for(const c of k+x){a=(a*31+c.charCodeAt(0))|0;b=(b*131+c.charCodeAt(0))|0}return[a,b]};
const g={SpreadsheetApp:{getActiveSpreadsheet:()=>ss,flush(){}},PropertiesService:{getScriptProperties:()=>({getProperty:k=>db.p[k]??null,setProperty(k,v){db.p[k]=v;save()}})},
 Utilities:{Charset:{},getUuid:()=>crypto.randomUUID(),computeHmacSha256Signature:hash,base64EncodeWebSafe:a=>a.join('_'),formatDate:d=>new Date(+d+324e5).toISOString().slice(0,19).replace('T',' ')},
 CacheService:{getScriptCache:()=>({get:k=>cache[k]??null,put(k,v){cache[k]=v}})},LockService:{getScriptLock:()=>({waitLock(){},releaseLock(){}})},ContentService:{}};
const m=new Function(...Object.keys(g),src+'\nreturn{handle,saveTeacherPassword}')(...Object.values(g));
if(!db.p.teacher){m.saveTeacherPassword('demo1234');const T=m.handle({do:'teacher',pw:'demo1234'}).token;
 m.handle({do:'issue',token:T,grade:'중1',list:[{id:'m101',name:'예시 하나'},{id:'m102',name:'예시 둘'},{id:'우사기357',name:''}]});m.handle({do:'issue',token:T,grade:'초3',list:[{id:'e301',name:'예시 셋'}]});
 let n=0,now=Date.now()-864e5;const put=(id,nm,q,v,r)=>db.s['답 기록'].push(['',id,nm,q.split('-')[0],q,v,r,`${now+=47000}-${++n}`]);
 const fill=(id,nm,bk,cnt,bad)=>BK[bk].p.slice(0,cnt).forEach((p,i)=>{const good=p.c?p.c[p.a[0]]:p.a.map((x,j)=>x+(p.f[j]?p.f[j]:'')).join(' '),w=Object.keys(p.w||{})[0];if(bad.includes(i+1)&&w){put(id,nm,p.id,w.split('|').map((x,j)=>x+(p.f[j]||'')).join(' '),'틀림');if(i%2)put(id,nm,p.id,good,'맞음')}else put(id,nm,p.id,good,'맞음')});
 fill('m101','예시 하나','m2',20,[7,10,18]);fill('m101','예시 하나','m3',14,[11,12,13]);fill('m102','예시 둘','m2',12,[7,8]);fill('m102','예시 둘','m3',13,[11,13]);fill('e301','예시 셋','t1',15,[7,10]);fill('e301','예시 셋','t2',8,[5,8]);
 const D0=today();m.handle({do:'assign',token:T,items:Array.from({length:10},(_,i)=>({id:'m101',d:plus(D0,i-2),t:BK['d'+(i+1)].title,q:`d${i+1}-1~50`})).concat({id:'m102',d:D0,t:BK.d1.title,q:'d1-1~50'})});
 db.s['달력'].slice(1).forEach((r,i)=>r[5]=`${Date.now()-3*864e5}-${i+1}`);now=Date.now()-2*864e5;fill('m101','예시 하나','d1',50,[14,21,33]);fill('m101','예시 하나','d2',31,[22,24,29]);
 m.handle({do:'all',token:T});let an=0;const A=(id,nm,w,q,s,o,ago)=>db.s['활동'].push(['',id,nm,w,q,s,Object.entries(o).map(x=>x.join(' ')).join(' / '),`${Date.now()-ago*36e5}-${++an}`]);
 for(const [id,nm,q,s,h,ago] of [['m101','예시 하나','m2-7',95,1,70],['m101','예시 하나','m2-10',60,1,70],['m101','예시 하나','m3-11',214,2,46],['m101','예시 하나','m3-12',131,1,46],['m101','예시 하나','m3-13',176,1,22],['m102','예시 둘','m2-7',6,0,30],['m102','예시 둘','m2-8',5,0,30],['m102','예시 둘','m3-11',8,0,3],['m102','예시 둘','m3-13',7,0,3],['e301','예시 셋','t1-7',74,1,25],['e301','예시 셋','t1-10',88,0,25],['e301','예시 셋','t2-5',142,2,2]])A(id,nm,'문제집',q,s,{...(h?{'힌트 보기':h}:{}),'틀린 답 내기':1,'답 지우기':h+1,...(h>1?{'손글씨 획':18,'풀이 보기':1}:{})},ago);
 for(let i=1;i<=12;i++)A('m101','예시 하나','문제집','m2-'+i,18+i*3,{'맞은 답 내기':1},70),A('m102','예시 둘','문제집','m2-'+i,9+i,{'맞은 답 내기':1},30);
 A('m101','예시 하나','유리수 풀이','수직선 걷기 5번',182,{'뒤로 돌기':3,'한 걸음':14,'틀린 답 내기':2,'맞은 답 내기':1},23);A('e301','예시 셋','시간 실험실','60이 모이면 1이 돼요',240,{'끌어서 움직이기':9,'맞은 답 내기':2},24);
 db.s['풀이'].push(['','m101','m3-11','빼기를 더하기로 바꾸고 부호를 뒤집었어요.',JSON.stringify({ink:[[80,60,60,90,60,130,85,165],[95,112,125,112],[150,85,140,110,150,130,170,125,172,108,152,108],[190,60,210,90,210,130,188,165],[250,112,290,112],[270,92,270,132],[340,60,320,90,320,130,345,165],[355,112,385,112],[370,97,370,127],[430,85,405,85,403,105,425,105,428,125,403,130],[450,60,470,90,470,130,448,165],[120,230,160,230],[120,245,160,245],[200,238,235,238],[260,215,260,265]],photo:''})]);save()}
return q=>{const n=jget(KEY);if(n){db.s=n.s;db.p=n.p}return m.handle(q)}})();
