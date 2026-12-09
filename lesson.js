/* Lesson player: every interview question becomes a stepped, animated, voiced lesson (designed-to-scale style). */
{
const CH = window.CH || [];
const $ = s => document.querySelector(s);
const esc = s => String(s).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const fmt = s => esc(s).replace(/\*\*([^*]+)\*\*/g,'<b>$1</b>').replace(/`([^`]+)`/g,'<code>$1</code>');
const plain = s => String(s).replace(/\*\*|`/g,'').replace(/[→·]/g,', ').replace(/\s+/g,' ').trim();
const store = {get(k,d){try{const v=localStorage.getItem('qal_'+k);return v==null?d:JSON.parse(v)}catch(e){return d}},set(k,v){try{localStorage.setItem('qal_'+k,JSON.stringify(v))}catch(e){}}};
const COLORS = ['#c9a25a','#7aa35b','#d6894e','#5f86c4','#8a63d2','#c4566e','#3f9a8f','#9a8b3f','#6a7896'];
const EN = () => window.PWI_LANG==='en';
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
const seen = store.get('seen', {}), rc = store.get('rc', {});

/* ---------- scaffold ---------- */
const lv = document.createElement('div'); lv.id = 'lv'; lv.setAttribute('role','dialog'); lv.setAttribute('aria-modal','true'); lv.setAttribute('aria-label','Question lesson');
lv.innerHTML = `
<header class="lbar"><span class="brand">QA Automation Master Notes · Lessons</span>
<select class="langsel" aria-label="Content language" style="font:600 13px 'JetBrains Mono',monospace;min-height:36px;border:1.5px solid var(--lln);border-radius:9px;background:var(--lpan);color:var(--lin)"><option value="both">English + తెలుగు</option><option value="en">English only</option></select><button class="pill" id="lvAll">Notebook</button><button id="lvClose" aria-label="Close lesson">✕ Close</button></header>
<div class="lgrid">
 <aside class="lcol lside" aria-label="Chapters and questions"><h4>Course <span id="lvTot"></span></h4><div id="lvTree"></div><div class="lprog"><span>PROGRESS</span><span id="lvProg"></span></div></aside>
 <main class="lcol lmain">
  <div class="crumb" id="lvCrumb"></div>
  <div class="ltitle"><h2 id="lvTitle"></h2><div class="chips" id="lvChips"></div></div>
  <p class="lsub" id="lvSub"></p>
  <div class="stagebox"><div class="metrics" id="lvMet"></div>
   <div class="sctl"><button id="lvReplay">↻ Replay</button><button id="lvPlay">▶ Play</button></div>
   <div id="lvStage"></div>
   <div class="legend"><span><i style="background:#f1c27d"></i>request</span><span><i style="background:#a9d18e"></i>response</span><span><i style="background:var(--lgr)"></i>current step</span><span>👆 tap any block to zoom in</span></div><div class="zpanel" id="lvZ" hidden></div></div>
  <div class="stepper"><div class="hd"><span style="color:var(--lin);font-weight:700">IN THIS LESSON</span><span id="lvCount"></span></div><div class="track" id="lvTrack"></div></div>
 </main>
 <aside class="lcol lright">
  <div class="card" id="lvCard" aria-live="polite"></div>
  <div class="card"><div class="vrow"><select id="lvVoice" aria-label="Voice language"><option value="en">Voice: English</option><option value="both">English + తెలుగు</option><option value="te">తెలుగు only</option><option value="off">Voice off</option></select>
   <select id="lvRate" aria-label="Speaking speed"><option value="0.85">Slow</option><option value="1" selected>Normal</option><option value="1.15">Fast</option></select></div>
   <div class="vacc"><h5>ENGLISH ACCENT</h5><div class="accs" role="radiogroup" aria-label="English accent"><button type="button" data-acc="en-in">🇮🇳 Indian</button><button type="button" data-acc="en-us">🇺🇸 US</button><button type="button" data-acc="en-gb">🇬🇧 UK</button></div>
   <div class="vrow"><select id="lvWho" aria-label="English voice"></select><button type="button" id="lvSample" class="vsam">🔊 Sample</button></div></div><p class="vnote" id="lvVnote"></p></div>
  <div class="card learn"><h5>YOU'LL LEARN</h5><div id="lvLearn"></div></div>
 </aside>
</div>`;
document.body.appendChild(lv);

/* ---------- steps from a question ---------- */
function sentences(t){
 const p = String(t).split(/(?<=[.!?])\s+(?=[A-Z"(*`\d])/).map(s=>s.trim()).filter(Boolean);
 const out=[]; p.forEach(s=>{ if(out.length && (out[out.length-1].length<60 || s.length<40)) out[out.length-1]+=' '+s; else out.push(s); });
 while(out.length>5){ let k=0,m=1e9; for(let i=0;i<out.length-1;i++){const L=out[i].length+out[i+1].length;if(L<m){m=L;k=i}} out.splice(k,2,out[k]+' '+out[k+1]); }
 return out;
}
const short0 = s => { const w = plain(s).replace(/^(The|A|An|In|It|Use|Yes|No)\s+/i,'').split(/[\s:,(]+/).filter(Boolean).slice(0,2).join(' '); return w.length>14?w.slice(0,13)+'…':w; };
const short=(s,i)=>{ const m=String(s).match(/\*\*([^*]{2,22})\*\*/)||String(s).match(/`([^`]{2,18})`/); if(m) return m[1].replace(/[:.]$/,''); return 'Point '+(i+1); };
function buildSteps(c,q){
 const S=[{lab:'Question',tag:'setup',title:'What are they asking?',html:`<p class="stext">${fmt(q.q)}</p><p class="stext" style="color:var(--lsoft)">Interviewers ask this to check you understand <b>${esc(c.t)}</b>. Listen to each step, then try saying the answer yourself.</p>`,say:plain(q.q)}];
 sentences(q.a).forEach((s,i)=>S.push({lab:short(s,i),tag:'answer',title:`Point ${i+1}`,html:`<p class="stext">${fmt(s)}</p>`,say:plain(s)}));
 if(q.code) S.push({lab:'Code',tag:'code',title:'See it in code',html:`<p class="stext">Type this yourself — don't copy. Each line does one job.</p><pre class="scode">${esc(q.code)}</pre>`,say:'Here is the code. Read it line by line, then type it yourself without copying.'});
 if(!EN()) S.push({lab:'తెలుగు',tag:'telugu',title:'తెలుగులో అర్థం',html:`<p class="stext te">${fmt(q.te)}</p>`,say:'Now the same idea in Telugu.',te:plain(q.te)});
 if(q.fu) S.push({lab:'Follow-up',tag:'follow-up',title:'Be ready for the follow-up',html:`<p class="stext">${fmt(q.fu)}</p>`,say:plain(q.fu)});
 S.push({lab:'Recap',tag:'recap',title:'Say it in one breath',html:`<p class="stext">${fmt(sentences(q.a)[0])}</p><p class="stext" style="color:var(--lsoft)">Close the lesson and answer it aloud in 30 seconds. Then open the next question.</p>`,say:'Recap. '+plain(sentences(q.a)[0])+' Now close your eyes and say it in your own words.'});
 return S;
}

/* ---------- isometric stage (progressive reveal, like designed-to-scale) ---------- */
const T=40, C30=Math.cos(Math.PI/6);
const iso=(x,y,z)=>[(x-y)*C30*T,(x+y)*0.5*T-z*T];
const pts=a=>a.map(p=>p.map(v=>v.toFixed(1)).join(',')).join(' ');
function block(x,y,w,d,h){
 const P=(a,b,c)=>iso(a,b,c);
 const top=[P(x,y,h),P(x+w,y,h),P(x+w,y+d,h),P(x,y+d,h)], left=[P(x,y+d,0),P(x+w,y+d,0),P(x+w,y+d,h),P(x,y+d,h)], right=[P(x+w,y,0),P(x+w,y+d,0),P(x+w,y+d,h),P(x+w,y,h)];
 return `<path class="fl" d="M${pts(left)}Z"/><path class="fr" d="M${pts(right)}Z"/><g class="lid"><path class="ft" d="M${pts(top)}Z"/></g>`;
}
function labelLines(s,max){ max=max||12; const t=plain(s).split(/\s*[·(?]/)[0].replace(/^\d+\s*/,''); const L=[]; let cur=''; for(const x of t.split(' ')){ if((cur+' '+x).trim().length>max && cur){L.push(cur);cur=x}else cur=(cur+' '+x).trim(); } if(cur)L.push(cur); if(L.length>2){L.length=2;L[1]=L[1].slice(0,max-1)+'…'} return L; }
/* small line icons, picked from the block's words */
const ICONS={
 code:'<path d="M-6-4l-5 4 5 4M6-4l5 4-5 4M2-7l-4 14"/>',
 play:'<path d="M-5-7v14l11-7z"/>',
 browser:'<rect x="-10" y="-8" width="20" height="16" rx="2"/><path d="M-10-3h20"/>',
 server:'<rect x="-9" y="-9" width="18" height="7" rx="2"/><rect x="-9" y="2" width="18" height="7" rx="2"/><path d="M-5-5.5h2M-5 5.5h2"/>',
 db:'<ellipse cx="0" cy="-6" rx="9" ry="3.5"/><path d="M-9-6v12c0 2 4 3.5 9 3.5s9-1.5 9-3.5V-6"/>',
 globe:'<circle r="9"/><path d="M-9 0h18M0-9c-4 4-4 14 0 18M0-9c4 4 4 14 0 18"/>',
 branch:'<circle cx="-5" cy="-7" r="2.5"/><circle cx="-5" cy="7" r="2.5"/><circle cx="6" cy="-3" r="2.5"/><path d="M-5-4.5v9M6-.5c0 4-11 3-11 5"/>',
 doc:'<path d="M-7-10h9l5 5v15h-14z"/><path d="M-3-2h7M-3 3h7"/>',
 check:'<circle r="9"/><path d="M-4 0l3 3 6-6"/>',
 clock:'<circle r="9"/><path d="M0-5v5l4 3"/>',
 eye:'<path d="M-10 0c4-7 16-7 20 0-4 7-16 7-20 0z"/><circle r="3"/>',
 gear:'<circle r="4"/><path d="M0-10v4M0 6v4M-10 0h4M6 0h4M-7-7l3 3M4 4l3 3M7-7l-3 3M-4 4l-3 3"/>',
 bell:'<path d="M-7 5h14l-2-3V-2a5 5 0 0 0-10 0v4z"/><path d="M-2 8h4"/>',
 search:'<circle cx="-2" cy="-2" r="6"/><path d="M3 3l6 6"/>',
 user:'<circle cy="-5" r="4"/><path d="M-8 9c0-6 16-6 16 0"/>'};
function iconFor(s){ const t=s.toLowerCase();
 const R=[[/websocket|network|send|request|http|api|embed/,'globe'],[/server|driver|worker|jenkins|install|checkout/,'server'],[/database|vector|db\b|sql|json|data/,'db'],[/browser|chromium|page|tab|webkit/,'browser'],[/git|branch|merge|commit|push|pull request/,'branch'],[/file|download|feature|report|config|spec|tests\//,'doc'],[/assert|expect|pass|check|✓|enabled|result|answer/,'check'],[/wait|timeout|retry|stable|clock/,'clock'],[/visible|read|screenshot|trace|look|search|find/,'eye'],[/fixture|hook|setup|util|arrange|refine|plan/,'gear'],[/notify|alert|dialog/,'bell'],[/role|label|text|testid|locator|element|css|xpath/,'search'],[/user|you|role|context|learning|team/,'user'],[/code|click|act|test|call|function|step def/,'code'],[/run|start|trigger/,'play']];
 for(const [re,k] of R) if(re.test(t)) return k; return 'code'; }
let geo=null;
function buildStage(c){
 const n=Math.min(c.flow.length,6), N=[];
 const FDc=(window.FD||{})[c.id]||[];
 for(let i=0;i<n;i++){ const z=(i%2)?1.2:-0.3; N.push({x:i*3.4+z,y:-i*3.4+z,first:i===0}); }
 const SH=window.PWI_SHAPES;
 N.forEach((o,i)=>{ o.name=FDc[i]?FDc[i][0]:plain(c.flow[i]); o.kind=SH.kindOf(c.id,i,o.name+' · '+c.flow[i]);
  const big=o.kind==='users'; o.w=big?3:2.3; o.d=big?3:2.3; o.ph=0.45; o.h=SH.HEIGHT[o.kind]||1.6; o.x-=big?0.35:0; o.y-=big?0.35:0;
  o.cx=o.x+o.w/2; o.cy=o.y+o.d/2; o.top=iso(o.cx,o.cy,o.h);
  const P=[[0,0,0],[o.w,0,0],[0,o.d,0],[o.w,o.d,0],[0,0,o.h],[o.w,o.d,o.h],[o.w/2,o.d/2,o.h+0.9]].map(([a,b,z])=>iso(o.x+a,o.y+b,z));
  o.box=[Math.min(...P.map(p=>p[0]))-30,Math.min(...P.map(p=>p[1]))-60,Math.max(...P.map(p=>p[0]))+30,Math.max(...P.map(p=>p[1]))+48]; });
 const all=N.reduce((b,o)=>[Math.min(b[0],o.box[0]),Math.min(b[1],o.box[1]),Math.max(b[2],o.box[2]),Math.max(b[3],o.box[3])],[1e9,1e9,-1e9,-1e9]);
 const vb=[all[0]-60,all[1]-40,all[2]-all[0]+120,all[3]-all[1]+80];
 const wires=[], chips=[];
 for(let i=0;i<n-1;i++){ const a=N[i],b=N[i+1]; const A=iso(a.cx,a.cy,a.kind==='users'?0.4:0.02),B=iso(b.cx,b.cy,0.02);
  wires.push(`M${A[0].toFixed(1)} ${A[1].toFixed(1)} L${B[0].toFixed(1)} ${B[1].toFixed(1)}`);
  const ex=FDc[i+1]&&FDc[i+1][3]?plain(FDc[i+1][3]):plain(c.flow[i+1]); const txt=ex.length>26?ex.slice(0,25)+'…':ex;
  chips.push({x:(A[0]+B[0])/2-10,y:(A[1]+B[1])/2-30,t:txt}); }
 const people=(o)=>{ let s=''; [[0.7,0.8,'#f1c27d'],[1.5,0.6,'#a9d18e'],[1.1,1.7,'#d6894e'],[2.2,1.6,'#a9d18e'],[0.6,2.1,'#f1c27d']].forEach(([a,b,col])=>{const p=iso(o.x+a,o.y+b,o.h);s+=`<g class="person"><rect class="bd" x="${(p[0]-5).toFixed(1)}" y="${(p[1]-16).toFixed(1)}" width="10" height="15" rx="4.5" fill="${col}"/><circle class="hd" cx="${p[0].toFixed(1)}" cy="${(p[1]-21).toFixed(1)}" r="5"/></g>`}); return s; };
 const blocks=N.map((o,i)=>{ const L=labelLines(o.name,22);
  const sp=[0.3,0.55,0.8].map((f,j)=>{const p=iso(o.x+o.w*f,o.y+o.d*(1-f),o.h);return `<circle class="spark" style="animation-delay:${j*0.35}s" cx="${p[0].toFixed(1)}" cy="${p[1].toFixed(1)}" r="3"/>`}).join('');
  const nm=L.join(' '), bot=iso(o.x+o.w,o.y+o.d,0), lx=iso(o.cx,o.cy,0)[0], ly=SH.isIcon(o.kind)?iso(o.cx,o.cy,0)[1]+46:bot[1]+26;
  const face=`<g class="chipL"><rect x="${(lx-nm.length*3.9-16).toFixed(1)}" y="${(ly-12).toFixed(1)}" width="${(nm.length*7.8+32).toFixed(1)}" height="24" rx="12"/><text x="${lx.toFixed(1)}" y="${(ly+4).toFixed(1)}">${esc(nm)}</text></g>`;
  return `<g class="node" data-i="${i}"><g class="blk c${i%6} k-${o.kind}${o.kind==='users'?' plate':''}" data-i="${i}" role="button" tabindex="0" aria-label="Zoom in: ${esc(o.name)}">${sp}<ellipse class="ring" cx="${o.top[0].toFixed(1)}" cy="${o.top[1].toFixed(1)}" rx="${(T*1.6).toFixed(0)}" ry="${(T*0.9).toFixed(0)}"/>${SH.draw(o,o.kind)}${face}</g></g>`; }).join('');
 $('#lvStage').innerHTML=`<svg viewBox="${vb.map(v=>v.toFixed(0)).join(' ')}" role="img" aria-label="Animated isometric diagram of ${esc(c.t)}">
 <defs><marker id="lvArr" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0 0L10 5L0 10z" fill="var(--lin)"/></marker>${wires.map((d,i)=>`<path id="lw${i}" d="${d}"/>`).join('')}</defs>
 <g id="lvWires">${wires.map((d,i)=>`<path class="wire" data-w="${i}" d="${d}"/>`).join('')}</g>
 <g id="lvPk"></g>${blocks}
 <g id="lvChips">${chips.map((ch,i)=>`<g class="wchip" data-w="${i}" transform="translate(${ch.x.toFixed(1)},${ch.y.toFixed(1)})"><rect x="${(-ch.t.length*3.6-12).toFixed(1)}" y="-12" width="${(ch.t.length*7.2+24).toFixed(1)}" height="24" rx="12"/><text y="4">${esc(ch.t)}</text></g>`).join('')}</g>
 <g id="lvLab" style="opacity:0"><g class="lab float"><rect x="-66" y="-14" width="132" height="27" rx="13.5"/><text id="lvLabT" y="4">step</text></g></g>
 <g id="lvPctW"><g class="pct float d3"><rect width="96" height="28" rx="14"/><rect class="tr" x="12" y="11" width="40" height="6" rx="3"/><rect class="fi" id="lvFill" x="12" y="11" width="4" height="6" rx="3"/><text id="lvPct" x="60" y="19">0%</text></g></g>
 <g class="chk" id="lvChk" style="opacity:0"><circle r="14"/><path d="M-6 0l4 4 8-8"/></g>
 <g class="cur" id="lvCur"><g class="arrow"><path d="M0 0 L0 18 L5 13 L9 22 L12 20 L8 12 L15 12 Z" fill="var(--lpan)" stroke="var(--lin)" stroke-width="1.4" stroke-linejoin="round"/></g><circle class="rip" cx="0" cy="0" r="12"/></g>
 </svg>`;
 geo={N,n,vb,FDc,cam:vb,shown:-1};
}
function camFor(a){ const {N,vb}=geo; const b=N.slice(0,a+1).reduce((b,o)=>[Math.min(b[0],o.box[0]),Math.min(b[1],o.box[1]),Math.max(b[2],o.box[2]),Math.max(b[3],o.box[3])],[1e9,1e9,-1e9,-1e9]);
 const sv=$('#lvStage svg'), ar=sv&&sv.clientHeight?sv.clientWidth/sv.clientHeight:vb[2]/vb[3]; let w=Math.max(b[2]-b[0]+60,300), h=Math.max(b[3]-b[1]+20,w/ar); w=Math.max(w,h*ar); h=w/ar;
 return [(b[0]+b[2])/2-w/2,(b[1]+b[3])/2-h/2,w,h]; }
function paintStage(k,total){
 if(!geo) return; const {N,n}=geo; const a=Math.round(k*(n-1)/Math.max(1,total-1));
 document.querySelectorAll('#lvStage .node').forEach((g,i)=>{ const vis=i<=a; g.classList.toggle('hid',!vis); if(vis&&i>geo.shown){ g.classList.remove('drop'); void g.getBBox(); g.classList.add('drop'); } });
 document.querySelectorAll('#lvStage .blk').forEach((b,i)=>{b.classList.toggle('on',i===a);b.classList.toggle('done',i<a)});
 document.querySelectorAll('#lvStage .wire').forEach((w,i)=>{ w.classList.toggle('hid',i>=a); w.classList.toggle('on',i===a-1); w.classList.toggle('past',i<a-1); if(i===a-1) w.setAttribute('marker-end','url(#lvArr)'); else w.removeAttribute('marker-end'); });
 document.querySelectorAll('#lvStage .wchip').forEach((ch,i)=>{ ch.classList.toggle('hid',i>=a); ch.classList.toggle('past',i<a-1); });
 geo.shown=Math.max(geo.shown,a); if(a<geo.shown){ geo.shown=a; }
 const pk=$('#lvPk'); let s='';
 if(!reduce && a>0){ const i=a-1; s=`<circle class="pkt req" r="5.5"><animateMotion dur="1.6s" repeatCount="indefinite"><mpath href="#lw${i}"/></animateMotion></circle><circle class="pkt res" r="5.5"><animateMotion dur="1.6s" begin="0.8s" repeatCount="indefinite" keyPoints="1;0" keyTimes="0;1" calcMode="linear"><mpath href="#lw${i}"/></animateMotion></circle>`; }
 pk.innerHTML=s;
 const o=N[a], t=o.top;
 $('#lvLab').setAttribute('transform',`translate(${t[0].toFixed(0)},${(o.box[1]+22).toFixed(0)})`); $('#lvLab').style.opacity=1;
 $('#lvLabT').textContent=STEPS[k].lab.length>16?STEPS[k].lab.slice(0,15)+'…':STEPS[k].lab;
 $('#lvPctW').setAttribute('transform',`translate(${(o.box[2]-100).toFixed(0)},${(o.box[3]-30).toFixed(0)})`);
 const pct=Math.round((k+1)/total*100); $('#lvPct').textContent=pct+'%'; $('#lvFill').setAttribute('width',Math.max(4,40*pct/100));
 const cur=$('#lvCur'); cur.style.transform=`translate(${(t[0]+14).toFixed(0)}px,${(t[1]+8).toFixed(0)}px)`; cur.classList.remove('click'); void cur.getBBox(); setTimeout(()=>cur.classList.add('click'),reduce?0:900);
 const chk=$('#lvChk'), last=k===total-1; chk.setAttribute('transform',`translate(${(t[0]+60).toFixed(0)},${(o.box[1]+40).toFixed(0)})`); chk.style.opacity=last?1:0; chk.classList.remove('pop'); if(last){void chk.getBBox();chk.classList.add('pop')}
 geo.cam=camFor(a); if(zI<0) tweenVB(geo.cam);
 /* metric cards fill in as blocks are reached */
 $('#lvMet').innerHTML=N.slice(0,Math.min(n,5)).map((o,i)=>`<div class="met${i<=a?' got':''}${i===a?' now':''}">${esc(o.name.toUpperCase().slice(0,14))}<b>${i<a?'✓ done':i===a?'● now':'—'}</b></div>`).join('');
 return a;
}

/* ---------- voice ---------- */
let ACC=store.get('acc','en-in'), WHO=store.get('who','');
const synth=window.speechSynthesis; let voices=[];
const loadVoices=()=>{try{voices=synth?synth.getVoices():[]}catch(e){voices=[]} fillWho(); vnote()};
const norm=l=>(l||'').toLowerCase().replace('_','-');
const accVoices=a=>voices.filter(v=>norm(v.lang).startsWith(a));
const pickEn=()=>{ const list=accVoices(ACC); return list.find(v=>v.name===WHO)||list.find(v=>/google|natural|online|enhanced|premium/i.test(v.name))||list[0]
  ||voices.find(v=>norm(v.lang).startsWith('en-in'))||voices.find(v=>/^en-(us|gb)/.test(norm(v.lang)))||voices.find(v=>/^en/.test(norm(v.lang)))||null; };
const pick=lang=>lang==='te'?voices.find(v=>norm(v.lang).startsWith('te'))||null:pickEn();
const ACCN={'en-in':'Indian English','en-us':'US English','en-gb':'UK English'};
function fillWho(){ const sel=$('#lvWho'); if(!sel)return; document.querySelectorAll('[data-acc]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.acc===ACC));
  const list=accVoices(ACC); sel.innerHTML=list.length?list.map(v=>`<option value="${v.name.replace(/"/g,'&quot;')}">${v.name.replace(/\s*\(.*\)$/,'')}${/female|veena|heera|samantha|zira|aria|jenny|neerja/i.test(v.name)?' ♀':/male|rishi|ravi|daniel|alex|david|guy|prabhat/i.test(v.name)?' ♂':''}</option>`).join(''):'<option value="">No '+ACCN[ACC]+' voice on this device</option>';
  sel.disabled=!list.length; const cur=pickEn(); if(cur&&list.includes(cur)) sel.value=cur.name; }
function sample(){ stopVoice(); if(!synth)return; const v=pickEn(); const u=new SpeechSynthesisUtterance(`Hi! This is the ${ACCN[ACC]} voice${v?', '+v.name.replace(/\s*\(.*\)$/,''):''}. Playwright waits for elements automatically, so your tests stay stable.`);
  if(v){u.voice=v;u.lang=v.lang}else u.lang=ACC; u.rate=+$('#lvRate').value; try{synth.speak(u)}catch(e){} }
if(synth){loadVoices(); synth.onvoiceschanged=loadVoices;}
function voiceOpts(){ const v=$('#lvVoice'); if(!v)return; [...v.options].forEach(o=>{ if(o.value==='both'||o.value==='te'){o.disabled=EN();o.hidden=EN()} }); if(EN()&&(v.value==='both'||v.value==='te')) v.value='en'; }
function vnote(){ voiceOpts(); const m=$('#lvVoice')?.value; let t=''; if(!synth) t='This browser has no speech voice — captions only.'; else if((m==='both'||m==='te')&&!pick('te')) t='No Telugu voice on this device, so Telugu shows as text. (Android/Chrome usually has one under Settings › Text-to-speech.)'; else if(m!=='off'&&m!=='te'&&!accVoices(ACC).length) t=`No ${ACCN[ACC]} voice on this device, so another English voice is used. (Indian English: Mac/iPhone have Rishi & Veena, Windows has Heera & Ravi, Android has it under Text-to-speech.)`; else t='Pick an accent, tap 🔊 Sample, then press ▶ Play: each step is read aloud and moves on by itself.'; const e=$('#lvVnote'); if(e) e.textContent=t; }
let playing=false, utterTimer=null, token=0;
function stopVoice(){ token++; clearTimeout(utterTimer); try{synth&&synth.cancel()}catch(e){} $('#lvCard')?.classList.remove('speak'); }
function say(parts,done){ const my=++token; const mode=$('#lvVoice').value; const rate=+$('#lvRate').value;
 const q=parts.filter(p=>p.text&&(mode==='off'?false:mode==='en'?p.lang==='en':mode==='te'?p.lang==='te':true)).filter(p=>p.lang==='en'||pick('te'));
 const fallback=()=>{const len=parts.reduce((s,p)=>s+(p.text||'').length,0);utterTimer=setTimeout(()=>{if(my===token)done()},Math.max(3500,len*55/rate))};
 if(!synth||!q.length){fallback();return}
 $('#lvCard').classList.add('speak'); let i=0;
 const next=()=>{ if(my!==token)return; if(i>=q.length){$('#lvCard').classList.remove('speak');done();return}
  const p=q[i++]; const u=new SpeechSynthesisUtterance(p.text); const v=pick(p.lang); if(v){u.voice=v;u.lang=v.lang}else u.lang=p.lang==='te'?'te-IN':'en-IN'; u.rate=rate;
  u.onend=()=>setTimeout(next,250); u.onerror=()=>setTimeout(next,250); synth.speak(u); };
 next();
}

/* ---------- state + render ---------- */
let cI=0,qI=0,k=0,STEPS=[];
const C=()=>CH[cI], Q=()=>C().qs[qI];
function tree(){ $('#lvTree').innerHTML=CH.map((c,ci)=>{ const sn=c.qs.filter((_,i)=>seen[c.id+':'+i]).length; return `<button class="lch" data-cg="${ci}" aria-expanded="${ci===cI}"><span>${ci===cI?'▾':'▸'}</span><span class="fd" style="background:${COLORS[ci%COLORS.length]}"></span>${esc(c.code||String(c.id).padStart(2,'0'))} ${esc(c.t.split(/[&(]/)[0].trim())}<span class="ct">${sn}/${c.qs.length}</span></button>${ci===cI?`<div class="lqs">${c.qs.map((q,i)=>`<button class="lq${i===qI?' cur':''}" data-qg="${i}"><span class="ok">${seen[c.id+':'+i]?'✓':(window.PWI_ICO?PWI_ICO((window.REVIEW[q.r]||{}).i,14):'·')}</span><span>${esc(q.q.length>46?q.q.slice(0,44)+'…':q.q)}</span></button>`).join('')}</div>`:''}`}).join('');
 const tot=CH.reduce((s,c)=>s+c.qs.length,0), sn=Object.keys(seen).length; $('#lvProg').textContent=`${sn} / ${tot}`; const lt=$('#lvTot'); if(lt) lt.textContent=tot+' lessons';
 const cur=$('#lvTree .lq.cur'); if(cur) cur.scrollIntoView({block:'nearest'}); }
function load(ci,qi,autoplay){ stopVoice(); cI=ci;qI=qi;k=0; const c=C(),q=Q(); STEPS=buildSteps(c,q);
 $('#lvCrumb').textContent=`${c.mod?c.mod+'  /  ':''}${c.code||c.id} ${c.t}  /  Question ${qi+1} of ${c.qs.length}`;
 $('#lvTitle').textContent=q.q;
 const mins=Math.max(2,Math.round(STEPS.reduce((s,x)=>s+(x.say||'').length+(x.te||'').length,0)/700));
 $('#lvChips').innerHTML=`${window.PWI_ICO?`<span class="chip p">${PWI_ICO((window.REVIEW[q.r]||{}).i,14)} ${esc((window.REVIEW[q.r]||{}).t||'')}</span>`:''}<span class="chip">⏱ ${mins} min</span><span class="chip g">${c.p===3?'Must-know':c.p===2?'High priority':'Good to know'}</span><span class="chip p">${STEPS.length} steps</span>`;
 $('#lvSub').textContent=`${q.r} · ${q.type||''} question · ${EN()?'English':'English + తెలుగు'} · voice narration`;
 $('#lvLearn').innerHTML=c.rev.map((r,ri)=>`<label><input type="checkbox" data-lr="c${c.id}r${ri}"${rc['c'+c.id+'r'+ri]?' checked':''}>${fmt(r)}</label>`).join('');
 zI=-1; buildStage(c); tree(); go(0); if(autoplay) play(true); }
function go(n){ if(zI>=0) zoomOut(); stopVoice(); k=Math.max(0,Math.min(STEPS.length-1,n)); const s=STEPS[k], last=k===STEPS.length-1;
 $('#lvTrack').innerHTML=STEPS.map((x,i)=>`<button class="stp${i<k?' done':''}${i===k?' cur':''}" data-st="${i}" aria-label="Step ${i+1}: ${esc(x.lab)}"><b>${i+1}</b><span>${esc(x.lab)}</span></button>`).join('');
 $('#lvCount').textContent=`Step ${k+1} of ${STEPS.length}`;
 const nA=geo?Math.round(k*(geo.n-1)/Math.max(1,STEPS.length-1)):0, nd=geo&&geo.FDc[nA];
 const prevA=geo&&k>0?Math.round((k-1)*(geo.n-1)/Math.max(1,STEPS.length-1)):-1;
 const good=nd?`<div class="good"><p class="ki">GOOD TO KNOW · ${esc(nd[0])}</p><p style="margin:0">${esc(nd[1].split(/(?<=\.)\s/)[0])}</p></div>`:'';
 const changed=geo?`<p class="ki" style="margin:10px 0 4px">WHAT CHANGED</p><ul class="chg">${nA!==prevA?`<li>+ ${esc(geo.N[nA].name)} added to the diagram</li>`:''}<li>Now explaining: ${esc(STEPS[k].lab)}</li>${nA>0?`<li>Link: ${esc(geo.N[nA-1].name)} → ${esc(geo.N[nA].name)}</li>`:''}</ul>`:'';
 const nextQ=qI<C().qs.length-1?'Next question':(cI<CH.length-1?'Next chapter':'Finish');
 $('#lvCard').innerHTML=`<div class="stephd"><span>STEP ${k+1} / ${STEPS.length}</span><span class="tagx">${esc(s.tag)}</span></div><h3>${esc(s.title)}</h3>${s.html}
 ${good}${changed}<div class="keyidea"><svg width="22" height="22" viewBox="0 0 24 24" aria-hidden="true"><path d="M9 18h6M10 21h4M12 3a6 6 0 0 0-4 10.5c.7.7 1 1.5 1 2.5h6c0-1 .3-1.8 1-2.5A6 6 0 0 0 12 3z" fill="none" stroke="currentColor" stroke-width="1.6"/></svg><div>${EN()?`<p class="ki">KEY IDEA</p><p style="margin:0;font-size:13.5px">${fmt(sentences(Q().a)[0])}</p>`:`<p class="ki">KEY IDEA · తెలుగు</p><p class="te" style="margin:0;font-size:13.5px">${fmt(Q().te)}</p>`}</div></div>
 <div class="nav2"><button id="lvBack"${k===0?' disabled':''}>← Back</button><button class="nx" id="lvNext"><span>${last?nextQ:'Next: '+esc(STEPS[k+1].lab)}</span><span>→</span></button></div>
 <div class="keys"><kbd>←</kbd> <kbd>→</kbd> step · <kbd>R</kbd> replay · <kbd>Space</kbd> pause</div>`;
 paintStage(k,STEPS.length);
 const rv=C().rev, upto=Math.floor((k+1)/STEPS.length*rv.length); let ch=false; for(let i=0;i<upto;i++){ const key='c'+C().id+'r'+i; if(!rc[key]){rc[key]=true;ch=true} } if(ch){ store.set('rc',rc); document.querySelectorAll('#lvLearn input').forEach(x=>{ if(rc[x.dataset.lr]) x.checked=true; const o=document.querySelector(`input[data-r="${x.dataset.lr}"]`); if(o&&rc[x.dataset.lr]) o.checked=true; }); }
 if(last){ seen[C().id+':'+qI]=1; store.set('seen',seen); tree(); }
 if(playing) speakStep(); }
function speakStep(){ const s=STEPS[k]; say([{lang:'en',text:s.say},{lang:'te',text:s.te}],()=>{ if(!playing)return; if(k<STEPS.length-1) setTimeout(()=>{if(playing)go(k+1)},reduce?0:600); else { playing=false; $('#lvPlay').textContent='▶ Play'; } }); }
function play(on){ playing=on; $('#lvPlay').textContent=on?'❚❚ Pause':'▶ Play'; if(on) speakStep(); else stopVoice(); }
function nextQ(){ if(qI<C().qs.length-1) load(cI,qI+1,playing); else if(cI<CH.length-1) load(cI+1,0,playing); else close(); }
function open(ci,qi){ lv.classList.add('open'); document.body.style.overflow='hidden'; load(ci,qi,false); $('#lvClose').focus({preventScroll:true}); }
function close(){ play(false); lv.classList.remove('open'); document.body.style.overflow=''; }


/* ---------- zoom into a block ---------- */
let zI=-1, zAnim=0;
function tweenVB(to){ const svg=$('#lvStage svg'); if(!svg)return; const from=svg.getAttribute('viewBox').split(' ').map(Number); cancelAnimationFrame(zAnim);
 if(reduce){svg.setAttribute('viewBox',to.map(v=>v.toFixed(1)).join(' '));return}
 const t0=performance.now(), D=650, ease=t=>t<.5?2*t*t:1-Math.pow(-2*t+2,2)/2;
 const step=now=>{ const t=Math.min(1,(now-t0)/D), e=ease(t); svg.setAttribute('viewBox',from.map((f,i)=>(f+(to[i]-f)*e).toFixed(1)).join(' ')); if(t<1) zAnim=requestAnimationFrame(step); }; zAnim=requestAnimationFrame(step); }
function zoomTo(i){ if(!geo)return; play(false); const {N,n,vb,FDc}=geo; const vis=geo.shown+1; zI=((i%vis)+vis)%vis; const o=N[zI], d=FDc[zI]||[plain(C().flow[zI]),plain(C().flow[zI]),'',''];
 const t=o.top, w=Math.min(geo.cam[2],vb[2]*0.42), h=w*vb[3]/vb[2]; tweenVB([t[0]-w*0.34,t[1]-h*0.42,w,h]);
 document.querySelectorAll('#lvStage .blk').forEach((b,j)=>{b.classList.toggle('dim',j!==zI);b.classList.toggle('open',j===zI)});
 const p=$('#lvZ'); p.hidden=false; p.classList.remove('in'); void p.offsetWidth; p.classList.add('in');
 p.innerHTML=`<div class="zh"><span class="tagx">Block ${zI+1} / ${geo.shown+1}</span><button id="lvZx" aria-label="Zoom out">✕ Zoom out</button></div>
 <h4>${esc(d[0])}</h4><p class="zl">${esc(C().flow[zI])}</p>
 <p class="zd l1"><b>Definition.</b> ${esc(d[1])}</p>
 ${EN()?'':`<div class="ztl l2"><p class="ki">తెలుగు</p><p class="te">${esc(d[2])}</p></div>`}
 ${d[3]?`<pre class="zex l3">${esc(d[3])}</pre>`:''}
 <div class="znav"><button id="lvZp">← Prev block</button><button id="lvZr">🔊 Read</button><button id="lvZn">Next block →</button></div>`;
 p.querySelector('#lvZx').focus({preventScroll:true}); }
function zoomOut(){ if(zI<0||!geo)return; zI=-1; stopVoice(); tweenVB(geo.cam); document.querySelectorAll('#lvStage .blk').forEach(b=>b.classList.remove('dim','open')); const p=$('#lvZ'); p.hidden=true; p.innerHTML=''; }
function readZoom(){ if(zI<0)return; const d=geo.FDc[zI]; if(!d)return; say([{lang:'en',text:d[0]+'. '+d[1]},{lang:'te',text:EN()?'':d[2]}],()=>{}); }
lv.addEventListener('click',e=>{ const t=e.target;
 if(t.closest('#lvZx')) return zoomOut();
 if(t.closest('#lvZp')) return zoomTo(zI-1);
 if(t.closest('#lvZn')) return zoomTo(zI+1);
 if(t.closest('#lvZr')) return readZoom();
 const b=t.closest('#lvStage .blk'); if(b&&!b.closest('.hid')){ e.stopPropagation(); zoomTo(+b.dataset.i); } });
lv.addEventListener('keydown',e=>{ const b=e.target.closest&&e.target.closest('#lvStage .blk'); if(b&&(e.key==='Enter'||e.key===' ')){e.preventDefault();e.stopPropagation();zoomTo(+b.dataset.i)} },true);

/* ---------- events ---------- */
document.addEventListener('click',e=>{ const b=e.target.closest('[data-lesson]'); if(!b)return; e.preventDefault(); e.stopPropagation(); const [c,q]=b.dataset.lesson.split(':').map(Number); open(CH.findIndex(x=>x.id===c),q); },true);
lv.addEventListener('click',e=>{ const t=e.target;
 if(t.closest('#lvClose')||t.closest('#lvAll')) return close();
 if(t.closest('#lvNext')) return k<STEPS.length-1?go(k+1):nextQ();
 if(t.closest('#lvBack')) return go(k-1);
 if(t.closest('#lvReplay')){ play(false); go(0); return play(true); }
 if(t.closest('#lvPlay')) return play(!playing);
 const st=t.closest('[data-st]'); if(st) return go(+st.dataset.st);
 const cg=t.closest('[data-cg]'); if(cg) return load(+cg.dataset.cg,0,false);
 const qg=t.closest('[data-qg]'); if(qg) return load(cI,+qg.dataset.qg,false);
});
lv.addEventListener('click',e=>{ const a=e.target.closest('[data-acc]'); if(a){ ACC=a.dataset.acc; WHO=''; store.set('acc',ACC); store.set('who',''); fillWho(); vnote(); sample(); } if(e.target.closest('#lvSample')) sample(); });
lv.addEventListener('change',e=>{ if(e.target.id==='lvWho'){ WHO=e.target.value; store.set('who',WHO); sample(); return; } const r=e.target.dataset.lr; if(r){ rc[r]=e.target.checked; store.set('rc',rc); const o=document.querySelector(`input[data-r="${r}"]`); if(o)o.checked=e.target.checked; } if(e.target.id==='lvVoice'){ vnote(); if(playing){stopVoice();speakStep()} } });
window.addEventListener('keydown',e=>{ if(!lv.classList.contains('open'))return; if(/SELECT|INPUT|TEXTAREA/.test(e.target.tagName))return; e.stopImmediatePropagation();
 if(zI>=0){ if(e.key==='Escape'||e.key==='z'){zoomOut();return} if(e.key==='ArrowRight'){e.preventDefault();zoomTo(zI+1);return} if(e.key==='ArrowLeft'){e.preventDefault();zoomTo(zI-1);return} }
 if(e.key==='ArrowRight'){e.preventDefault(); k<STEPS.length-1?go(k+1):nextQ();}
 else if(e.key==='ArrowLeft'){e.preventDefault();go(k-1)}
 else if(e.key==='r'||e.key==='R'){play(false);go(0);play(true)}
 else if(e.key===' '){e.preventDefault();play(!playing)}
 else if(e.key==='Escape')close(); },true);
vnote();
document.addEventListener('pwi-lang',()=>{ vnote(); if(lv.classList.contains('open')){ const keep=k; load(cI,qI,false); go(Math.min(keep,STEPS.length-1)); } });
lv.querySelectorAll('.langsel').forEach(x=>x.value=window.PWI_LANG||'both');
}
