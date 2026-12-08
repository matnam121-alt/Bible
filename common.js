/* 틀린 절 저장소 (모든 화면 공유)
   - 처음 틀린 날부터 7일간 유지되고, 7일이 지나면 자동으로 비워집니다.
   - 그 사이 같은 절을 또 틀리면 cnt(틀린 횟수)이 올라갑니다.
   - 나중에 맞혀도 목록에서 빠지지 않고, 7일이 끝날 때까지 계속 복습 대상으로 남습니다. */
const WK='bible_wrong',WEEK=7*864e5;
function wset(o){try{localStorage.setItem(WK,JSON.stringify(o))}catch(e){}}
function wget(){
  let W;try{W=JSON.parse(localStorage.getItem(WK)||'{}')}catch(e){W={}}
  const now=Date.now();let ch=false;
  for(const k in W){const x=W[k];
    if(!x.first){x.first=now;x.cnt=x.cnt||1;ch=true}      // 이전 버전 데이터 이전
    if(now-x.first>WEEK){delete W[k];ch=true}          // 일주일 지나면 비움
  }
  if(ch)wset(W);return W;
}
function wkey(x){return x.b+':'+x.c+':'+x.v}
function wmark(x){const W=wget(),k=wkey(x),o=W[k];W[k]={...x,first:o?o.first:Date.now(),cnt:(o?o.cnt||1:0)+1};wset(W);return W[k].cnt}
function wlast(x,p){const W=wget(),k=wkey(x);if(W[k]){W[k].p=p;wset(W)}}   // 맞혀도 목록엔 그대로 두고, 최근 일치율만 갱신
function wexp(x){return x.first+WEEK}
function wstat(){const l=Object.values(wget());
  return {open:l.length,max:l.reduce((m,x)=>Math.max(m,x.cnt||1),0)}}
function wdate(t){const d=new Date(t);return (d.getMonth()+1)+'/'+d.getDate()}
function wcnt(x){const o=wget()[wkey(x)];return o?o.cnt||1:0}   // 이번 주 틀린 횟수(목록에 있으면 반환)
/* 1번(성경 전체 외우기)에서 고정한 기본 범위. 2번 테스트의 끝 범위도 여기에 맞춥니다. */
const PIN0={b:65,c:1,s:1,e:8};
function pinGet(){try{const p=JSON.parse(localStorage.getItem('bm_pin'));if(p&&[p.b,p.c,p.s,p.e].every(Number.isInteger)&&p.b>=0&&p.c>=1&&p.s>=1&&p.e>=p.s)return p}catch(e){}return {...PIN0}}
function pinSet(p){try{localStorage.setItem('bm_pin',JSON.stringify({...p,t:Date.now()}))}catch(e){}}
function pinReset(){try{localStorage.removeItem('bm_pin')}catch(e){}}

/* ---- 공통 도구 (모든 화면이 같은 기준을 쓴다) ---- */
const $=s=>document.querySelector(s);
const esc=s=>s.replace(/[&<>]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;'}[c]));
const isKo=ch=>/\p{Script=Hangul}/u.test(ch);   // 채점은 한글 글자만 비교: 띄어쓰기·부호·숫자·한자는 제외
const letters=s=>[...s].filter(isKo);
function shuffle(a){for(let k=a.length-1;k>0;k--){const j=Math.floor(Math.random()*(k+1));[a[k],a[j]]=[a[j],a[k]]}return a}
/* 최장 공통 부분열: a의 글자 중 맞은 곳 표시(mk)와 맞은 개수(hit) */
function lcsMark(a,b){
  const n=a.length,m=b.length,w=m+1,d=new Uint16Array((n+1)*w);
  for(let x=n-1;x>=0;x--)for(let y=m-1;y>=0;y--)d[x*w+y]=a[x]===b[y]?d[(x+1)*w+y+1]+1:Math.max(d[(x+1)*w+y],d[x*w+y+1]);
  const mk=Array(n).fill(false);let x=0,y=0,hit=0;
  while(x<n&&y<m){if(a[x]===b[y]){mk[x]=true;hit++;x++;y++}else if(d[(x+1)*w+y]>=d[x*w+y+1])x++;else y++}
  return {mk,hit};
}
/* 한 구절 채점. 한 글자라도 틀리면 perfect=false, 일치율은 최대 99% */
function gradeVerse(truth,input,reveal){
  const a=letters(truth),b=reveal?[]:letters(input),{mk,hit}=lcsMark(a,b);
  const perfect=!reveal&&a.length>0&&hit===a.length&&b.length===a.length;
  const pct=perfect?100:Math.min(99,Math.round(hit/Math.max(a.length,b.length,1)*100));
  let k=0,html='';for(const ch of truth){if(isKo(ch)){html+=mk[k]?esc(ch):`<mark>${esc(ch)}</mark>`;k++}else html+=esc(ch)}
  return {perfect,pct,html};
}
/* 쓰는 중 비교: 앞에서부터 원문과 같은지(맞으면 g, 처음 틀린 글자 r, 그 뒤 d) */
function liveVerse(truth,input){
  const a=letters(truth),b=letters(input);let p=0;while(p<b.length&&p<a.length&&a[p]===b[p])p++;
  const wrong=p<b.length;let k=0,html='';
  for(const ch of input){if(isKo(ch)){html+=`<span class="${k<p?'g':k===p&&wrong?'r':'d'}">${esc(ch)}</span>`;k++}else html+=esc(ch)}
  return {html,status:wrong?`${p+1}번째 글자가 원본과 달라요. (${p}/${a.length}자까지 일치)`:`${p}/${a.length}자 일치${p===a.length&&b.length?' · 다 입력했어요!':''}`};
}
/* 옛 버전이 남긴 저장값 정리 */
['bible_autorv','rev_text'].forEach(k=>{try{localStorage.removeItem(k)}catch(e){}});
