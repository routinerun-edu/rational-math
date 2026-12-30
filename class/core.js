// 학생 화면과 선생님 화면이 함께 쓰는 것
// 활동 줄 [아이디, 화면, 항목, 초, 조작, 기록 번호]를 읽기 좋게
const readActs=a=>(a||[]).map(([id,w,q,s,o,k])=>({id,w,q,s,at:parseInt(k),o:Object.fromEntries(o.split(' / ').map(x=>/^(.+) (\d+)$/.exec(x)).filter(Boolean).map(m=>[m[1],+m[2]]))}));
const DEMO=/[?&]demo(&|=|$)/.test(location.search);
const $=i=>document.getElementById(i),esc=s=>String(s??'').replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
// 문제 글: {3/4}는 분수, [2]는 거듭제곱
const show=s=>esc(s).replace(/\{(\d+)&#47;(\d+)\}|\{(\d+)\/(\d+)\}/g,(m,a,b,c,d)=>`<span class="fr" role="img" aria-label="${b||d}분의 ${a||c}"><i>${a||c}</i><i>${b||d}</i></span>`).replace(/\[(\d)\]/g,'<sup>$1</sup>');
// 학생이 쓴 답 3/4도 분수 모양으로 보여 준다
const showV=v=>show(String(v).replace(/(?<![{\d])(\d+)\s*\/\s*(\d+)/g,'{$1/$2}'));
const BASE=[...BOOKS],PQ0={},BK={},addBook=b=>{BK[b.id]=b;b.p.forEach((p,i)=>PQ0[p.id]={b,p,n:i+1})};BOOKS.forEach(addBook);
// 비슷한 새 문제 x(문제집 차례×1000+몇 번째)-번호 는 처음 찾을 때 그 자리에서 만든다. 선생님과 학생 화면에서 똑같이 만들어진다
const noX=new Set,PQ=new Proxy(PQ0,{get(o,q){const m=!(q in o)&&/^x((\d+)(\d{3}))-\d+$/.exec(q);if(m&&!noX.has(m[1])){const base=BASE[m[2]-1];let v=null;try{v=base&&+m[3]&&VARIANT('x'+m[1],base,+m[3])}catch(e){}if(v){v.title+=' (비슷한 문제)';BOOKS.push(v);addBook(v)}else noX.add(m[1])}return o[q]}});
// 답을 분수로 읽기: -3/4, −0.75, 1 1/2, 못 읽으면 null
const read=s=>{s=String(s).trim().replace(/[−–—]/g,'-').replace(/^\+/,'').replace(/\s*\/\s*/,'/').replace(/^-\s+/,'-');let m;
 const q=(n,d)=>{if(!d)return null;const g=(a,b)=>b?g(b,a%b):a,k=g(Math.abs(n),d)||1;return n/k+(d/k>1?'/'+d/k:'')};
 if(m=/^(-?)(\d{1,7})(?:\.(\d{1,5}))?$/.exec(s)){const d=10**(m[3]||'').length,n=+(m[2]+(m[3]||''));return q(m[1]&&n?-n:n,d)}
 if(m=/^(-?)(?:(\d{1,5})\s+)?(\d{1,6})\/(\d{1,6})$/.exec(s)){const n=(+(m[2]||0))*+m[4]+ +m[3];return q(m[1]&&n?-n:n,+m[4])}
 return null};
const ansText=p=>p.c?p.c[p.a[0]]:p.a.map((x,i)=>{const m=/^(-?)(\d+)\/(\d+)$/.exec(x);let t=m?`${m[1]?'−':''}{${m[2]}/${m[3]}}`:x.replace('-','−');if(m&&/\d\.\d/.test(p.q)&&!/\{/.test(p.q))t=String(m[2]/m[3]*(m[1]?-1:1)).replace('-','−');return t+(p.f[i]?' '+p.f[i]:'')}).join(' ');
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

// ── 달력. 날짜는 '2026-12-31' 글자로 다룬다
const ymd=d=>`${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`,dt=s=>{const [y,m,d]=s.split('-');return new Date(+y,m-1,+d)},plus=(s,n)=>{const d=dt(s);d.setDate(d.getDate()+n);return ymd(d)},today=()=>ymd(new Date);
const WD='일월화수목금토',mdw=s=>{const d=dt(s);return`${d.getMonth()+1}월 ${d.getDate()}일 (${WD[d.getDay()]})`},isDay=s=>/^20\d\d-\d\d-\d\d$/.test(s||'');
// "d1-1~50,m5-3" ↔ ['d1-1', … ]
const unpack=s=>s.split(',').flatMap(x=>{const m=/^([a-z]\d+)-(\d+)(?:~(\d+))?$/.exec(x);if(!m)return[];const o=[];for(let i=+m[2];i<=Math.min(+(m[3]||m[2]),+m[2]+300);i++)o.push(m[1]+'-'+i);return o}).filter(q=>PQ[q]);
const pack=L=>{const o=[];for(const q of L){const [b,n]=q.split('-'),l=o.at(-1);if(l&&l[0]===b&&+n===l[2]+1)l[2]++;else o.push([b,+n,+n])}return o.map(([b,x,y])=>`${b}-${x}${y>x?'~'+y:''}`).join(',')};
// 달력 줄 [아이디, 날짜, 제목, 문제, 번호]. at은 넣은 때이고, 그 뒤에 푼 것만 이 날의 기록으로 센다
const readWork=w=>(w||[]).map(([id,d,t,q,k])=>({id,d,t,q:unpack(q),k,at:parseInt(k)}));
const since=(t,at)=>(t||[]).filter(x=>x.at>=at);
const doneOf=(w,g)=>w.q.filter(q=>'ab'.includes(state(since(g[q],w.at))||'x')).length;
// 한 달 그림. 줄 수를 늘 여섯으로 두어 단추 자리가 바뀌지 않는다. cell(날짜)는 {c,h,off,l}
const month=(ym,cell)=>{const [y,m]=ym.split('-').map(Number),s=ymd(new Date(y,m-1,1-new Date(y,m-1,1).getDay())),T=today();
 return`<div class="calh"><button class="btn" data-mv="-1" aria-label="지난달">◀</button><b>${y}년 ${m}월</b><button class="btn" data-mv="1" aria-label="다음 달">▶</button><button class="btn" data-mv="0">이번 달</button></div><div class="cal">${[...WD].map(w=>`<span class="wd">${w}</span>`).join('')}${Array.from({length:42},(_,i)=>{const d=plus(s,i),x=cell(d)||{};return`<button class="${x.c||''}${d.slice(0,7)===ym?'':' o'}${d===T?' t':''}" data-d8="${d}"${x.off?' disabled':''} aria-label="${mdw(d)}${d===T?' 오늘':''} ${x.l||'문제 없음'}"${x.on?' aria-current="true"':''}><b>${d.slice(8)==='01'?`${+d.slice(5,7)}/1`:+d.slice(8)}</b>${x.h||''}</button>`}).join('')}</div>`};
// 달력 칸에 쓰는 짧은 제목과 문제 수
const brief=t=>t.replace(/의 혼합 계산/g,' 혼합').replace(/의 덧셈과 뺄셈/g,' 덧뺄셈').replace(/유리수의 덧셈/g,'유리수 덧셈').replace(/^\d+일차 /,'').replace(/ \(.*\)$/,''),cnt=(n,N)=>`<span class="num">${n&&n<N?`${n}/${N}`:`${N}<span class="u">문제</span>`}</span>`;
const mvMonth=(ym,n)=>{if(!n)return today().slice(0,7);const [y,m]=ym.split('-').map(Number);return ymd(new Date(y,m-1+n,1)).slice(0,7)};
