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
  return {n:l.length,max:l.reduce((m,x)=>Math.max(m,x.cnt||1),0)}}
function wdate(t){const d=new Date(t);return (d.getMonth()+1)+'/'+d.getDate()}
function wcnt(x){const o=wget()[wkey(x)];return o?o.cnt||1:0}   // 이번 주 틀린 횟수(목록에 있으면 반환)
/* 1번(성경 전체 외우기)에서 고정한 기본 범위. 2번 테스트의 끝 범위도 여기에 맞춥니다. */
const PIN0={b:65,c:1,s:1,e:8};
function pinGet(){try{const r=localStorage.getItem('bm_pin');if(r)return JSON.parse(r)}catch(e){}return {...PIN0}}
function pinSet(p){try{localStorage.setItem('bm_pin',JSON.stringify({...p,t:Date.now()}))}catch(e){}}
function pinReset(){try{localStorage.removeItem('bm_pin')}catch(e){}}
