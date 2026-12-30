// 미리보기(?demo): 실제 서버 코드 Code.gs를 이 기기 안의 가짜 시트로 돌린다. 어디에도 보내지 않는다.
let demoP;const demoServer=()=>demoP??=(async()=>{
const KEY='mr-demo-sheets',src=await(await fetch('../class/Code.gs',{cache:'no-cache'})).text();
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
 m.handle({do:'issue',token:T,grade:'중1',list:[{name:'예시 하나'},{name:'예시 둘'}]});m.handle({do:'issue',token:T,grade:'초3',list:[{name:'예시 셋'}]});
 db.s['학생'].slice(1).forEach(r=>r[3]='123456');
 let n=0,now=Date.now()-864e5;const put=(id,nm,q,v,r)=>db.s['답 기록'].push(['',id,nm,q.split('-')[0],q,v,r,`${now+=47000}-${++n}`]);
 const fill=(id,nm,bk,cnt,bad)=>BK[bk].p.slice(0,cnt).forEach((p,i)=>{const good=p.c?p.c[p.a[0]]:p.a.map((x,j)=>x+(p.f[j]?p.f[j]:'')).join(' '),w=Object.keys(p.w||{})[0];if(bad.includes(i+1)&&w){put(id,nm,p.id,w.split('|').map((x,j)=>x+(p.f[j]||'')).join(' '),'틀림');if(i%2)put(id,nm,p.id,good,'맞음')}else put(id,nm,p.id,good,'맞음')});
 fill('m101','예시 하나','m2',20,[7,10,18]);fill('m101','예시 하나','m3',14,[11,12,13]);fill('m102','예시 둘','m2',12,[7,8]);fill('m102','예시 둘','m3',13,[11,13]);fill('e301','예시 셋','t1',15,[7,10]);fill('e301','예시 셋','t2',8,[5,8]);
 db.s['풀이'].push(['','m101','m3-11','빼기를 더하기로 바꾸고 부호를 뒤집었어요.',JSON.stringify({ink:[[80,60,60,90,60,130,85,165],[95,112,125,112],[150,85,140,110,150,130,170,125,172,108,152,108],[190,60,210,90,210,130,188,165],[250,112,290,112],[270,92,270,132],[340,60,320,90,320,130,345,165],[355,112,385,112],[370,97,370,127],[430,85,405,85,403,105,425,105,428,125,403,130],[450,60,470,90,470,130,448,165],[120,230,160,230],[120,245,160,245],[200,238,235,238],[260,215,260,265]],photo:''})]);save()}
return m.handle})();
