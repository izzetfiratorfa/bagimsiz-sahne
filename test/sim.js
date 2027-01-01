const fs=require('fs'),vm=require('vm'),path=require('path');
const src=['cards.js','engine.js'].map(f=>fs.readFileSync(path.join(__dirname,'../src',f),'utf8').replace(/if \(typeof module[^\n]*/,'')).join('\n');
const ctx={Math,console};vm.createContext(ctx);vm.runInContext(src+'\nthis.E={TURNS,DRIFT,scaleOf,newRun,pickCard,choose,sideOf,CARDS,HATIRA,yearOf};',ctx);
const E=ctx.E;
function rng(seed){return function(){seed|=0;seed=seed+0x6D2B79F5|0;let t=Math.imul(seed^seed>>>15,1|seed);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
const bots={
 random:(st,r)=>r()<.5?'l':'r',
 // oyuncu yönü görmez ama etiketten sezer; burada doğrudan etkiye bakan "bilgili" bot
 greedy:(st,r)=>{let best,bs=1e9;for(const s of['l','r']){const fx=E.sideOf(st.card,s).fx;let m=0;for(const k of['k','g','s','d']){const v=st.v[k]+Math.round((fx[k]||0)*E.scaleOf(st.t))+E.DRIFT[k];m=Math.max(m,Math.abs(v-50))}m+=r()*4;if(m<bs){bs=m;best=s}}return best},
 // yarı bilgili: %70 greedy
 mixed:(st,r)=>r()<.7?bots.greedy(st,r):(r()<.5?'l':'r'),
 // hep sağ / hep sol: tek tuşa basan oyuncu takılmamalı
 right:()=>'r', left:()=>'l'
};
for(const [bn,bot] of Object.entries(bots)){
 const N=4000,ends={},lens=[];let repeats=0;
 for(let i=0;i<N;i++){const r=rng(i+1);const st=E.newRun('x');
  while(!st.over){st.card=E.pickCard(st,r);const side=bot(st,r);E.choose(st,side)}
  ends[st.over]=(ends[st.over]||0)+1;lens.push(st.t);}
 lens.sort((a,b)=>a-b);
 const pct=o=>Object.entries(o).sort((a,b)=>b[1]-a[1]).map(([k,v])=>k+':'+(100*v/N).toFixed(1)+'%').join(' ');
 console.log(bn.padEnd(7),'medyan tur',lens[N/2],'(',E.yearOf(lens[N/2]).toFixed(1),') p10',lens[N*.1|0],'p90',lens[N*.9|0],'|',pct(ends));
}
// kart kapsamı
const r=rng(7),seen={};for(let i=0;i<3000;i++){const st=E.newRun('x');while(!st.over){st.card=E.pickCard(st,r);seen[st.card.id]=(seen[st.card.id]||0)+1;E.choose(st,bots.greedy(st,r))}}
const never=E.CARDS.filter(c=>!seen[c.id]).map(c=>c.id);console.log('hiç çıkmayan kart:',never.join(',')||'yok');
// tekrar kontrolü
let rep=0;for(let i=0;i<2000;i++){const r2=rng(900+i);const st=E.newRun('x');const ids=[];while(!st.over){st.card=E.pickCard(st,r2);ids.push(st.card.id);E.choose(st,bots.greedy(st,r2))}if(new Set(ids).size<ids.length)rep++}console.log('tekrar eden kart olan oyunlar:',rep,'/2000');
