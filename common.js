/* 틀린 절 저장소 (모든 화면 공유)
   - 처음 틀린 날부터 7일간 유지되고, 7일이 지나면 자동으로 비워집니다.
   - 그 사이 같은 절을 또 틀리면 cnt(틀린 횟수)이 올라갑니다.
   - 복습에서 100%를 맞히면 solved(해결)로 표시되지만, 기록(횟수)은 7일이 끝날 때까지 남습니다. */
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
function wmark(x){const W=wget(),k=wkey(x),o=W[k];W[k]={...x,first:o?o.first:Date.now(),cnt:(o?o.cnt||1:0)+1,solved:false};wset(W);return W[k].cnt}
function wdone(x){const W=wget(),k=wkey(x);if(W[k]){W[k].solved=true;W[k].p=100;wset(W)}}
function wexp(x){return x.first+WEEK}
function wstat(){const l=Object.values(wget()),o=l.filter(x=>!x.solved);
  return {open:o.length,max:o.reduce((m,x)=>Math.max(m,x.cnt||1),0)}}
function wdate(t){const d=new Date(t);return (d.getMonth()+1)+'/'+d.getDate()}
function wcnt(x){const o=wget()[wkey(x)];return o?o.cnt||1:0}   // 이번 주 틀린 횟수(해결한 절도 기록이 남아 있으면 반환)
/* 비교/테스트 후 틀린 절이 있으면 자동으로 복습 화면으로 이동할지 (1·2번 공통 설정) */
function autoGet(){try{return localStorage.getItem('bible_autorv')==='1'}catch(e){return false}}
function autoSet(v){try{localStorage.setItem('bible_autorv',v?'1':'0')}catch(e){}}
/* 1번(성경 전체 외우기)에서 고정한 기본 범위. 2번 테스트의 끝 범위도 여기에 맞춥니다. */
const PIN0={b:65,c:1,s:1,e:8};
function pinGet(){try{const r=localStorage.getItem('bm_pin');if(r)return JSON.parse(r)}catch(e){}return {...PIN0}}
function pinSet(p){try{localStorage.setItem('bm_pin',JSON.stringify({...p,t:Date.now()}))}catch(e){}}
function pinReset(){try{localStorage.removeItem('bm_pin')}catch(e){}}
