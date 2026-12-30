// gen.js로 만든 파일이에요. 직접 고치지 마세요. 이미 내준 비슷한 문제가 달라지지 않게, 만드는 법을 바꾸지 마세요.
const VARIANT=(()=>{
// 문제집 문제를 만든다. 사용법: node gen.js > books.js  (씨앗이 고정이라 다시 돌려도 같은 문제가 나온다. 이미 푼 기록과 맞아야 하니 앞 문제의 순서를 바꾸지 말고 뒤에 더할 것)
const ALL=typeof BOOKS==='undefined';
let seed=1,mix32=0;const rnd=()=>{if(mix32){let t=mix32=mix32+0x6D2B79F5|0;t=Math.imul(t^t>>>15,t|1);t^=t+Math.imul(t^t>>>7,t|61);return((t^t>>>14)>>>0)/4294967296}seed=(seed*1103515245+12345)%2147483648;return seed/2147483648};
const R=(a,b)=>a+Math.floor(rnd()*(b-a+1)),pick=a=>a[R(0,a.length-1)],M='−';
const g=(a,b)=>b?g(b,a%b):Math.abs(a);
const Q=(n,d=1)=>{if(d<0){n=-n;d=-d}const k=g(n,d)||1;return{n:n/k,d:d/k}};
const add=(a,b)=>Q(a.n*b.d+b.n*a.d,a.d*b.d),neg=a=>Q(-a.n,a.d),sub=(a,b)=>add(a,neg(b)),mul=(a,b)=>Q(a.n*b.n,a.d*b.d),div=(a,b)=>Q(a.n*b.d,a.d*b.n),abs=a=>Q(Math.abs(a.n),a.d),cmp=(a,b)=>a.n*b.d-b.n*a.d,eq=(a,b)=>!cmp(a,b);
// 크기만 쓰기(분수는 {a/b}, dec면 소수), 부호 붙여 쓰기, 괄호
const mag=(v,dec)=>v.d===1?''+Math.abs(v.n):dec?''+(Math.abs(v.n)/v.d):`{${Math.abs(v.n)}/${v.d}}`;
const S=(v,dec)=>(v.n<0?M:v.n>0?'+':'')+mag(v,dec),N=(v,dec)=>(v.n<0?M:'')+mag(v,dec),P=(v,dec)=>`(${S(v,dec)})`;
const key=v=>v.d===1?''+v.n:v.n+'/'+v.d;
// 숫자 뒤 조사: 끝 숫자를 읽은 소리에 받침이 있으면 앞의 것
const J=(t,y,n)=>{const m=/\{(\d+)/.exec(t.slice(t.lastIndexOf('{')<0?t.length:t.lastIndexOf('{'))),d=(m?m[1]:t.replace(/\D/g,'')).slice(-1);return t+('013678'.includes(d)?y:n)};
const books=[];let B;
const book=(id,grade,unit,title)=>{B={id,grade,unit,title,p:[]};books.push(B);seed=[...id].reduce((s,c)=>s*31+c.charCodeAt(0),7)};
const RUN={},sec=(id,grade,unit,title,f)=>{RUN[id]=f;if(ALL){book(id,grade,unit,title);f()}};
let seen={};
const put=(q,f,a,h,s,w={},c)=>{const k=B.id+q+(c||'');if(seen[k])return false;seen[k]=1;a=[].concat(a).map(String);const o={id:B.id+'-'+(B.p.length+1),q,f:[].concat(f),a,h,s};if(c)o.c=c;for(const x in w)if(x===a.join('|'))delete w[x];if(Object.keys(w).length)o.w=w;B.p.push(o);return true};
const rep=(n,f)=>{let k=0,t=0;while(k<n){if(++t>5000)throw Error('막힘 '+B.id);if(f(k))k++}};
const num=(q,v,h,s,w=[])=>put(q,'',key(v),h,s,Object.fromEntries(w.filter(([x])=>!eq(x,v)).map(([x,m])=>[key(x),m])));
const nz=(a,b)=>{let x;do x=R(a,b);while(!x);return x};
const SG='답의 부호를 다시 봐요. 절댓값이 큰 수의 부호를 따라가요.';

// ───────── 중1

const addS=(a,b,d)=>{const r=add(a,b);if(a.n*b.n>0)return`부호가 같으니까 절댓값을 더하고 같은 부호를 붙여요. ${mag(a,d)} + ${mag(b,d)} = ${mag(r,d)}이므로 답은 ${N(r,d)}입니다.`;if(!r.n)return'절댓값이 같고 부호가 다르니까 답은 0입니다.';const [x,y]=cmp(abs(a),abs(b))>0?[a,b]:[b,a];return`부호가 다르니까 큰 절댓값에서 작은 절댓값을 빼요. ${mag(x,d)} − ${mag(y,d)} = ${mag(r,d)}이고, 절댓값이 큰 ${S(x,d)}의 부호를 붙여 답은 ${N(r,d)}입니다.`};
const addW=(a,b)=>{const r=add(a,b),s=add(abs(a),abs(b));return[[neg(r),a.n*b.n>0?'두 수의 부호가 같으니 그 부호를 그대로 붙여요.':SG],...(a.n*b.n<0?[[s,'부호가 다르면 절댓값을 빼야 해요.'],[neg(s),'부호가 다르면 절댓값을 빼야 해요.']]:[[sub(abs(a),abs(b)),'부호가 같으면 절댓값을 더해야 해요.'],[sub(abs(b),abs(a)),'부호가 같으면 절댓값을 더해야 해요.']])]};
const addP=(a,b,d)=>num(`${P(a,d)} + ${P(b,d)}`,add(a,b),a.n*b.n>0?'두 수의 부호가 같아요. 절댓값을 더해요.':'두 수의 부호가 달라요. 절댓값의 차를 구해요.',addS(a,b,d),addW(a,b));
const subP=(a,b,d)=>{const r=sub(a,b),w=add(a,b);return num(`${P(a,d)} ${M} ${P(b,d)}`,r,'빼기를 더하기로 바꾸고, 빼는 수의 부호를 뒤집어요.',`${P(a,d)} ${M} ${P(b,d)} = ${P(a,d)} + ${P(neg(b),d)}처럼 바꿔요. ${addS(a,neg(b),d)}`,[[w,'괄호 안 부호를 뒤집지 않고 그대로 계산했어요.'],[neg(r),'덧셈으로 바꾼 것은 좋아요. '+(a.n*b.n<0?'두 수의 부호가 같으니 그 부호를 그대로 붙여요.':SG)],[neg(w),'덧셈으로 바꾼 뒤 부호를 다시 확인해요.']])};
const three=(t,ops,d,paren)=>{let r=t[0];const st=[];const conv=t.map((v,i)=>i&&ops[i]===M?neg(v):v);for(let i=1;i<t.length;i++)r=add(r,conv[i]);const pos=conv.filter(v=>v.n>0),ne=conv.filter(v=>v.n<0),sp=pos.reduce(add,Q(0)),sn=ne.reduce(add,Q(0));if(!pos.length||!ne.length)return;let bad=t.reduce(add);
 const q=paren?t.map((v,i)=>(i?` ${ops[i]} `:'')+P(v,d)).join(''):conv.map((v,i)=>i?` ${v.n<0?M:'+'} ${mag(v,d)}`:N(v,d)).join('');
 return num(q,r,paren?'뺄셈을 모두 덧셈으로 바꾼 다음, 양수끼리 음수끼리 모아요.':'숫자 앞의 부호까지 한 덩어리로 보고, 양수끼리 음수끼리 모아요.',`${conv.map(v=>P(v,d)).join(' + ')}처럼 보고 모아요. 양수의 합은 ${S(sp,d)}, 음수의 합은 ${S(sn,d)}이므로 답은 ${N(r,d)}입니다.`,[[neg(r),SG],...(paren&&ops.includes(M)?[[bad,'빼는 수의 부호를 뒤집었는지 확인해요.']]:[])])};



const fr=D=>{const d=pick(D);let n;do n=R(1,2*d-1);while(g(n,d)>1);return Q(n*pick([1,-1]),d)},dc=()=>{let n;do n=nz(-49,49);while(n%10===0);return Q(n,10)};


const mdP=(a,b,o,d)=>{const r=(o==='×'?mul:div)(a,b);if(r.d>60||Math.abs(r.n)>400)return;const same=a.n*b.n>0;return num(`${P(a,d)} ${o} ${P(b,d)}`,r,'부호를 먼저 정하고, 절댓값끼리 계산해요.',`부호가 ${same?'같으니까 +':'다르니까 '+M}예요. ${mag(a,d)} ${o} ${mag(b,d)}${o==='÷'&&b.d>1?` = ${mag(a,d)} × ${mag(Q(b.d,b.n),d)}`:''} = ${mag(r,d)}이므로 답은 ${N(r,d)}입니다.`,[[neg(r),same?'부호가 같은 두 수를 곱하거나 나누면 +예요.':'부호가 다른 두 수를 곱하거나 나누면 '+M+'예요.'],[add(a,b),'더하지 말고 곱하거나 나눠야 해요.'],...(o==='÷'?[[mul(a,b),'나눗셈인데 그대로 곱했어요.']]:[])])};



// ───────── 초3
const hms=t=>[Math.floor(t/3600),Math.floor(t/60)%60,t%60],tx=(t,u=['시','분','초'])=>hms(t).map((x,i)=>x||(!t&&i===2)?x+u[i]:'').filter(Boolean).join(' '),D=['시간','분','초'],T=['시','분','초'];

const HA='초는 초끼리, 분은 분끼리 더해요. 60이 넘으면 앞 단위로 1을 올려요.';
const addT=(q,a,b,F)=>{const r=a+b,A=hms(a),C=hms(b),raw=A.map((x,i)=>x+C[i]);if(raw[0]>12||hms(r)[0]>12)return;const s=[`그대로 더하면 ${raw[0]?raw[0]+F[0]+' ':''}${raw[1]}분 ${raw[2]}초예요.`];if(raw[2]>59)s.push(`${raw[2]}초는 1분 ${raw[2]-60}초니까 1분을 올려요.`);if(raw[1]+(raw[2]>59)>59)s.push(`${raw[1]+(raw[2]>59)}분은 1${'시간'} ${raw[1]+(raw[2]>59)-60}분이니까 1시간을 올려요.`);
 const w={};if(raw[2]>59)w[[raw[0],raw[1],raw[2]-60].join('|')]='초에서 60을 뺐으면 분에 1을 올려야 해요.';w[raw.join('|')]='60이 넘은 자리를 앞 단위로 올려요.';return put(q,F,hms(r),HA,s.join(' ')+` 답은 ${tx(r,F)}입니다.`,w)};
const SC=[['학교 도서관에서 책을 읽기 시작했어요','책을 읽었어요','책 읽기를 끝낸'],['줄넘기를 시작했어요','줄넘기를 했어요','줄넘기를 끝낸'],['그림을 그리기 시작했어요','그림을 그렸어요','그림을 다 그린'],['산책을 나섰어요','산책을 했어요','산책을 마친'],['만화 영화가 시작했어요','만화 영화가 나왔어요','만화 영화가 끝난'],['피아노 연습을 시작했어요','피아노를 쳤어요','연습을 끝낸']];

const subT=(q,a,b,F,h)=>{const r=a-b;if(r<=0)return;const A=hms(a),C=hms(b),bs=A[2]<C[2],bm=A[1]-bs<C[1],s=[];if(bs)s.push(`${A[2]}초에서 ${C[2]}초를 뺄 수 없으니까 1분을 60초로 빌려 ${A[2]+60}초로 만들어요.`);if(bm)s.push(`${bs?'분도':'분이'} 모자라니까 1시간을 60분으로 빌려 ${A[1]-bs+60}분으로 만들어요.`);const raw=A.map((x,i)=>Math.abs(x-C[i])),w={[raw.join('|')]:'큰 수에서 작은 수를 거꾸로 빼지 않았나요? 모자라면 앞 단위에서 60을 빌려요.'};if(bs&&A[1]>C[1])w[[A[0]-C[0],A[1]-C[1],A[2]+60-C[2]].join('|')]='1분을 빌려줬으니 분에서 1을 빼야 해요.';
 return put(q,F,hms(r),h||'모자라면 앞 단위에서 1을 빌려요. 빌린 1은 60이 돼요.',(s.join(' ')||'초, 분, 시를 차례로 빼요.')+` 답은 ${tx(r,F)}입니다.`,w)};

const DAY=86400,H4='낮과 밤을 더하면 24시간이에요. 24시간은 23시간 59분 60초와 같아요.';

const late=(q,base,dif,k,sl,n,u,ap)=>put(q,T,hms(base+(sl?-dif:dif)),sl?'늦어지는 시계는 진짜 시각보다 덜 가요. 늦어진 만큼 빼요.':'빨라지는 시계는 진짜 시각보다 더 가요. 빨라진 만큼 더해요.',`${u}까지 ${k} × ${n} = ${dif}초${dif>=60?`, 곧 ${tx(dif,D)}`:''} ${sl?'늦어져요':'빨라져요'}. ${tx(base)}에서 ${sl?'빼면':'더하면'} ${ap} ${tx(base+(sl?-dif:dif))}입니다.`,{[hms(base+(sl?dif:-dif)).join('|')]:sl?'늦어지는 시계인데 더했어요. 빼야 해요.':'빨라지는 시계인데 뺐어요. 더해야 해요.',[hms(base+(sl?-k:k)).join('|')]:'하나의 몫만 계산했어요. 모두 몇 번인지 곱해요.'});
// 문제집마다 만드는 법. 자리(번호)마다 유형이 정해져 있어, 씨앗만 바꾸면 같은 자리에 비슷한 새 문제가 나온다(variant)
sec('m1','중1','정수와 유리수','절댓값과 수의 크기',()=>{
  rep(5,i=>{const v=i<2?Q(nz(-15,15)):i<4?Q(-R(1,7),R(2,9)):Q(-R(11,49),10),d=i===4;if(i>=2&&v.d===1)return;return num(`${N(v,d)}의 절댓값을 구하세요.`,abs(v),'절댓값은 원점에서 그 수까지의 거리예요.',`원점에서 ${N(v,d)}까지의 거리는 ${mag(v,d)}이므로 답은 ${mag(v,d)}입니다.`,[[neg(abs(v)),'거리는 음수가 될 수 없어요.']])});
  rep(3,()=>{const a=R(3,14);return num(`절댓값이 ${a}인 수는 두 개예요. 그중 작은 수를 쓰세요.`,Q(-a),'원점에서 왼쪽과 오른쪽에 하나씩 있어요.',`절댓값이 ${a}인 수는 +${a}, ${M}${a}이고, 작은 수는 ${M}${a}입니다.`,[[Q(a),'두 수 중 큰 수를 썼어요. 왼쪽에 있는 수가 더 작아요.']])});
  rep(5,i=>{let a=i%2?Q(-R(1,9),R(2,7)):Q(-R(1,12)),b=i%2?Q(-R(1,9),R(2,7)):Q(-R(1,12));if(eq(a,b))return;const l=cmp(a,b)<0,big=cmp(abs(a),abs(b))>0?a:b;return put(`${J(N(a),'과','와')} ${N(b)} 중 어느 수가 더 클까요?`,'',l?1:0,'음수끼리는 절댓값이 작은 쪽이 더 커요.',`절댓값은 ${N(big)} 쪽이 더 커요. 음수는 절댓값이 클수록 작으므로 더 큰 수는 ${N(l?b:a)}입니다.`,{},[N(a),N(b)])});
  rep(4,i=>{const n=R(3,9),u=i%2;return num(`절댓값이 ${n}${u?' 이하인':'보다 작은'} 정수는 모두 몇 개인가요?`,Q(u?2*n+1:2*n-1),'0과 음수도 빠뜨리지 말고 세어 봐요.',`${u?M+n:M+(n-1)}부터 ${u?n:n-1}까지이고 0도 들어가므로 ${u?2*n+1:2*n-1}개입니다.`,[[Q(u?2*n:2*n-2),'0을 빠뜨렸어요. 0의 절댓값은 0이에요.'],[Q(u?n:n-1),'음수도 세어야 해요.'],[Q(u?2*n-1:2*n+1),`"${u?'이하':'보다 작은'}"에 ${J(''+n,'이','가')} 들어가는지 다시 봐요.`]])});
  rep(3,()=>{const a=R(2,12),b=R(2,12);if(a===b)return;return num(`|${M}${a}| + |+${b}|의 값을 구하세요.`,Q(a+b),'절댓값을 먼저 구한 다음 더해요.',`|${M}${a}| = ${a}, |+${b}| = ${b}이므로 ${a} + ${b} = ${a+b}입니다.`,[[Q(b-a),`절댓값 기호 안의 ${M}${a}에서 부호를 떼야 해요.`]])});
});
sec('m2','중1','정수와 유리수','정수의 덧셈',()=>{
  rep(6,()=>{const s=pick([1,-1]);return addP(Q(s*R(2,15)),Q(s*R(2,15)))});
  rep(10,()=>{const s=pick([1,-1]),a=R(2,18),b=R(2,18);return a!==b&&addP(Q(s*a),Q(-s*b))});
  rep(4,()=>three([Q(nz(-12,12)),Q(nz(-12,12)),Q(nz(-12,12))],['','+','+'],0,1));
});
sec('m3','중1','정수와 유리수','정수의 뺄셈',()=>{
  rep(5,()=>subP(Q(R(1,12)),Q(R(2,15))));
  rep(5,()=>subP(Q(-R(1,12)),Q(R(2,12))));
  rep(5,()=>subP(Q(-R(1,14)),Q(-R(2,14))));
  rep(3,()=>subP(Q(R(1,12)),Q(-R(2,12))));
  rep(2,()=>three([Q(nz(-12,12)),Q(nz(-12,12)),Q(nz(-12,12))],['',M,M],0,1));
});
sec('m4','중1','정수와 유리수','분수와 소수의 덧셈, 뺄셈',()=>{
  rep(4,i=>{const d=pick([5,7,9]),a=nz(-d+1,d-1),b=nz(-d+1,d-1),x=Q(a,d),y=Q(b,d);return x.d===d&&y.d===d&&(i%2?subP:addP)(x,y)});
  rep(8,i=>{const a=fr([2,3,4,6]),b=fr([3,4,5,6]);return a.d!==b.d&&(i%2?subP:addP)(a,b)});
  rep(8,i=>(i%2?subP:addP)(dc(),dc(),1));
});
sec('m5','중1','정수와 유리수','덧셈과 뺄셈의 혼합 계산',()=>{
  rep(8,()=>three([Q(nz(-12,12)),Q(nz(-12,12)),Q(nz(-12,12))],['','+','+'],0,0));
  rep(5,()=>three([Q(nz(-12,12)),Q(nz(-12,12)),Q(nz(-12,12))],['',...pick([['+',M],[M,'+']])],0,1));
  rep(4,()=>{const a=fr([2,3]),b=fr([3,6]),c=fr([2,6]);return three([a,b,c],['','+','+'],0,0)});
  rep(3,()=>three([dc(),dc(),dc()],['','+','+'],1,0));
});
sec('m6','중1','정수와 유리수','정수의 곱셈과 나눗셈',()=>{
  rep(6,()=>mdP(Q(nz(-12,12)),Q(nz(-9,9)),'×'));
  rep(6,()=>{const b=nz(-9,9),r=nz(-12,12);return Math.abs(b)>1&&mdP(Q(b*r),Q(b),'÷')});
  rep(5,i=>{const a=R(2,i%2?5:4),n=a===2?R(2,5):a===5?2:R(2,3),out=i%2,p=a**n,r=out?-p:n%2?-p:p;return num(out?`${M}${a}[${n}]`:`(${M}${a})[${n}]`,Q(r),out?'지수는 바로 앞의 수에만 걸려요. 부호는 거듭제곱 밖에 있어요.':'괄호 안의 수를 통째로 여러 번 곱해요.',out?`${J(''+a,'을','를')} ${n}번 곱한 ${p}에 ${M} 부호를 붙여 ${M}${p}입니다.`:`음수를 ${n}번(${n%2?'홀수':'짝수'} 번) 곱하니까 부호는 ${n%2?M:'+'}이고, 답은 ${r<0?M:''}${p}입니다.`,[[Q(-r),out?'괄호가 없으면 '+M+' 부호는 곱해지지 않아요.':'음수를 홀수 번 곱하면 '+M+', 짝수 번 곱하면 +예요.'],[Q(a*n),'밑과 지수를 곱하지 않아요. 같은 수를 여러 번 곱해요.'],[Q(-a*n),'밑과 지수를 곱하지 않아요. 같은 수를 여러 번 곱해요.']])});
  rep(3,()=>{const a=nz(-6,6),b=nz(-6,6),c=nz(-5,5),r=a*b*c,k=[a,b,c].filter(x=>x<0).length;return k>1&&num(`${P(Q(a))} × ${P(Q(b))} × ${P(Q(c))}`,Q(r),'음수가 몇 개인지 세어 부호부터 정해요.',`음수가 ${k}개이니까 부호는 ${k%2?M:'+'}예요. ${Math.abs(a)} × ${Math.abs(b)} × ${Math.abs(c)} = ${Math.abs(r)}이므로 답은 ${r<0?M:''}${Math.abs(r)}입니다.`,[[Q(-r),'음수의 개수를 다시 세어 봐요. 홀수 개면 '+M+'예요.']])});
});
sec('m7','중1','정수와 유리수','유리수의 곱셈과 나눗셈',()=>{
  rep(7,()=>{const a=fr([2,3,4,5]),b=fr([3,4,5,7]);return mdP(a,b,'×')});
  rep(7,()=>{const a=fr([2,3,4,5]),b=fr([3,4,5]);return mdP(a,b,'÷')});
  rep(3,()=>mdP(dc(),Q(nz(-9,9)),'×',1));
  rep(3,()=>{const a=Q(nz(-9,9)),b=fr([2,3,4]),c=Q(nz(-8,8)),r=add(a,mul(b,c)),m=mul(b,c);return Math.abs(c.n)>1&&num(`${P(a)} + ${P(b)} × ${P(c)}`,r,'곱셈을 먼저 하고 덧셈을 해요.',`곱셈부터 하면 ${P(b)} × ${P(c)} = ${N(m)}이고, ${P(a)} + ${P(m)} = ${N(r)}입니다.`,[[mul(add(a,b),c),'앞에서부터 계산했어요. 곱셈이 먼저예요.'],[neg(r),SG],[sub(a,m),'곱셈의 부호를 다시 확인해요.']])});
});
sec('m8','중1','정수와 유리수','생활 속 정수와 유리수',()=>{
  rep(4,()=>{const a=-R(2,12),u=R(5,16),d=R(3,12);return u!==d&&num(`어느 겨울 아침 기온이 ${M}${-a} ℃였어요. 낮에는 아침보다 ${u} ℃ 올랐고, 밤에는 낮보다 ${d} ℃ 내려갔어요. 밤 기온은 몇 ℃인가요?`,Q(a+u-d),'올라가면 더하고, 내려가면 빼요.',`(${M}${-a}) + (+${u}) ${M} (+${d}) = ${N(Q(a+u-d))}이므로 밤 기온은 ${N(Q(a+u-d))} ℃입니다.`,[[Q(-(a+u-d)),SG],[Q(a+u),'낮 기온까지만 구했어요.'],[Q(a+u+d),'내려간 만큼은 빼야 해요.']])});
  rep(4,()=>{const x=nz(-12,12),b=nz(-9,9),wrong=x+b;return Math.abs(b)>1&&num(`어떤 수에서 ${J(P(Q(b)),'을','를')} 빼야 하는데 잘못하여 더했더니 ${J(N(Q(wrong)),'이','가')} 되었어요. 바르게 계산한 답을 구하세요.`,Q(x-b),'먼저 어떤 수를 구한 다음, 바르게 다시 계산해요.',`어떤 수는 ${N(Q(wrong))} ${M} ${P(Q(b))} = ${N(Q(x))}이고, 바르게 계산하면 ${P(Q(x))} ${M} ${P(Q(b))} = ${N(Q(x-b))}입니다.`,[[Q(x),'어떤 수까지만 구했어요. 바르게 한 번 더 빼요.'],[Q(wrong+b),'어떤 수를 구할 때는 더한 것을 되돌려 빼야 해요.']])});
  rep(4,()=>{const a=R(2,6),b=R(3,8),c=R(2,9),d=a+R(0,3),y=R(1,5);return d*5+0&&num(`맞히면 ${5}점을 얻고 틀리면 ${c>5?3:2}점을 잃는 퀴즈에서 ${a+b}문제를 풀어 ${a}문제를 맞혔어요. 나머지는 모두 틀렸다면 점수는 몇 점인가요? (처음 점수는 0점)`,Q(5*a-(c>5?3:2)*b),'얻은 점수와 잃은 점수를 따로 곱셈으로 구해요.',`틀린 문제는 ${b}문제예요. (+5) × ${a} + (${M}${c>5?3:2}) × ${b} = ${5*a} ${M} ${(c>5?3:2)*b} = ${N(Q(5*a-(c>5?3:2)*b))}이므로 ${N(Q(5*a-(c>5?3:2)*b))}점입니다.`,[[Q(5*a),'틀린 문제에서 잃은 점수를 빼야 해요.'],[Q(5*a+(c>5?3:2)*b),'잃은 점수는 음수예요.']])});
  rep(3,()=>{const a=R(5,40)*10,b=R(3,30)*10;return num(`해수면보다 ${a} m 높은 언덕과 해수면보다 ${b} m 낮은 바다 밑이 있어요. 언덕은 바다 밑보다 몇 m 더 높은가요?`,Q(a+b),'해수면을 0으로 놓고 두 높이를 부호로 나타내요.',`언덕은 +${a}, 바다 밑은 ${M}${b}이므로 (+${a}) ${M} (${M}${b}) = ${a+b}(m)입니다.`,[[Q(a-b),'바다 밑의 높이는 음수예요. 음수를 빼면 더하기가 돼요.']])});
});
sec('t1','초3','길이와 시간','분과 초 바꾸기',()=>{
  rep(6,()=>{const m=R(1,9),s=R(1,59);return put(`${m*60+s}초는 몇 분 몇 초인가요?`,['분','초'],[m,s],'60초가 모이면 1분이에요. 60이 몇 번 들어가는지 봐요.',`60 × ${m} = ${m*60}이고 ${s}초가 남으니까 ${m}분 ${s}초입니다.`)});
  rep(6,()=>{const m=R(1,9),s=R(1,59);return put(`${m}분 ${s}초는 몇 초인가요?`,'초',m*60+s,'1분은 60초예요. 분을 먼저 초로 바꿔요.',`${m}분은 60 × ${m} = ${m*60}초니까 ${m*60} + ${s} = ${m*60+s}초입니다.`,{[m*100+s]:'1분은 100초가 아니라 60초예요.',[m+s]:'분을 초로 바꾼 다음 더해요.',[m*60]:`남은 ${s}초도 더해요.`})});
  rep(4,()=>{const h=R(1,5),m=R(1,59);return put(`${h*60+m}분은 몇 시간 몇 분인가요?`,['시간','분'],[h,m],'60분이 모이면 1시간이에요.',`60 × ${h} = ${h*60}이고 ${m}분이 남으니까 ${h}시간 ${m}분입니다.`)});
  rep(4,()=>{const m=R(1,6),s=R(5,55),o=m*60+s+pick([-1,1])*R(3,25),A=m*60+s;return put(`${m}분 ${s}초와 ${o}초 중 어느 쪽이 더 긴가요?`,'',A>o?0:1,'같은 단위로 바꾸어 비교해요.',`${m}분 ${s}초는 ${A}초니까 ${A>o?`${m}분 ${s}초`:`${o}초`}가 더 깁니다.`,{},[`${m}분 ${s}초`,`${o}초`])});
});
sec('t2','초3','길이와 시간','시간의 덧셈',()=>{
  rep(10,i=>{const a=R(1,9)*3600+R(5,59)*60+R(5,59),b=(i>5?R(1,2)*3600:0)+R(8,55)*60+R(5,55);return addT(`${tx(a)} + ${tx(b,D)}`,a,b,T)});
  rep(10,()=>{const a=R(1,9)*3600+R(10,59)*60+R(5,59),b=R(12,58)*60+R(5,55),c=pick(SC);return addT(`오후 ${tx(a)}에 ${c[0]}. ${tx(b,D)} 동안 ${c[1]}. ${c[2]} 시각은 오후 몇 시 몇 분 몇 초인가요?`,a,b,T)});
});
sec('t3','초3','길이와 시간','시간의 뺄셈',()=>{
  rep(8,i=>{const a=R(4,12)*3600+R(0,58)*60+R(0,58),b=R(1,3)*3600+R(5,59)*60+R(5,59);return i%2?subT(`${tx(a)} − ${tx(b,D)}`,a,b,T):subT(`${tx(a,D)} − ${tx(b,D)}`,a,b,D)});
  rep(6,()=>{const a=R(3,11)*3600+R(0,58)*60+R(0,58),b=R(12,59)*60+R(5,59),c=pick(SC);return subT(`${tx(b,D)} 동안 ${c[1]}. ${c[2]} 시각이 오후 ${tx(a)}라면 시작한 시각은 오후 몇 시 몇 분 몇 초인가요?`,a,b,T,'끝난 시각에서 걸린 시간을 거꾸로 빼요.')});
  rep(6,()=>{const a=R(1,8)*3600+R(5,59)*60+R(5,59),d=R(1,2)*3600+R(3,50)*60+R(5,55),e=a+d;if(e>12*3600)return;const c=pick(SC);return subT(`오후 ${tx(a)}에 ${c[0]}. ${c[2]} 시각은 오후 ${tx(e)}였어요. 걸린 시간은 몇 시간 몇 분 몇 초인가요?`,e,a,D,'끝난 시각에서 시작한 시각을 빼면 걸린 시간이에요.')});
});
sec('t4','초3','길이와 시간','낮과 밤의 길이',()=>{
  rep(6,i=>{const d=R(9,14)*3600+R(5,58)*60+R(5,58),n=i%2;return put(`어느 날 ${n?'밤':'낮'}의 길이가 ${tx(d,D)}였어요. ${n?'낮':'밤'}의 길이는 몇 시간 몇 분 몇 초인가요?`,D,hms(DAY-d),H4,`24시간을 23시간 59분 60초로 바꾸고 ${tx(d,D)}를 빼면 ${tx(DAY-d,D)}입니다.`,{[[24-hms(d)[0],60-hms(d)[1],60-hms(d)[2]].join('|')]:'분과 초로 60씩 빌려준 만큼 앞 단위에서 빼야 해요.'})});
  rep(5,()=>{const r=R(5,7)*3600+R(2,58)*60+R(5,58),s=R(17,19)*3600+R(2,58)*60+R(5,58),d=s-r;return put(`해가 오전 ${tx(r)}에 뜨고 오후 ${tx(s-43200)}에 졌어요. 낮의 길이는 몇 시간 몇 분 몇 초인가요?`,D,hms(d),'오후 시각에 12를 더하면 한 번에 뺄 수 있어요.',`오후 ${tx(s-43200)}는 ${tx(s)}와 같으니까 ${tx(s)} − ${tx(r)} = ${tx(d,D)}입니다.`)});
  rep(5,()=>{const d=R(9,14)*3600+R(5,58)*60+R(5,58),n=DAY-d,x=Math.abs(d-n);if(x<3600)return;return put(`어느 날 낮의 길이가 ${tx(d,D)}였어요. 낮과 밤 중 긴 쪽은 짧은 쪽보다 몇 시간 몇 분 몇 초 더 긴가요?`,D,hms(x),'먼저 24시간에서 낮의 길이를 빼서 밤의 길이를 구해요.',`밤은 24시간 − ${tx(d,D)} = ${tx(n,D)}예요. 긴 ${d>n?'낮':'밤'}에서 짧은 쪽을 빼면 ${tx(x,D)}입니다.`,{[hms(n).join('|')]:'밤의 길이까지만 구했어요. 낮과 비교해 한 번 더 빼요.'})});
});
sec('t5','초3','길이와 시간','늦어지는 시계, 빨라지는 시계',()=>{
  rep(9,i=>{const k=R(4,15),a=R(1,5),n=R(3,6),e=(a+n)*3600,sl=i%3!==2;return late(`한 시간에 ${k}초씩 ${sl?'늦어지는':'빨라지는'} 시계를 오후 ${a}시에 정확히 맞추었어요. 오늘 오후 ${a+n}시에 이 시계가 가리키는 시각은 오후 몇 시 몇 분 몇 초인가요?`,e,k*n,k,sl,n,`오후 ${a}시부터 오후 ${a+n}시`,'오후')});
  rep(7,i=>{const k=R(6,25),n=R(3,9),h=R(7,11),sl=i%3!==2;return late(`하루에 ${k}초씩 ${sl?'늦어지는':'빨라지는'} 시계를 오늘 오전 ${h}시에 정확히 맞추었어요. ${n}일 뒤 오전 ${h}시에 이 시계가 가리키는 시각은 오전 몇 시 몇 분 몇 초인가요?`,h*3600,k*n,k,sl,n,`${n}일 뒤`,'오전')});
});
sec('t6','초3','길이와 시간','길이의 단위와 계산',()=>{
  rep(3,()=>{const c=R(2,30),m=R(1,9);return put(`${c} cm ${m} mm는 몇 mm인가요?`,'mm',c*10+m,'1 cm는 10 mm예요.',`${c} cm는 ${c*10} mm니까 ${c*10} + ${m} = ${c*10+m}(mm)입니다.`,{[c*100+m]:'1 cm는 100 mm가 아니라 10 mm예요.',[c+m]:'cm를 mm로 바꾼 다음 더해요.'})});
  rep(2,()=>{const c=R(5,40),m=R(1,9);return put(`${c*10+m} mm는 몇 cm 몇 mm인가요?`,['cm','mm'],[c,m],'10 mm가 모이면 1 cm예요.',`${c*10} mm는 ${c} cm니까 ${c} cm ${m} mm입니다.`)});
  rep(3,()=>{const k=R(1,9),m=pick([R(1,99),R(100,999)]);return put(`${k} km ${m} m는 몇 m인가요?`,'m',k*1000+m,'1 km는 1000 m예요.',`${k} km는 ${k*1000} m니까 ${k*1000} + ${m} = ${k*1000+m}(m)입니다.`,{[k*100+m]:'1 km는 100 m가 아니라 1000 m예요.',[''+k+m]:'숫자를 이어 붙이지 말고 1000 m씩으로 바꿔 더해요.'})});
  rep(2,()=>{const k=R(1,9),m=R(5,990);return put(`${k*1000+m} m는 몇 km 몇 m인가요?`,['km','m'],[k,m],'1000 m가 모이면 1 km예요.',`${k*1000} m는 ${k} km니까 ${k} km ${m} m입니다.`)});
  rep(5,i=>{const u=i%2?1000:10,F=i%2?['km','m']:['cm','mm'],hi=i%2?999:9,a=R(2,20),b=R(1,12),x=R(hi/2|0,hi),y=R(hi/2|0,hi),t=a*u+x+b*u+y;return x+y>=u&&put(`${a} ${F[0]} ${x} ${F[1]} + ${b} ${F[0]} ${y} ${F[1]}`,F,[Math.floor(t/u),t%u],`${F[1]}끼리 더해서 ${J(''+u,'이','가')} 넘으면 1 ${F[0]}를 올려요.`,`${x} + ${y} = ${x+y}이고 ${u} ${F[1]}는 1 ${F[0]}니까 올려요. 답은 ${Math.floor(t/u)} ${F[0]} ${t%u} ${F[1]}입니다.`,{[[a+b,(x+y)%u].join('|')]:`올린 1 ${F[0]}를 더하지 않았어요.`,[[a+b,x+y].join('|')]:`${u} ${F[1]}가 넘었으니 1 ${F[0]}로 올려요.`})});
  rep(5,i=>{const u=i%2?1000:10,F=i%2?['km','m']:['cm','mm'],hi=i%2?999:9,a=R(8,25),b=R(1,6),x=R(1,hi/2|0),y=R((hi/2|0)+1,hi),t=a*u+x-b*u-y;return put(`${a} ${F[0]} ${x} ${F[1]} − ${b} ${F[0]} ${y} ${F[1]}`,F,[Math.floor(t/u),t%u],`모자라면 1 ${F[0]}를 ${u} ${F[1]}로 빌려요.`,`${x}에서 ${J(''+y,'을','를')} 뺄 수 없으니까 1 ${F[0]}를 빌려 ${x+u} − ${y} = ${x+u-y}이고, ${a-1} − ${b} = ${J(''+(a-1-b),'이에요','예요')}. 답은 ${a-1-b} ${F[0]} ${x+u-y} ${F[1]}입니다.`,{[[a-b,y-x].join('|')]:'큰 수에서 작은 수를 거꾸로 뺐어요. 앞 단위에서 빌려요.',[[a-b,x+u-y].join('|')]:`빌려준 1 ${F[0]}를 빼지 않았어요.`})});
});
sec('t7','초3','길이와 시간','걸음으로 길이 구하기',()=>{
  rep(5,()=>{const n=pick([2,4,5]),s=100/n,m=R(4,24);return put(`한 걸음이 ${s} cm인 학생이 복도 끝에서 끝까지 ${n*m}걸음을 걸었어요. 복도의 길이는 몇 m인가요?`,'m',m,'몇 걸음이면 100 cm, 곧 1 m가 되는지 먼저 찾아요.',`${s} cm씩 ${n}걸음이면 100 cm, 곧 1 m예요. ${n*m} ÷ ${n} = ${m}이니까 ${m} m입니다.`,{[s*n*m]:'cm로 구한 값이에요. 100 cm를 1 m로 바꿔요.'})});
  rep(4,()=>{const n=pick([2,4,5]),s=100/n,m=R(5,30);return put(`한 걸음이 ${s} cm인 학생이 ${m} m를 걸으려면 모두 몇 걸음을 걸어야 하나요?`,'걸음',n*m,'1 m를 걷는 데 몇 걸음이 필요한지 먼저 찾아요.',`1 m는 100 cm니까 ${n}걸음이 필요해요. ${n} × ${m} = ${n*m}(걸음)입니다.`,{[m]:'한 걸음이 1 m가 아니에요.',[s*m]:'한 걸음 길이를 곱하지 말고 1 m에 필요한 걸음 수를 곱해요.'})});
  rep(3,()=>{const s=pick([50,25]),n=100/s,a=R(3,9)*n,b=R(2,8)*n,t=(a+b)/n;return a!==b&&put(`한 걸음이 ${s} cm인 학생이 집에서 문구점까지 ${a}걸음, 문구점에서 놀이터까지 ${b}걸음을 걸었어요. 걸은 거리는 모두 몇 m인가요?`,'m',t,'걸음 수를 먼저 모두 더해요.',`모두 ${a} + ${b} = ${a+b}걸음이에요. ${n}걸음이 1 m니까 ${a+b} ÷ ${n} = ${t}(m)입니다.`,{[a/n]:'문구점까지만 구했어요.',[s*(a+b)]:'cm로 구한 값이에요. m로 바꿔요.'})});
});
// ───────── 문제은행: 매일 50문제 × 10일 (d1~d10). k는 유형 번호(TYPES0)
const TYPES0=['정수의 덧셈','정수의 뺄셈','괄호 없는 두 정수','정수 세 수, 네 수의 혼합 계산','분수의 덧셈과 뺄셈','소수의 덧셈과 뺄셈','괄호 없는 두 분수','유리수 세 수의 혼합 계산','유리수 네 수의 혼합 계산','시험에 잘 나오는 유형','부호가 같은 유리수의 덧셈','괄호가 생략된 덧셈과 뺄셈','부호가 다른 유리수의 혼합 계산'];
let used=new Set(books.flatMap(b=>b.p.map(p=>p.q)));
// 올려 주신 교재에 있던 식은 피한다
const TB=['4 − 7','5 − 13','−6 − 14','−{1/6} − {5/4}','−{5/3} + {7/12}','{9/5} − {9/4}','−2 + 8 − 10','3 − 7 + 9','2 − 9 − 15','−6 + 10 − 13','−{9/5} + {3/2} − {7/10}','{9/4} − {5/8} − {17/16}','−7 + 8','4 − 8','−5 − 5','−9 + 21','13 − 17','−6 − 18','−{7/15} − {5/6}','−{14/9} + {7/4}','−{8/7} + {3/14}','{5/12} − {4/15}','−{5/8} + {9/10}','{5/6} − {5/4}','−10 + 6 + 7','−12 + 7 − 9','−3 − 11 + 7','7 − 11 − 6 + 12','10 − 5 − 13 + 2','−4 − 14 + 9 + 5','−{9/8} − {5/4} + {7/8}','−{4/9} + {7/6} + {2/3}','−{3/2} + {5/6} + {3/8}','{3/5} + 2 + {9/4} − 5','5 − {10/3} − 3 + {1/6}','7 − {8/3} + {7/4} − 6','−0.9 + {3/2} + 1.2 − {4/5}','4 − 6 − 5 + 8','(+{3/5}) + (+{1/4})','(+{2/3}) + (+{2/7})','(+{1/6}) + (+{2/9})','(+2.6) + (+{2/5})','(+{3/8}) + (+0.3)','(+1.7) + (+4.9)','(−{7/8}) + (−{1/4})','(−{4/9}) + (−{2/15})','(−{5/12}) + (−{3/8})','(−{5/2}) + (−0.4)','(−1.1) + (−{1/6})','(−6.7) + (−17.9)','−{3/7} − {5/3} + {4/7} + {1/3}'];for(const x of TB)used.add(x);
let KIND=0;
const fresh=(q,f)=>{if(used.has(q))return false;const r=f();if(r){used.add(q);B.p.at(-1).k=KIND}return r};
// 먼저 적은 안내가 이긴다
const nq=(q,v,h,s,w)=>fresh(q,()=>v.d<=72&&Math.abs(v.n/v.d)<100&&num(q,v,h,s,w.slice().reverse()));
const kp=(f)=>(a,b,d)=>{const o=f===addP?'+':M,q=`${P(a,d)} ${o} ${P(b,d)}`,r=(f===addP?add:sub)(a,b);return r.d<=72&&fresh(q,()=>f(a,b,d))};
const aP=kp(addP),sP=kp(subP);
// 항 {v,d}: d면 소수로 쓴다
const I=v=>({v:Q(v)}),F=v=>({v}),C=v=>({v,d:1});
const line=t=>t.map((x,i)=>i?` ${x.v.n<0?M:'+'} ${mag(x.v,x.d)}`:N(x.v,x.d)).join('');
const tot=t=>t.reduce((r,x)=>add(r,x.v),Q(0));
const sumLine=(L)=>L.length>1?`${line(L)} = ${N(tot(L),L.every(x=>x.d)&&1)}`:N(L[0].v,L[0].d);
const slipW=t=>t.map((x,i)=>[sub(tot(t),mul(x.v,Q(2))),i?`${mag(x.v,x.d)} 앞의 부호 ${x.v.n<0?M:'+'}를 다시 봐요. 부호까지 한 덩어리예요.`:`맨 앞 수 ${N(x.v,x.d)}의 부호를 다시 봐요.`]);
const fracW=t=>{const L=t.filter(x=>x.v.d>1&&!x.d);if(L.length<2||L.length<t.length)return[];const n=L.reduce((s,x)=>s+x.v.n,0),d=L.reduce((s,x)=>s+x.v.d,0);return[[Q(n,d),'분모끼리 더하면 안 돼요. 먼저 통분해요.']]};
// 괄호 없는 식. 모으는 방법: 정수끼리, 분모가 같은 분수끼리, 아니면 양수와 음수
const how=t=>{const r=tot(t),dd=t.every(x=>x.d)&&1;
 if(t.some(x=>x.d)&&!dd){const u=t.map(x=>F(x.v));return[`소수와 분수가 섞여 있으면 소수를 분수로 고쳐요.`,`소수를 분수로 고치면 ${line(u)}이에요. ${how(u)[1]}`]}
 if(t.length===2){const [a,b]=t.map(x=>x.v),D=a.d*b.d/g(a.d,b.d),com=!dd&&a.d!==b.d?`통분하면 ${[a,b].map((v,i)=>(i?` ${v.n<0?M:'+'} `:v.n<0?M:'')+`{${Math.abs(v.n)*D/v.d}/${D}}`).join('')}이에요. `:'';return[a.n*b.n>0?'두 수의 부호가 같아요. 절댓값을 더하고 그 부호를 붙여요.':'두 수의 부호가 달라요. 절댓값의 차에 절댓값이 큰 수의 부호를 붙여요.',`${P(a,dd)} + ${P(b,dd)}로 볼 수 있어요. ${com}${addS(a,b,dd)}`]}
 const G={};if(!dd)for(const x of t)(G[x.v.d]??=[]).push(x);const gs=Object.values(G);
 if(!dd&&gs.length>1&&gs.length<t.length){const part=gs.map(L=>F(tot(L))).filter(x=>x.v.n),ints=G[1]?.length>1,same=gs.some(L=>L.length>1&&L[0].v.d>1);
  return[ints&&same?'정수끼리, 분모가 같은 분수끼리 모아요.':ints?'정수끼리 먼저 모으고, 분수는 분수끼리 모아요.':'분모가 같은 분수끼리 먼저 모아요.',`${gs.filter(L=>L.length>1).map(sumLine).join(', ')}이에요. ${part.length>1?`이제 ${line(part)} = ${N(r)}`:`그래서 ${N(r)}`}이므로 답은 ${N(r)}입니다.`]}
 const p=t.filter(x=>x.v.n>0),m=t.filter(x=>x.v.n<0);if(!p.length||!m.length)return['모두 같은 부호예요. 절댓값을 모두 더하고 그 부호를 붙여요.',`${t.map(x=>mag(x.v,x.d)).join(' + ')} = ${mag(r,dd)}이고 부호가 모두 ${r.n<0?M:'+'}이므로 답은 ${N(r,dd)}입니다.`];
 return['양수는 양수끼리, 음수는 음수끼리 모아요.',`양수끼리 모으면 ${S(tot(p),dd)}, 음수끼리 모으면 ${S(tot(m),dd)}이에요. ${N(tot(p),dd)} ${M} ${mag(tot(m),dd)} = ${N(r,dd)}이므로 답은 ${N(r,dd)}입니다.`]};
const PJ=L=>L.map(v=>P(v)).join(' + ');
const steps=t=>{const L=t.map(x=>x.v),o=[`${line(t)}`,`= ${PJ(L)}  괄호를 넣어 덧셈으로 써요.`];let now=PJ(L);const go=(M2,m)=>{const x=PJ(M2);if(x!==now){now=x;o.push(`= ${x}  ${m}`)}};
 const ne=L.filter(v=>v.n<0),po=L.filter(v=>v.n>0);if(!ne.length||!po.length)return null;const sn=ne.reduce(add),sp=po.reduce(add);let A=[],put1=0;for(const v of L){if(v.n>0)A.push(v);else if(!put1){A.push(sn);put1=1}}
 go(A,'음수끼리 모아요.');go([...po,sn],'양수를 나란히 놓아요.');go([sp,sn],'양수끼리 모아요.');o.push(`= ${S(add(sp,sn))}`);return o.join('\n')};
const flat=t=>{let [h,s]=how(t),r=tot(t);if(t.length>2&&t.every(x=>x.v.d===1)){s=steps(t)||s;h=`수 앞의 기호를 그 수의 부호로 보고 괄호를 넣어요. ${PJ(t.map(x=>x.v))}로 바꾼 다음 음수끼리 모아요.`}return nq(line(t),r,h,s,[...slipW(t),...fracW(t),[neg(r),t.length===2&&t[0].v.n*t[1].v.n>0?'두 수의 부호가 같으니 그 부호를 그대로 붙여요.':SG]])};
// 괄호와 기호가 있는 세 수, 네 수
const par=(t,ops)=>{const u=t.map((x,i)=>i&&ops[i]===M?{...x,v:neg(x.v)}:x),r=tot(u),q=t.map((x,i)=>(i?` ${ops[i]} `:'')+P(x.v,x.d)).join('');
 const m=ops.includes(M);return nq(q,r,m?'뺄셈은 덧셈으로 바꾸고 빼는 수의 부호를 뒤집어요. 그다음 모아서 계산해요.':how(u)[0],`${m?u.map(x=>P(x.v,x.d)).join(' + ')+'로 바꿔요. ':''}${how(u)[1]}`,[...t.map((x,i)=>i&&ops[i]===M?[add(r,mul(x.v,Q(2))),`${P(x.v,x.d)}를 뺄 때 부호를 뒤집었는지 봐요.`]:0).filter(Boolean),[tot(t),'빼는 수의 부호를 모두 뒤집어야 해요.'],...fracW(u),[neg(r),SG]])};
const iv=(n=15)=>I(nz(-n,n)),fv=D=>F(fr(D)),cv=()=>C(dc()),mixOps=n=>{const o=['',...Array.from({length:n-1},()=>pick(['+',M]))];return o.includes(M)&&o.includes('+')?o:mixOps(n)};
const ok4=t=>{const p=t.filter(x=>x.v.n>0).length;return p&&p<t.length};
const E={
 addSame:()=>{const s=pick([1,-1]);return aP(Q(s*R(3,28)),Q(s*R(3,28)))},
 addDiff:()=>{const s=pick([1,-1]),a=R(3,30),b=R(3,30);return a!==b&&aP(Q(s*a),Q(-s*b))},
 add3:()=>par([iv(),iv(),iv()],['','+','+']),
 subPP:()=>sP(Q(R(2,20)),Q(R(3,25))),subNP:()=>sP(Q(-R(2,20)),Q(R(2,20))),subNN:()=>sP(Q(-R(2,24)),Q(-R(2,24))),subPN:()=>sP(Q(R(2,20)),Q(-R(2,20))),
 sub3:()=>par([iv(),iv(),iv()],['',M,M]),
 conv:()=>{const a=nz(-15,15),b=nz(-15,15),q=`${line([I(a),I(b)])}`;if(Math.abs(a)<2||Math.abs(b)<2||a===b||a===-b)return;const right=`${P(Q(a))} + ${P(Q(b))}`,o=[right,`${P(Q(a))} + ${P(Q(-b))}`,`${P(Q(-a))} + ${P(Q(b))}`].map(x=>[rnd(),x]).sort((x,y)=>x[0]-y[0]).map(x=>x[1]);
  const t=`${q}의 부호를 괄호 안에 넣어 덧셈으로 쓴 것을 고르세요.`;return fresh(t,()=>put(t,'',o.indexOf(right),'숫자 바로 앞의 기호를 그 수의 부호로 봐요.',`${q}에서 앞의 수는 ${S(Q(a))}, 뒤의 수는 ${S(Q(b))}이므로 ${right}입니다. 계산하면 ${N(Q(a+b))}이에요.`,{},o))},
 flat2:()=>{const t=[iv(25),iv(25)];return Math.abs(t[0].v.n)>1&&Math.abs(t[1].v.n)>1&&!(t[0].v.n>0&&t[1].v.n>0)&&flat(t)},
 par3:()=>par([iv(),iv(),iv()],mixOps(3)),
 flat3:()=>{const t=[iv(18),iv(18),iv(18)];return ok4(t)&&flat(t)},
 flat4:()=>{const t=[iv(18),iv(18),iv(18),iv(18)];return ok4(t)&&flat(t)},
 frSame:()=>{const d=pick([5,7,9,11]),a=nz(-2*d+1,2*d-1),b=nz(-2*d+1,2*d-1),x=Q(a,d),y=Q(b,d);return x.d===d&&y.d===d&&pick([aP,sP])(x,y)},
 frAdd:()=>{const a=fr([2,3,4,5,6,8]),b=fr([3,4,6,8,9,10,12]);return a.d!==b.d&&aP(a,b)},
 frSub:()=>{const a=fr([2,3,4,5,6,8]),b=fr([3,4,6,8,9,10,12]);return a.d!==b.d&&sP(a,b)},
 dcP:()=>pick([aP,sP])(dc(),dc(),1),
 dcF:()=>{const t=[cv(),cv()];return!(t[0].v.n>0&&t[1].v.n>0)&&flat(t)},
 frF:()=>{const t=[fv([2,3,4,5,6,8,9]),fv([3,4,5,6,8,10,12])];return t[0].v.d!==t[1].v.d&&!(t[0].v.n>0&&t[1].v.n>0)&&flat(t)},
 fr3:()=>{const d=pick([[2,3,6],[2,4,8],[3,4,6,12],[2,5,10],[3,9],[4,8]]),t=[fv(d),fv(d),fv(d)];return ok4(t)&&new Set(t.map(x=>x.v.d)).size>1&&flat(t)},
 frP3:()=>{const d=pick([[2,3,6],[2,4,8],[3,4,6],[2,5,10],[3,9]]);const t=[fv(d),fv(d),fv(d)];return new Set(t.map(x=>x.v.d)).size>1&&par(t,mixOps(3))},
 dc3:()=>{const t=[cv(),cv(),cv()];return ok4(t)&&flat(t)},
 if3:()=>{const d=pick([[2,3],[3,4],[2,5],[3,6],[4,8]]),t=[iv(9),fv(d),fv(d)].map(x=>[rnd(),x]).sort((a,b)=>a[0]-b[0]).map(x=>x[1]);return ok4(t)&&flat(t)},
 if4:()=>{const d=pick([[2,3],[3,4],[2,5],[3,6],[4,8],[2,7]]),a=[iv(9),iv(9)],b=[fv(d),fv(d)],t=pick([[a[0],b[0],a[1],b[1]],[b[0],a[0],b[1],a[1]],[a[0],b[0],b[1],a[1]]]);return ok4(t)&&flat(t)},
 df2:()=>{const t=[C(Q(nz(-29,29),10)),fv([2,4,5])];return t[0].v.d>1&&!(t[0].v.n>0&&t[1].v.n>0)&&flat(rnd()<.5?t:t.reverse())},
 df3:()=>{const t=[C(Q(nz(-29,29),10)),fv([2,5]),C(Q(nz(-29,29),10))];return t[0].v.d>1&&t[2].v.d>1&&ok4(t)&&flat(t)},
 df4:()=>{const t=[C(Q(nz(-29,29),10)),fv([2,5]),C(Q(nz(-29,29),10)),fv([2,5])];return t[0].v.d>1&&t[2].v.d>1&&ok4(t)&&flat(t)},
};
const kind={addSame:0,addDiff:0,add3:0,subPP:1,subNP:1,subNN:1,subPN:1,sub3:1,conv:2,flat2:2,par3:3,flat3:3,flat4:3,frSame:4,frAdd:4,frSub:4,dcP:5,dcF:5,frF:6,fr3:7,frP3:7,dc3:7,if3:7,if4:8,df2:7,df3:7,df4:8};
kind.df2=6;
// 시험 유형. lv: 0 괄호 있는 두 정수, 1 괄호 없는 두 정수, 2 정수 여러 수, 3 두 분수, 4 여러 유리수
const mk=lv=>{const c=()=>{if(lv===0){const a=Q(nz(-15,15)),b=Q(nz(-15,15)),o=pick(['+',M]);return[`${P(a)} ${o} ${P(b)}`,(o==='+'?add:sub)(a,b)]}
 const t=lv===1?[iv(20),iv(20)]:lv===2?Array.from({length:R(3,4)},()=>iv(12)):lv===3?[fv([2,3,4,6]),fv([3,4,6,8])]:rnd()<.5?[iv(6),fv([2,3]),fv([2,6])]:[fv([2,4]),fv([4,8]),fv([2,8])];return[line(t),tot(t)]};return c()};
const five=lv=>{const o=[];let t=0;while(o.length<5&&t++<200){const x=mk(lv);if(x[1].d<=24&&!o.some(y=>eq(y[1],x[1])||y[0]===x[0]))o.push(x)}return o};
const exam=[
 lv=>{const o=five(lv),s=rnd()<.5,b=o.reduce((a,x)=>(s?cmp(x[1],a[1])<0:cmp(x[1],a[1])>0)?x:a),q=`계산 결과가 가장 ${s?'작은':'큰'} 것을 고르세요.`;return put(q,'',o.indexOf(b),'다섯 식을 차례로 계산한 다음 크기를 견주어요.',`차례로 계산하면 ${o.map(x=>N(x[1])).join(', ')}이에요. 가장 ${s?'작은':'큰'} 수는 ${N(b[1])}이므로 답은 ${b[0]}입니다.`,{},o.map(x=>x[0]))},
 lv=>{const o=five(lv),i=R(0,4),e=o[i],w=rnd()<.6&&e[1].n?neg(e[1]):add(e[1],Q(pick([2,-2])));return put('계산이 옳지 않은 것을 고르세요.','',i,'부호가 바르게 붙었는지 먼저 살펴봐요.',`${e[0]} = ${N(e[1])}이므로 옳지 않은 것은 ${e[0]} = ${N(w)}입니다.`,{},o.map((x,j)=>`${x[0]} = ${N(j===i?w:x[1])}`))},
 lv=>{const v=lv>2?Q(nz(-7,7),pick([2,3,4])):Q(nz(-9,9)),o=[];let t=0;while(o.length<4&&t++<9000){const x=lv<3?(()=>{const a=nz(-14,14);const b=v.n-a;if(!b)return;return lv?[line([I(a),I(b)]),v]:rnd()<.5?[`${P(Q(a))} + ${P(Q(b))}`,v]:[`${P(Q(a))} ${M} ${P(Q(-b))}`,v]})():(()=>{const a=fr([2,3,4,6]),b=sub(v,a);if(!b.n||b.d>12||Math.abs(b.n)>19)return;return[line([F(a),F(b)]),v]})();if(x&&!o.some(y=>y[0]===x[0]))o.push(x)}if(o.length<4)return;let e;do e=mk(lv<2?lv:lv<3?1:3);while(eq(e[1],v)||e[1].d>24);const i=R(0,4);o.splice(i,0,e);return put('계산 결과가 나머지 넷과 다른 것을 고르세요.','',i,'하나씩 계산해서 같은 값끼리 묶어요.',`${e[0]} = ${N(e[1])}이고, 나머지 넷은 모두 ${N(v)}이에요. 답은 ${e[0]}입니다.`,{},o.map(x=>x[0]))},
 lv=>{const a=lv<3?Q(nz(-12,12)):fr([2,3,4]),r=lv<3?Q(nz(-12,12)):fr([2,3,6]),p=rnd()<.5,x=p?sub(r,a):sub(a,r);if(!x.n||x.d>24)return;const q=`□ 안에 알맞은 수를 구하세요. ${P(a)} ${p?'+':M} □ = ${N(r)}`;return nq(q,x,p?'더한 수를 찾을 때는 결과에서 처음 수를 빼요.':'뺀 수를 찾을 때는 처음 수에서 결과를 빼요.',`□ = ${p?`${P(r)} ${M} ${P(a)}`:`${P(a)} ${M} ${P(r)}`} = ${N(x)}입니다. ${P(a)} ${p?'+':M} ${P(x)} = ${N(r)}으로 확인할 수 있어요.`,[[neg(x),'빼는 순서나 부호를 다시 봐요. 구한 수를 □에 넣어 확인해 봐요.'],[add(a,r),'두 수를 더하지 말고 빼야 해요.']])},
 lv=>{const n=lv<3?3:2,f=()=>lv<3?Array.from({length:n},()=>iv(14)):[fv([2,3,4]),fv([2,4,6])],a=f(),b=f(),A=tot(a),Z=tot(b),x=sub(Z,A);if(!A.n||!Z.n||!x.n||x.d>24)return;const q=`a = ${line(a)}, b = ${line(b)}일 때, b ${M} a의 값을 구하세요.`;return nq(q,x,'a와 b를 먼저 따로 계산한 다음, 괄호를 넣어 빼요.',`a = ${N(A)}, b = ${N(Z)}이에요. b ${M} a = ${P(Z)} ${M} ${P(A)} = ${N(x)}입니다.`,[[neg(x),`a ${M} b를 구했어요. b에서 a를 빼요.`],[add(A,Z),'a를 뺄 때 부호를 뒤집어야 해요.'],[A,'a까지만 구했어요.'],[Z,'b까지만 구했어요.']])},
 lv=>{const a=lv<3?Q(nz(-14,14)):fr([2,3,4]),b=lv<3?Q(nz(-14,14)):fr([2,3,6]),p=rnd()<.5,x=(p?add:sub)(a,b);if(!x.n||x.d>24)return;const q=`${N(a)}보다 ${N(b)}만큼 ${p?'큰':'작은'} 수를 구하세요.`;return nq(q,x,p?'"만큼 큰 수"는 더하기예요.':'"만큼 작은 수"는 빼기예요.',`${P(a)} ${p?'+':M} ${P(b)} = ${N(x)}입니다.`,[[(p?sub:add)(a,b),p?'"큰 수"는 더해야 해요.':'"작은 수"는 빼야 해요. 음수를 빼면 부호가 뒤집혀요.'],[neg(x),SG]])},
 lv=>{const x=lv<3?Q(nz(-14,14)):fr([2,3,4]),b=lv<3?Q(nz(-12,12)):fr([2,3,6]),p=rnd()<.5,w=(p?sub:add)(x,b),r=(p?add:sub)(x,b);if(w.d>24||r.d>24||!w.n||b.n===1)return;const q=`어떤 수${p?'에':'에서'} ${P(b)}${p?'를 더해야':'를 빼야'} 하는데 잘못하여 ${p?'뺐더니':'더했더니'} 결과가 ${N(w)}이었어요. 바르게 계산한 값을 구하세요.`;return nq(q,r,'잘못 계산한 식을 거꾸로 돌려 어떤 수부터 구해요.',`어떤 수는 ${P(w)} ${p?'+':M} ${P(b)} = ${N(x)}이에요. 바르게 계산하면 ${P(x)} ${p?'+':M} ${P(b)} = ${N(r)}입니다.`,[[x,'어떤 수까지만 구했어요. 바르게 한 번 더 계산해요.'],[neg(r),SG]])},
];
const DAYS=[
 ['정수의 덧셈',[['addSame',12],['addDiff',24],['add3',10],['X',4,0]]],
 ['정수의 뺄셈',[['subPP',10],['subNP',10],['subNN',12],['subPN',8],['sub3',6],['X',4,0]]],
 ['괄호 없는 두 정수',[['addDiff',5],['subNN',5],['conv',8],['flat2',28],['X',4,1]]],
 ['정수 세 수, 네 수의 혼합 계산',[['flat2',6],['par3',10],['flat3',16],['flat4',14],['X',4,2]]],
 ['분수의 덧셈과 뺄셈',[['flat3',6],['frSame',10],['frAdd',15],['frSub',15],['X',4,3]]],
 ['소수와 괄호 없는 분수',[['frSub',6],['dcP',10],['dcF',8],['frF',22],['X',4,3]]],
 ['유리수 세 수의 혼합 계산',[['frF',8],['frP3',10],['fr3',20],['dc3',8],['X',4,4]]],
 ['정수와 분수가 섞인 식',[['flat4',6],['fr3',6],['if3',14],['if4',20],['X',4,4]]],
 ['분수와 소수가 섞인 식',[['if4',8],['df2',14],['df3',14],['df4',10],['X',4,4]]],
 ['총정리',[['flat2',4],['flat4',7],['frF',5],['fr3',6],['if4',6],['df4',4],['X',18,-1]]],
];
let ex=0;DAYS.forEach(([t,L],i)=>sec('d'+(i+1),'중1','정수와 유리수',`${i+1}일차 ${t}`,()=>{ex=4*i;B.day=i+1;for(const [n,c,lv] of L)rep(c,()=>{if(n==='X'){KIND=9;const r=exam[ex%7](lv<0?1+Math.floor((B.p.length-32)/4.6):lv);if(r){B.p.at(-1).k=9;ex++}return r}KIND=kind[n];const r=E[n]();return r})}));
// ───────── 유형별 50문제 세트 (u1~u13)
const same=(a,b)=>{const q=`${P(a.v,a.d)} + ${P(b.v,b.d)}`,v=add(a.v,b.v),m=v.n<0,dd=a.d&&b.d?1:0,A=abs(a.v),Z=abs(b.v),D=A.d*Z.d/g(A.d,Z.d),up=x=>`{${x.n*D/x.d}/${D}}`,pm=m?M:'+';
 const s=[q,...(dd?[`= ${pm}(${mag(A,1)} + ${mag(Z,1)})  부호를 떼고 더해요.`]:[...(a.d||b.d?[`= ${P(a.v)} + ${P(b.v)}  소수를 분수로 고쳐요.`]:[]),`= ${pm}(${mag(A)} + ${mag(Z)})  같은 부호 ${pm}를 앞에 쓰고 더해요.`,...(A.d!==Z.d?[`= ${pm}(${up(A)} + ${up(Z)})  통분해요.`]:[])]),`= ${S(v,dd)}`].join('\n');
 return nq(q,v,`두 수의 부호가 모두 ${pm}예요. ${a.d&&!dd||b.d&&!dd?'소수를 분수로 고친 다음, ':''}절댓값을 더하고 ${pm}를 붙여요.`,s,[[neg(v),m?'계산은 맞았어요. 음수끼리 더했으니 앞에 −를 붙여요.':'양수끼리 더했으니 답도 양수예요.'],[sub(a.v,b.v),'부호가 같으면 빼지 말고 더해요.'],[sub(b.v,a.v),'부호가 같으면 빼지 말고 더해요.'],...(dd||A.d===Z.d?[]:[[Q((m?-1:1)*(A.n+Z.n),D),'분모를 맞출 때 분자에도 같은 수를 곱해요.'],[Q((m?-1:1)*(A.n+Z.n),A.d+Z.d),'분모끼리 더하면 안 돼요. 먼저 통분해요.']])])};
const pf=(D,s)=>{const d=pick(D);let n;do n=R(1,2*d-1);while(g(n,d)>1);return F(Q(s*n,d))},pc=(m,s)=>{let n;do n=R(2,m);while(n%10===0);return C(Q(s*n,10))};
const nice=[2,3,4,5,6,7,8,9,10,12,15];
Object.assign(E,{
 sfp:()=>{const a=pf(nice,1),b=pf(nice,1);return a.v.d!==b.v.d&&same(a,b)},sfn:()=>{const a=pf(nice,-1),b=pf(nice,-1);return a.v.d!==b.v.d&&same(a,b)},
 scp:()=>same(pc(99,1),pc(99,1)),scn:()=>same(pc(199,-1),pc(199,-1)),
 smp:()=>{const t=[pc(39,1),pf([2,3,4,5,6,8],1)];return same(...(rnd()<.5?t:t.reverse()))},smn:()=>{const t=[pc(39,-1),pf([2,3,4,5,6,8],-1)];return same(...(rnd()<.5?t:t.reverse()))},
 // 괄호 넣기, 괄호 없애기
 con4:()=>{const L=Array.from({length:R(3,4)},()=>nz(-12,12));if(new Set(L.map(Math.abs)).size<L.length||L.filter(x=>x<0).length<1||L.slice(1).every(x=>x>0))return;const q=line(L.map(I)),right=PJ(L.map(x=>Q(x)));const k=L.map((x,i)=>i).filter(i=>i&&L[i]<0),i=pick(k),j=R(0,L.length-1);if(i===j)return;const fl=i=>PJ(L.map((x,h)=>Q(h===i?-x:x)));const o=[right,fl(i),fl(j)].map(x=>[rnd(),x]).sort((x,y)=>x[0]-y[0]).map(x=>x[1]),t=`${q}에 괄호를 넣어 덧셈으로 바르게 쓴 것을 고르세요.`;
  return fresh(t,()=>put(t,'',o.indexOf(right),'수 앞의 기호까지 한 덩어리로 묶어 괄호에 넣고, 사이에는 +를 써요.',`수 앞의 기호가 그 수의 부호예요.\n${q}\n= ${right}`,{},o))},
 drop:()=>{const a=nz(-15,15),b=R(2,15),neg2=rnd()<.7,o=pick(['+',M]);if(Math.abs(a)===b)return;const bb=neg2?-b:b,plusit=(o==='+')===(bb>0),q=`${N(Q(a))} ${o} ${P(Q(bb))}`,ans=`${N(Q(a))} ${plusit?'+':M} ${b}`,z=[ans,`${N(Q(a))} ${plusit?M:'+'} ${b}`,`${N(Q(-a))} ${plusit?'+':M} ${b}`].map(x=>[rnd(),x]).sort((x,y)=>x[0]-y[0]).map(x=>x[1]),t=`${q}에서 괄호를 없애고 바르게 쓴 것을 고르세요.`;
  return fresh(t,()=>put(t,'',z.indexOf(ans),'기호와 부호를 나란히 쓸 수 없어요. 두 개를 하나로 정리해요.',`${o==='+'?'더하기 뒤의 괄호는 안의 부호를 그대로 써요.':'빼기 뒤의 괄호는 안의 부호를 뒤집어 써요.'}\n${q}\n= ${ans}`,{},z))},
 fr4:()=>{const [d,e]=pick([[3,7],[2,3],[3,4],[3,5],[2,5],[4,5],[5,6],[2,7],[5,7],[3,8],[2,9]]),f=d=>{let n;do n=nz(-2*d-1,2*d+1);while(g(n,d)>1);return F(Q(n,d))},a=f(d),b=f(d),x=f(e),y=f(e),t=pick([[a,x,b,y],[a,x,y,b],[x,a,b,y]]);return tot([a,b]).n&&tot([x,y]).n&&ok4(t)&&flat(t)},
 fr3s:()=>{const [d,e]=pick([[3,7],[2,3],[3,4],[3,5],[2,5],[4,5],[5,6],[2,7],[6,9],[4,6]]),f=d=>{let n;do n=nz(-2*d-1,2*d+1);while(g(n,d)>1);return F(Q(n,d))},a=f(d),b=f(d),x=f(e),t=pick([[a,x,b],[x,a,b],[a,b,x]]);return tot([a,b]).n&&ok4(t)&&flat(t)},
});
// 부호가 다른 두 유리수. o가 −면 뒤 수를 뒤집어 같은 부호의 덧셈이 된다
const dif=(a,b,o)=>{const m=o===M,c=m?neg(b.v):b.v,v=add(a.v,c),dd=a.d&&b.d?1:0,mix=(a.d||b.d)&&!dd,A=abs(a.v),Z=abs(b.v),D=A.d*Z.d/g(A.d,Z.d);if(!v.n)return;
 const big=cmp(A,Z)>0,pm=v.n<0?M:'+',up=x=>dd||A.d===Z.d?mag(abs(x),dd):`{${Math.abs(x.n)*D/x.d}/${D}}`,B2=x=>`(${x.n<0?M:'+'}${up(x)})`,q=`${P(a.v,a.d)} ${o} ${P(b.v,b.d)}`,s=[q];
 if(mix)s.push(`= ${P(a.v)} ${o} ${P(b.v)}  소수를 분수로 고쳐요.`);if(m)s.push(`= ${P(a.v,dd)} + ${P(c,dd)}  빼기를 더하기로 바꾸고 뒤 수의 부호를 뒤집어요.`);if(!dd&&A.d!==Z.d)s.push(`= ${B2(a.v)} + ${B2(c)}  통분해요.`);
 s.push(m?`= ${pm}(${up(A)} + ${up(Z)})  부호가 같아졌어요. ${pm}를 앞에 쓰고 더해요.`:`= ${pm}(${up(big?A:Z)} ${M} ${up(big?Z:A)})  절댓값이 큰 수의 부호 ${pm}를 앞에 쓰고, 큰 수에서 작은 수를 빼요.`,`= ${S(v,dd)}`);
 const raw=(a.v.n+c.n),far=!dd&&A.d!==Z.d,sum=add(A,Z);
 return nq(q,v,(mix?'소수를 분수로 먼저 고쳐요. ':'')+(m?'빼기를 더하기로 바꾸고 뒤 수의 부호를 뒤집으면 부호가 같아져요.':'부호가 다르니까 절댓값의 차를 구하고, 절댓값이 큰 수의 부호를 붙여요.'),s.join('\n'),[...(m?[[add(a.v,b.v),'빼는 수의 부호를 뒤집지 않고 그대로 계산했어요.'],[neg(v),`계산은 맞았어요. 부호가 모두 ${pm}가 되었으니 답도 ${pm}예요.`],[neg(add(a.v,b.v)),'빼기를 더하기로 바꾸면 두 수의 부호가 같아져요. 절댓값을 더해요.']]:[[neg(v),'계산은 맞았어요. 답의 부호만 다시 봐요. 절댓값이 큰 수의 부호를 따라가요.'],[sum,'부호가 다르면 절댓값을 더하지 말고 빼요.'],[neg(sum),'부호가 다르면 절댓값을 더하지 말고 빼요.']]),...(far?[[Q(raw,D),'분모를 맞출 때 분자에도 같은 수를 곱해요.'],[Q(raw,A.d+Z.d),'분모끼리 더하면 안 돼요. 먼저 통분해요.']]:[])])};
const two=(f,h,o)=>()=>{const s=pick([1,-1]),x=f(s),y=h(-s);return(x.v.d!==y.v.d||x.d||y.d)&&dif(x,y,o)},nf=s=>pf(nice,s),nc=s=>pc(99,s),mf=s=>pf([2,3,4,5,6,8],s),mc=s=>pc(39,s),either=(o,A=two(mc,mf,o),Z=two(mf,mc,o))=>()=>rnd()<.5?A():Z();
Object.assign(E,{dfa:two(nf,nf,'+'),dca:two(nc,nc,'+'),dma:either('+'),dfs:two(nf,nf,M),dcs:two(nc,nc,M),dms:either(M),mx3:()=>mx(3),mx4:()=>mx(4)});
// 괄호가 있는 세 수, 네 수. 부호가 섞여 있고 더하기와 빼기도 섞여 있다
function mx(n){const D=pick([[2,4,5],[2,5],[2,4],[2,3,6],[3,5],[2,3,4]]),z=rnd(),kinds=z<.65?'m':z<.85?'f':'c',t=Array.from({length:n},(_,i)=>{const s=pick([1,-1]);return kinds==='c'||kinds==='m'&&i%2?pc(39,s):pf(D,s)});if(kinds==='m'&&rnd()<.5)t.reverse();
 const ng=t.filter(x=>x.v.n<0).length;if(!ng||ng===n)return;if(kinds==='f'&&new Set(t.map(x=>x.v.d)).size<2)return;if(kinds==='m'&&t.every(x=>!x.d))return;
 const ops=mixOps(n),dd=t.every(x=>x.d)?1:0,mix=!dd&&t.some(x=>x.d),c=t.map((x,i)=>i&&ops[i]===M?neg(x.v):x.v),v=c.reduce(add);if(!v.n||v.d>40)return;const w=(L,f)=>L.map((x,i)=>(i?` ${ops[i]} `:'')+f(x)).join(''),pl=L=>L.map(x=>P(x,dd)).join(' + '),q=w(t,x=>P(x.v,x.d)),s=[q];
 if(mix)s.push(`= ${w(t,x=>P(x.v))}  소수를 분수로 고쳐요.`);s.push(`= ${pl(c)}  빼기를 더하기로 바꾸고 뒤 수의 부호를 뒤집어요.`);const po=c.filter(x=>x.n>0),ne=c.filter(x=>x.n<0);
 if(po.length&&ne.length){const A=[...po,...ne];if(pl(A)!==pl(c))s.push(`= ${pl(A)}  양수끼리, 음수끼리 나란히 놓아요.`);const a=po.reduce(add),b=ne.reduce(add);if(n>2)s.push(`= ${P(a,dd)} + ${P(b,dd)}  같은 부호끼리 더해요.`);const L=a.d*b.d/g(a.d,b.d);if(!dd&&a.d!==b.d)s.push(`= (+{${a.n*L/a.d}/${L}}) + (${M}{${-b.n*L/b.d}/${L}})  통분해요.`)}
 s.push(`= ${S(v,dd)}`+(po.length&&ne.length?'':`  모두 같은 부호라서 절댓값을 더하고 ${v.n<0?M:'+'}를 붙여요.`));
 return nq(q,v,(mix?'소수를 분수로 먼저 고쳐요. ':'')+'빼기를 모두 더하기로 바꾸고, 양수끼리 음수끼리 모아요.',s.join('\n'),[...t.map((x,i)=>i&&ops[i]===M?[add(v,mul(x.v,Q(2))),`${P(x.v,x.d)}를 뺄 때 부호를 뒤집었는지 봐요.`]:0).filter(Boolean),[tot(t),'빼는 수의 부호를 모두 뒤집어야 해요.'],[neg(v),'계산은 맞았어요. 답의 부호만 다시 봐요.']])}
const SETS=[
 ['부호가 같은 유리수의 덧셈',10,[[['sfp',5],['sfn',12],['scp',2],['scn',7],['smp',10],['smn',14]],[['sfp',2],['sfn',11],['scp',2],['scn',8],['smp',10],['smn',17]],[['sfp',2],['sfn',9],['scn',8],['smp',10],['smn',21]],[['sfn',10],['scn',8],['smp',10],['smn',22]],[['sfn',9],['scn',8],['smp',9],['smn',24]]]],
 ['괄호가 생략된 덧셈과 뺄셈',11,[[['con4',6],['drop',6],['flat2',8],['flat3',14],['flat4',16]],[['con4',4],['drop',4],['flat3',10],['flat4',18],['fr3s',14]],[['con4',2],['drop',2],['flat3',6],['flat4',16],['fr3s',8],['fr4',16]]]],
 ['부호가 다른 유리수의 혼합 계산',12,[[['dfa',11],['dca',5],['dma',13],['dfs',7],['dcs',3],['dms',11]],[['dfa',4],['dma',11],['dfs',4],['dms',11],['mx3',20]],[['dma',7],['dms',7],['mx3',26],['mx4',10]],[['dma',3],['dms',3],['mx3',22],['mx4',22]],[['mx3',16],['mx4',34]]]],
];
let ui=0;for(const [t,k,L] of SETS)L.forEach((l,i)=>sec('u'+(++ui),'중1','정수와 유리수',`${t} ${i+1}`,()=>{B.day=i+1;B.set=t;B.sub='유형별 50문제';KIND=k;for(const [n,c] of l)rep(c,()=>E[n]())}));
for(const b of books)if(b.day&&!b.set)b.set='매일 50문제 10일치';
const SUB={m1:'정수와 유리수의 뜻',m2:'덧셈과 뺄셈',m3:'덧셈과 뺄셈',m4:'덧셈과 뺄셈',m5:'덧셈과 뺄셈',m6:'곱셈과 나눗셈',m7:'곱셈과 나눗셈',m8:'활용',t1:'시간의 덧셈과 뺄셈',t2:'시간의 덧셈과 뺄셈',t3:'시간의 덧셈과 뺄셈',t4:'시간의 활용',t5:'시간의 활용',t6:'길이',t7:'길이'};
// 숫자 뒤의 말을 읽는 소리에 맞춘다(5예요, 3이에요, 3으로, 8로)
const say=t=>t.replace(/(\{(\d+)\/\d+\}|(\d+))(\)?)(이에요|이었어요|를 |으로 확인|로 볼|로 바꿔)/g,(m,w,a,b,p,e)=>{const d=(a||b).slice(-1),c='013678'.includes(d),l='178'.includes(d);return w+p+({'이에요':c?'이에요':'예요','이었어요':c?'이었어요':'였어요','를 ':c?'을 ':'를 '}[e]||(c&&!l?'으로':'로')+e.replace(/^으?로/,''))});
const fix=b=>{for(const p of b.p){p.q=say(p.q);p.h=say(p.h);p.s=say(p.s);for(const k in p.w)p.w[k]=say(p.w[k])}};for(const b of books)if(b.day)fix(b);
for(const b of books)b.sub??=SUB[b.id]||'매일 50문제';
// 비슷한 새 문제집: base와 같은 자리에 같은 유형, 숫자만 다르다. n이 같으면 언제 어디서 만들어도 똑같아야 한다(학생 기록과 이어짐)
const variant=(id,base,n)=>{const r=RUN[base.id];if(!r)return null;seen={};used=new Set([...TB,...base.p.map(p=>p.q)]);book(id,base.grade,base.unit,base.title);books.length=0;mix32=[...id].reduce((h,c)=>Math.imul(h^c.charCodeAt(0),16777619),2166136261)|1;r();if(B.day)fix(B);Object.assign(B,{base:base.id,sub:base.sub,day:base.day||1});delete B.set;return B};
if(ALL)console.log('// gen.js가 만든 파일이에요. 직접 고치지 마세요.\nconst TYPES='+JSON.stringify(TYPES0)+';\nconst BOOKS=[\n'+books.map(b=>JSON.stringify(b)).join(',\n')+'\n];');

return variant})();
