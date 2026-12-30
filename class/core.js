// 학생 화면과 선생님 화면이 함께 쓰는 것
// 활동 줄 [아이디, 화면, 항목, 초, 조작, 기록 번호]를 읽기 좋게
const readActs=a=>(a||[]).map(([id,w,q,s,o,k])=>({id,w,q,s,at:parseInt(k),o:Object.fromEntries(o.split(' / ').map(x=>/^(.+) (\d+)$/.exec(x)).filter(Boolean).map(m=>[m[1],+m[2]]))}));
const DEMO=/[?&]demo(&|=|$)/.test(location.search);
const $=i=>document.getElementById(i),esc=s=>String(s??'').replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
// 문제 글: {3/4}는 분수, [2]는 거듭제곱
const show=s=>esc(s).replace(/\{(\d+)&#47;(\d+)\}|\{(\d+)\/(\d+)\}/g,(m,a,b,c,d)=>`<span class="fr" role="img" aria-label="${b||d}분의 ${a||c}"><i>${a||c}</i><i>${b||d}</i></span>`).replace(/\[(\d)\]/g,'<sup>$1</sup>');
const PQ={},BK={};for(const b of BOOKS){BK[b.id]=b;b.p.forEach((p,i)=>PQ[p.id]={b,p,n:i+1})}
// 답을 분수로 읽기: -3/4, −0.75, 1 1/2, 못 읽으면 null
const read=s=>{s=String(s).trim().replace(/[−–—]/g,'-').replace(/^\+/,'').replace(/\s*\/\s*/,'/').replace(/^-\s+/,'-');let m;
 const q=(n,d)=>{if(!d)return null;const g=(a,b)=>b?g(b,a%b):a,k=g(Math.abs(n),d)||1;return n/k+(d/k>1?'/'+d/k:'')};
 if(m=/^(-?)(\d{1,7})(?:\.(\d{1,5}))?$/.exec(s)){const d=10**(m[3]||'').length,n=+(m[2]+(m[3]||''));return q(m[1]&&n?-n:n,d)}
 if(m=/^(-?)(?:(\d{1,5})\s+)?(\d{1,6})\/(\d{1,6})$/.exec(s)){const n=(+(m[2]||0))*+m[4]+ +m[3];return q(m[1]&&n?-n:n,+m[4])}
 return null};
const ansText=p=>p.c?p.c[p.a[0]]:p.a.map((x,i)=>{const m=/^(-?)(\d+)\/(\d+)$/.exec(x);let t=m?`${m[1]?'−':''}{${m[2]}/${m[3]}}`:x.replace('-','−');if(m&&/\d\.\d/.test(p.q))t=String(m[2]/m[3]*(m[1]?-1:1)).replace('-','−');return t+(p.f[i]?' '+p.f[i]:'')}).join(' ');
// 문제 하나의 상태: a 한 번에 맞음, b 고쳐서 맞음, x 아직 틀림, '' 안 풂
const MARK={a:'○',b:'△',x:'✕','':''},WORD={a:'한 번에 맞음',b:'고쳐서 맞음',x:'아직 틀림','':'안 풂'};
const state=t=>!t||!t.length?'':t[0].r==='맞음'?'a':t.some(x=>x.r==='맞음')?'b':'x';
const KEYS=`<p class="key"><span>○ 한 번에 맞음</span><span>△ 고쳐서 맞음</span><span>✕ 아직 틀림</span></p>`;
// 기록 줄 [아이디, 문제, 답, 결과, 기록 번호]를 문제별로 묶기
const group=log=>{const o={},s=new Set;for(const [id,q,v,r,k] of [...log].sort((a,b)=>parseInt(a[4])-parseInt(b[4])||a[4].localeCompare(b[4]))){if(!PQ[q]||s.has(id+k))continue;s.add(id+k);((o[id]??={})[q]??=[]).push({v,r,at:parseInt(k)})}return o};
const api=async q=>{if(DEMO)return (await demoServer())(JSON.parse(JSON.stringify(q)));
 const c=new AbortController,t=setTimeout(()=>c.abort(),40000);
 try{const r=await fetch(API,{method:'POST',body:JSON.stringify(q),signal:c.signal});if(!r.ok)throw Error('net');return await r.json()}finally{clearTimeout(t)}};
const ERR={login:'비밀번호가 달라요. 다시 확인해 주세요.',noid:'없는 아이디예요. 선생님께 받은 아이디를 다시 확인해 주세요.',locked:'여러 번 틀려서 잠시 잠겼어요. 10분 뒤에 다시 해 주세요.',off:'지금은 쓸 수 없는 아이디예요. 선생님께 물어보세요.',setup:'구글 시트의 "매쓰런" 메뉴에서 선생님 비밀번호를 먼저 정해 주세요.',auth:'다시 로그인해 주세요.'};
const errText=e=>ERR[e]||'연결이 잘 안 돼요. 잠시 뒤에 다시 해 주세요.';
const jget=k=>{try{return JSON.parse(localStorage.getItem(k))}catch(e){return null}},jset=(k,v)=>{try{v==null?localStorage.removeItem(k):localStorage.setItem(k,JSON.stringify(v))}catch(e){}};
const PRE=DEMO?'mr-demo-':'mr-';
// 손으로 쓴 풀이 그리기. 좌표는 가로 1000 기준
const drawInk=(cv,ink)=>{const r=devicePixelRatio||1,w=cv.clientWidth;if(!w)return;const h=cv.clientHeight;cv.width=w*r;cv.height=h*r;const c=cv.getContext('2d'),k=w*r/1000;c.lineWidth=Math.max(2*r,3.2*k);c.lineCap=c.lineJoin='round';c.strokeStyle='#17213a';
 for(const s of ink||[]){if(!Array.isArray(s))continue;c.beginPath();c.moveTo(s[0]*k,s[1]*k);if(s.length<4)c.lineTo(s[0]*k+.1,s[1]*k);for(let i=2;i<s.length;i+=2)c.lineTo(s[i]*k,s[i+1]*k);c.stroke()}};
const noteData=d=>{try{const o=JSON.parse(d||'{}');return{ink:Array.isArray(o.ink)?o.ink:[],photo:/^data:image\/jpeg;base64,[A-Za-z0-9+/=]+$/.test(o.photo||'')?o.photo:''}}catch(e){return{ink:[],photo:''}}};
