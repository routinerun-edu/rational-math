// 선생님 화면의 통계: 푼 양, 걸린 시간, 조작
const dur=s=>s<60?`${Math.round(s)}초`:s<3600?`${Math.floor(s/60)}분${Math.round(s%60)?` ${Math.round(s%60)}초`:''}`:`${Math.floor(s/3600)}시간 ${Math.round(s%3600/60)}분`;
const sumO=L=>{const o={};for(const a of L)for(const k in a.o)o[k]=(o[k]||0)+a.o[k];return o};
const opText=o=>Object.entries(o).sort((a,b)=>b[1]-a[1]).map(([k,n])=>`${esc(k)} ${n}번`).join(', ');
const opsOf=L=>L.length?`<p><b>걸린 시간</b> ${dur(L.reduce((n,a)=>n+a.s,0))}<br><b>조작</b> ${opText(sumO(L))||'없음'}</p>`:'';
const when=t=>new Date(t).toLocaleString('ko-KR',{month:'long',day:'numeric',hour:'numeric',minute:'2-digit'});
const place=a=>a.w==='문제집'&&PQ[a.q]?`${PQ[a.q].b.title} ${PQ[a.q].n}번`:`${a.w}, ${a.q}`;
const recent=L=>L.length?`<div class="sc"><table><thead><tr><th>때</th><th>한 것</th><th>시간</th><th class="hd">조작</th></tr></thead><tbody>${[...L].sort((a,b)=>b.at-a.at).slice(0,60).map(a=>`<tr><td>${when(a.at)}</td><td>${esc(place(a))}</td><td>${dur(a.s)}</td><td class="hd">${opText(a.o)||'-'}</td></tr>`).join('')}</tbody></table></div>`:'<p class="soft">아직 활동 기록이 없어요.</p>';
// 한 학생의 기간 안 숫자
const oneStat=(s,G,A,t0)=>{const g=G[s.id]||{},qs=Object.entries(g).map(([q,t])=>[q,t.filter(x=>x.at>=t0)]).filter(([,t])=>t.length),a=A.filter(x=>x.id===s.id&&x.at>=t0),b=a.filter(x=>x.w==='문제집'),o=sumO(b),sec=b.reduce((n,x)=>n+x.s,0);
 const every=[...Object.values(g).flat().map(x=>x.at),...A.filter(x=>x.id===s.id).map(x=>x.at)];
 return{s,qs,a,b,o,n:qs.length,first:qs.filter(([q])=>state(g[q])==='a').length,ok:qs.filter(([q])=>state(g[q])!=='x').length,sec,timed:new Set(b.map(x=>x.q)).size,lab:a.filter(x=>x.w!=='문제집').reduce((n,x)=>n+x.s,0),last:Math.max(0,...every),quick:b.filter(x=>x.s<=8&&x.o['틀린 답 내기']).length}};
const STATS=(L,G,A,t0)=>L.map(s=>oneStat(s,G,A,t0));
const STATHTML=(X,L,nm,{all,per,G,ACT})=>{
 const T=k=>X.reduce((n,x)=>n+x[k],0),n=T('n'),sec=T('sec'),timed=T('timed'),pct=(a,b)=>b?Math.round(a/b*100)+'%':'-',acts=X.flatMap(x=>x.a),books=X.flatMap(x=>x.b),o=sumO(books),now=Date.now(),DAY=864e5;
 if(!L.length)return'<p style="margin-top:20px">아직 학생이 없어요.</p>';
 const card=(v,t)=>`<div><b>${v}</b>${t}</div>`,cards=`<div class="cards">${all?card(`${X.filter(x=>x.n||x.a.length).length} / ${L.length}명`,'활동한 학생'):''}${card(n,'푼 문제')}${card(dur(sec+T('lab')),'걸린 시간')}${card(timed?dur(sec/timed):'-','한 문제 평균')}${card(pct(T('first'),n),'한 번에 맞음')}${card((o['힌트 보기']||0)+(o['풀이 보기']||0),'힌트와 풀이 본 횟수')}</div>`;
 // 살펴볼 점: 기록에서 바로 셀 수 있는 것만
 const look=[],who=x=>all?`<b>${esc(nm(x.s))}</b>: `:'';for(const x of X){if(!x.last){look.push(who(x)+'아직 시작하지 않았어요.');continue}
  const d=Math.floor((now-x.last)/DAY);if(d>=7)look.push(who(x)+`${d}일 동안 쉬었어요.`);
  if(x.quick>=2)look.push(who(x)+`8초 안에 틀린 답을 낸 문제가 ${x.quick}번 있어요. 문제를 끝까지 읽었는지 봐 주세요.`);
  const bt={};for(const [q] of x.qs){const b=PQ[q].b.id;(bt[b]??=[0,0])[0]++;if(state(G[x.s.id][q])!=='a')bt[b][1]++}const w=Object.entries(bt).filter(([,v])=>v[1]>=3).sort((a,b)=>b[1][1]/b[1][0]-a[1][1]/a[1][0])[0];if(w)look.push(who(x)+`${esc(BK[w[0]].title)}에서 ${w[1][0]}문제 중 ${w[1][1]}문제를 처음에 틀렸어요.`);
  const tq={};for(const a of x.b)tq[a.q]=(tq[a.q]||0)+a.s;const m=Object.entries(tq).sort((a,b)=>b[1]-a[1])[0];if(m&&m[1]>=120&&PQ[m[0]])look.push(who(x)+`가장 오래 걸린 문제는 ${esc(PQ[m[0]].b.title)} ${PQ[m[0]].n}번(${dur(m[1])})이에요.`)}
 // 날마다: 문제 수와 시간은 단위가 달라 그림을 따로 그린다
 const days=per===1?0:per||30,D0=new Date().setHours(0,0,0,0)-(days-1)*DAY,B=Array.from({length:days},(_,i)=>({t:D0+i*DAY,q:new Set,s:0})),at=t=>B[Math.floor((t-D0)/DAY)];
 if(days){X.forEach(x=>x.qs.forEach(([q,t])=>t.forEach(y=>at(y.at)?.q.add(x.s.id+q))));acts.forEach(a=>{const b=at(a.at);if(b)b.s+=a.s})}
 const md=t=>new Date(t).toLocaleDateString('ko-KR',{month:'long',day:'numeric'}),cols=(h,v,f)=>{const V=B.map(v),M=Math.max(1,...V);return`<div><h3>${h}</h3><div class="col">${B.map((b,i)=>`<span title="${md(b.t)}: ${f(V[i])}" aria-label="${md(b.t)} ${f(V[i])}">${days<8&&V[i]?f(V[i]):''}<i style="height:${V[i]?Math.max(3,V[i]/M*100):0}px"></i></span>`).join('')}</div><div class="ax"><span>${md(B[0].t)}</span><span>${md(B[days-1].t)}</span></div></div>`};
 const daily=days?`<div class="two">${cols('날마다 푼 문제',b=>b.q.size,v=>v+'문제')}${cols('날마다 걸린 시간',b=>Math.round(b.s/60),v=>v+'분')}</div>${per?'':'<p class="soft">그림은 최근 30일이에요.</p>'}`:'';
 const table=all?`<h3>학생별</h3><div class="sc"><table><thead><tr><th>이름</th><th>푼 문제</th><th>문제 푼 시간</th><th>한 문제 평균</th><th>한 번에 맞음</th><th class="hd">힌트</th><th class="hd">풀이 보기</th><th class="hd">체험 화면</th></tr></thead><tbody>${X.map(x=>`<tr><td><button class="lk" data-s="${esc(x.s.id)}">${esc(nm(x.s))}</button></td><td>${x.n}</td><td>${x.sec?dur(x.sec):'-'}</td><td>${x.timed?dur(x.sec/x.timed):'-'}</td><td>${pct(x.first,x.n)}</td><td class="hd">${x.o['힌트 보기']||0}</td><td class="hd">${x.o['풀이 보기']||0}</td><td class="hd">${x.lab?dur(x.lab):'-'}</td></tr>`).join('')}</tbody></table></div>`:'';
 const R=BOOKS.map(b=>{let q=0,f=0;for(const x of X)for(const [k] of x.qs)if(PQ[k].b===b){q++;if(state(G[x.s.id][k])==='a')f++}const a=books.filter(x=>PQ[x.q]?.b===b),c=new Set(a.map(x=>x.id+x.q)).size,z=sumO(a);return{b,q,f,c,s:a.reduce((n,x)=>n+x.s,0),h:z['힌트 보기']||0}}).filter(x=>x.q||x.c);
 const bt=R.length?`<h3>문제집별</h3><div class="sc"><table><thead><tr><th>문제집</th><th>푼 문제</th><th>한 문제 평균</th><th>한 번에 맞음</th><th class="hd">힌트</th></tr></thead><tbody>${R.map(r=>`<tr><td>${esc(r.b.grade)} ${esc(r.b.title)}</td><td>${r.q}</td><td>${r.c?dur(r.s/r.c):'-'}</td><td>${pct(r.f,r.q)}</td><td class="hd">${r.h}</td></tr>`).join('')}</tbody></table></div>`:'';
 const E=Object.entries(o).sort((a,b)=>b[1]-a[1]).slice(0,10),M=E[0]?.[1]||1,op=E.length?`<div><h3>문제집에서 한 조작</h3><div class="hb">${E.map(([k,v])=>`<span>${esc(k)}</span><i style="width:${v/M*100}%"></i><span>${v}번</span>`).join('')}</div></div>`:'';
 const lb={};for(const a of acts)if(a.w!=='문제집'){const k=place(a),v=lb[k]??={s:0,ids:new Set,L:[]};v.s+=a.s;v.ids.add(a.id);v.L.push(a)}
 const lab=Object.entries(lb).sort((a,b)=>b[1].s-a[1].s).slice(0,20),lt=lab.length?`<h3>체험 화면에서 한 조작</h3><div class="sc"><table><thead><tr><th>화면</th>${all?'<th>학생</th>':''}<th>시간</th><th>많이 한 조작</th></tr></thead><tbody>${lab.map(([k,v])=>`<tr><td>${esc(k)}</td>${all?`<td>${v.ids.size}명</td>`:''}<td>${dur(v.s)}</td><td>${opText(Object.fromEntries(Object.entries(sumO(v.L)).sort((a,b)=>b[1]-a[1]).slice(0,5)))||'-'}</td></tr>`).join('')}</tbody></table></div>`:'';
 return cards+`<div class="two"><div><h3>살펴볼 점</h3>${look.length?`<ul class="look">${look.slice(0,20).map(x=>`<li>${x}</li>`).join('')}</ul>${look.length>20?`<p class="soft">이 밖에 ${look.length-20}가지가 더 있어요. 학생을 골라 보세요.</p>`:''}`:'<p class="soft">특별히 살펴볼 점이 없어요.</p>'}</div>${op}</div>${daily}${table}${bt}${lt}${all?'':`<h3>최근 활동</h3>${recent(acts)}`}<p class="soft" style="margin-top:20px">걸린 시간은 문제를 열고 맞힐 때까지예요. 다른 창을 보는 시간은 빼고, 가만히 있는 시간은 한 번에 3분까지만 세요.</p>`};
