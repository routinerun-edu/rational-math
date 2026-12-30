// 학생이 어느 화면에 얼마나 머물렀고 어떤 조작을 했는지 적어 선생님 시트로 보낸다. 문제집에 로그인한 기기에서만 적는다.
// 화면마다 window.whereAt()이 지금 항목 이름을 돌려준다(없으면 빈 글).
const TR=(()=>{
const P=typeof DEMO!=='undefined'&&DEMO?'mr-demo-':'mr-',book=/\/book\//.test(location.pathname),SC=book?'문제집':/time-lab/.test(location.pathname)?'시간 실험실':'유리수 풀이';
const get=k=>{try{return JSON.parse(localStorage.getItem(k))}catch(e){return null}},set=(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}};
const me=()=>get(P+'me'),QK=id=>P+'aq-'+id,GAP=180000;
let seg=null,last=0,n=0,busy=false;
// 가만히 있는 시간은 한 번에 3분까지만 센다
const mark=()=>{const t=Date.now();if(seg&&last)seg.ms+=Math.min(t-last,GAP);last=t};
const close=()=>{if(!seg)return;mark();const s=seg;seg=null;last=0;const m=me();if(!m||m.id!==s.id||(s.ms<1000&&!Object.keys(s.o).length))return;
 set(QK(m.id),[...(get(QK(m.id))||[]),{k:`${s.t}-${++n}`,w:SC,q:s.q,s:Math.round(s.ms/1000),o:s.o}].slice(-500))};
const sync=()=>{if(document.hidden)return;let q='';try{q=window.whereAt?.()||''}catch(e){}const id=me()?.id;if(seg&&(seg.q!==q||seg.id!==id))close();if(!seg&&q&&id){seg={q,id,t:Date.now(),ms:0,o:{}};last=Date.now()}};
const count=(k,c=1)=>{sync();if(!seg)return;mark();k=String(k).replace(/[\/\s]+/g,' ').trim().slice(0,20);if(k&&(seg.o[k]||Object.keys(seg.o).length<30))seg.o[k]=(seg.o[k]||0)+c};
const send=async q=>book?api(q):(await fetch(API,{method:'POST',body:JSON.stringify(q),keepalive:true})).json();
const flush=async()=>{const m=me();if(busy||!m||(!book&&(typeof API==='undefined'||!API)))return;const part=(get(QK(m.id))||[]).slice(0,40);if(!part.length)return;busy=true;
 try{const r=await send({do:'act',token:m.token,items:part});if(r.ok){const d=new Set(part.map(x=>x.k));set(QK(m.id),(get(QK(m.id))||[]).filter(x=>!d.has(x.k)))}}catch(e){}busy=false};
const wake=()=>{if(seg&&!document.hidden)mark()};
for(const e of['pointerdown','keydown','scroll'])addEventListener(e,wake,{capture:true,passive:true});
document.addEventListener('visibilitychange',()=>{if(document.hidden){close();flush()}else sync()});addEventListener('pagehide',()=>{close();flush()});
setInterval(sync,1000);setInterval(()=>{if((get(QK(me()?.id))||[]).length)flush()},60000);
if(!book){
 addEventListener('click',e=>{const b=e.target.closest?.('button,select,summary');if(b&&b.id!=='mrno')count(b.getAttribute('aria-label')||b.innerText||'단추')},true);
 let d=null;addEventListener('pointerdown',e=>{d=e.target.closest?.('svg,canvas,input[type=range]')?[e.clientX,e.clientY]:null},true);
 addEventListener('pointerup',e=>{if(d&&Math.hypot(e.clientX-d[0],e.clientY-d[1])>10)count('끌어서 움직이기');d=null},true);
 const m=me();if(m){const x=document.createElement('div');x.style.cssText='background:#eaf2ff;color:#17213a;padding:6px 16px;font-size:15px;line-height:1.5;display:flex;flex-wrap:wrap;gap:4px 14px;align-items:center;justify-content:center';const s=document.createElement('span');s.textContent=`${m.id} 아이디로 활동을 기록하고 있어요.`;const b=document.createElement('button');b.id='mrno';b.type='button';b.textContent='내가 아니에요';b.style.cssText='min-height:44px;border:0;background:none;color:inherit;text-decoration:underline;font:inherit;cursor:pointer';b.onclick=()=>{seg=null;try{localStorage.removeItem(P+'me')}catch(e){}x.remove()};x.append(s,b);document.body.prepend(x)}
}
return window.TR={sync,count,close,flush}})();
