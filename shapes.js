/* Isometric objects chosen by meaning (laptop, server, database, docs, globe, hexagon engine, badges…) */
window.PWI_SHAPES = (function(){
const T=40, C30=Math.cos(Math.PI/6);
const iso=(x,y,z)=>[(x-y)*C30*T,(x+y)*0.5*T-z*T];
const f=v=>v.toFixed(1);
const poly=(P,cls,extra)=>`<path class="${cls}" d="M${P.map(p=>f(p[0])+','+f(p[1])).join(' ')}Z"${extra||''}/>`;
function box(x,y,w,d,h,z0,lidTop){ z0=z0||0; const P=(a,b,c)=>iso(a,b,c);
 const top=[P(x,y,z0+h),P(x+w,y,z0+h),P(x+w,y+d,z0+h),P(x,y+d,z0+h)], left=[P(x,y+d,z0),P(x+w,y+d,z0),P(x+w,y+d,z0+h),P(x,y+d,z0+h)], right=[P(x+w,y,z0),P(x+w,y+d,z0),P(x+w,y+d,z0+h),P(x+w,y,z0+h)];
 return poly(left,'fl')+poly(right,'fr')+(lidTop?`<g class="lid">${poly(top,'ft')}</g>`:poly(top,'ft')); }
/* screen-space glyphs (drawn upright, like the reference's icons) */
const G={
 check:'<circle r="17" class="gb"/><path d="M-8 0l5 5 11-11"/>',
 clock:'<circle r="17" class="gb"/><path d="M0-10v10l7 5"/><path d="M0-17v3M17 0h-3M0 17v-3M-17 0h3"/>',
 branch:'<circle r="17" class="gb"/><circle cx="-6" cy="-8" r="3"/><circle cx="-6" cy="9" r="3"/><circle cx="7" cy="-3" r="3"/><path d="M-6-5v11M7 0c0 5-13 3-13 7"/>',
 lens:'<circle cx="-3" cy="-3" r="12" class="gb"/><path d="M6 6l11 11" style="stroke-width:5"/><path d="M-9-6a7 7 0 0 1 6-4"/>',
 bell:'<path d="M-13 9h26l-4-5V-3a9 9 0 0 0-18 0v7z" class="gb"/><path d="M-4 13h8"/><path d="M0-15v3"/>',
 bulb:'<path d="M-6 11h12M-4 16h8M0-17a12 12 0 0 0-7 21c1 1 1 3 1 4h12c0-1 0-3 1-4A12 12 0 0 0 0-17z" class="gb"/><path d="M-3 4l3-5 3 5"/>',
 gear:'<circle r="10" class="gb"/><circle r="4"/><path d="M0-17v6M0 11v6M-17 0h6M11 0h6M-12-12l4 4M8 8l4 4M12-12l-4 4M-8 8l-4 4"/>',
 play:'<circle r="17" class="gb"/><path d="M-5-8v16l13-8z" class="gk"/>',
 chart:'<rect x="-17" y="-17" width="34" height="34" rx="6" class="gb"/><path d="M-9 9V1M-2 9V-8M5 9V-3M12 9V-11" style="stroke-width:4"/>',
 person:'<circle r="17" class="gb"/><circle cy="-5" r="5"/><path d="M-9 11c0-8 18-8 18 0"/>',
 pkg:'<path d="M0-17l15 8v17L0 16l-15-8V-9z" class="gb"/><path d="M-15-9L0-1l15-8M0-1v17M-7-13l15 8"/>',
 click:'<circle r="17" class="gb"/><path d="M-4-9v18l5-5 4 8 3-1.5-4-8h7z" class="gk"/>',
 form:'<rect x="-19" y="-15" width="38" height="30" rx="4" class="gb"/><path d="M-13-7h12"/><rect x="-13" y="-1" width="26" height="9" rx="2"/><path d="M-10 3.5h5"/>',
 tag:'<path d="M-17-8v-9h9l17 17-9 9z" class="gb"/><circle cx="-11" cy="-11" r="2.5"/><path d="M-3 2l6 6M1-2l6 6"/>',
 chat:'<path d="M-18-12a4 4 0 0 1 4-4h28a4 4 0 0 1 4 4v15a4 4 0 0 1-4 4H-4l-8 7v-7h-2a4 4 0 0 1-4-4z" class="gb"/><path d="M-10-6h20M-10 0h13"/>',
 tree:'<rect x="-6" y="-18" width="12" height="9" rx="2" class="gb"/><rect x="-18" y="8" width="12" height="9" rx="2" class="gb"/><rect x="6" y="8" width="12" height="9" rx="2" class="gb"/><path d="M0-9v8M-12 8v-5h24v5"/>',
 spin:'<circle r="17" class="gb"/><path d="M0-10a10 10 0 1 1-10 10" class="spinarc"/><path d="M-10 0l-3-5M-10 0l5-2"/>',
 eye:'<path d="M-19 0c6-11 32-11 38 0-6 11-32 11-38 0z" class="gb"/><circle r="6"/><circle r="2" class="gk"/>',
 x:'<circle r="17" class="gb"/><path d="M-7-7l14 14M7-7l-14 14" style="stroke-width:3.4"/>',
 list:'<rect x="-15" y="-18" width="30" height="36" rx="4" class="gb"/><path d="M-9-8l2 2 4-4M-9 3l2 2 4-4M1-7h7M1 4h7M-8 12h16"/>',
 trash:'<path d="M-12-9h24l-2 25h-20z" class="gb"/><path d="M-16-12h32M-5-16h10M-5-4v14M5-4v14"/>',
 link:'<circle r="17" class="gb"/><rect x="-14" y="-5" width="15" height="10" rx="5" transform="rotate(-35)"/><rect x="-1" y="-5" width="15" height="10" rx="5" transform="rotate(-35)"/>',
 cloud:'<path d="M-12 10a8 8 0 0 1-1-16 11 11 0 0 1 21-3 8 8 0 0 1 4 15z" class="gb"/><path d="M0 7V-4M-4 0l4-4 4 4"/>',
 rocket:'<path d="M0-19c8 6 9 18 5 26h-10c-4-8-3-20 5-26z" class="gb"/><circle cy="-6" r="3"/><path d="M-5 5l-7 6 3-9M5 5l7 6-3-9M-3 10l3 7 3-7"/>',
 lock:'<rect x="-14" y="-3" width="28" height="21" rx="4" class="gb"/><path d="M-8-3v-6a8 8 0 0 1 16 0v6"/><circle cy="6" r="2.6" class="gk"/><path d="M0 8v4"/>',
 terminal:'<rect x="-20" y="-14" width="40" height="28" rx="4" class="gt"/><path d="M-13-4l6 4-6 4M-3 7h11" style="stroke:#a9d18e"/>'};
function glyphOn(o,kind){ const t=iso(o.cx,o.cy,0); return `<g class="lid"><g transform="translate(${f(t[0])},${f(t[1]-34)}) scale(2.8)"><g class="glyph g-${kind}">${G[kind]}</g></g></g>`; }
/* icon only: no platform underneath */
function pedestal(o,kind){ const t=iso(o.cx,o.cy,0); return `<rect x="${f(t[0]-54)}" y="${f(t[1]-86)}" width="108" height="100" fill="transparent" stroke="none"/>`+glyphOn(o,kind); }
const D={
 laptop(o){ const b=box(o.x,o.y,o.w,o.d,0.22); const x=o.x,y=o.y+0.15,w=o.w,z=0.22,H=1.55, P=(a,c)=>iso(x+a,y,z+c);
  const scr=[P(0,0),P(w,0),P(w,H),P(0,H)], inn=[P(0.14,0.14),P(w-0.14,0.14),P(w-0.14,H-0.14),P(0.14,H-0.14)];
  let lines=''; [0.35,0.6,0.85,1.1].forEach((h,i)=>{const a=P(0.35,H-h),c=P(0.35+(i%2?0.9:1.4),H-h);lines+=`<path class="sl${i%3}" d="M${f(a[0])} ${f(a[1])}L${f(c[0])} ${f(c[1])}"/>`});
  const keys=[0.5,0.9,1.3].map(k=>{const a=iso(o.x+0.3,o.y+k,0.23),c=iso(o.x+o.w-0.3,o.y+k,0.23);return `<path class="key" d="M${f(a[0])} ${f(a[1])}L${f(c[0])} ${f(c[1])}"/>`}).join('');
  return b+keys+`<g class="lid">${poly(scr,'fr')}${poly(inn,'scrn')}${lines}</g>`; },
 browser(o){ const b=box(o.x,o.y,o.w,o.d,0.25); const x=o.x+0.15,y=o.y+o.d*0.45,w=o.w-0.3,z=0.25,H=1.9, P=(a,c)=>iso(x+a,y,z+c);
  const pan=[P(0,0),P(w,0),P(w,H),P(0,H)], bar=[P(0,H-0.32),P(w,H-0.32),P(w,H),P(0,H)], inn=[P(0.12,0.12),P(w-0.12,0.12),P(w-0.12,H-0.42),P(0.12,H-0.42)];
  const dots=[0.18,0.36,0.54].map((a,i)=>{const p=P(a,H-0.16);return `<circle cx="${f(p[0])}" cy="${f(p[1])}" r="2.6" fill="${['#e0457b','#f1c27d','#a9d18e'][i]}"/>`}).join('');
  const blk=[P(0.3,H-0.75),P(w-0.4,H-0.75),P(w-0.4,H-1.2),P(0.3,H-1.2)];
  return b+`<g class="lid">${poly(pan,'fr')}${poly(inn,'scrn')}${poly(bar,'ft')}${dots}${poly(blk,'sblk')}</g>`; },
 server(o){ const x=o.x+0.2,y=o.y+0.2,w=o.w-0.4,d=o.d-0.4,H=2.3; let s=box(x,y,w,d,H,0,true);
  [0.55,1.1,1.65].forEach(z=>{const a=iso(x,y+d,z),c=iso(x+w,y+d,z),a2=iso(x+w,y,z),c2=iso(x+w,y+d,z);s+=`<path class="rack" d="M${f(a[0])} ${f(a[1])}L${f(c[0])} ${f(c[1])}M${f(a2[0])} ${f(a2[1])}L${f(c2[0])} ${f(c2[1])}"/>`});
  [0.28,0.83,1.38,1.93].forEach((z,i)=>{const p=iso(x+0.3,y+d,z);s+=`<circle class="led${i%2}" cx="${f(p[0])}" cy="${f(p[1])}" r="2.6"/>`});
  return s; },
 db(o){ const c=iso(o.cx,o.cy,0), H=2.0*T, rx=o.w*T*0.62, ry=rx*0.5, yt=c[1]-H;
  const body=`<path class="fl" d="M${f(c[0]-rx)} ${f(yt)}L${f(c[0]-rx)} ${f(c[1])}A${f(rx)} ${f(ry)} 0 0 0 ${f(c[0]+rx)} ${f(c[1])}L${f(c[0]+rx)} ${f(yt)}Z"/>`;
  const bands=[0.33,0.66].map(k=>`<path class="band" d="M${f(c[0]-rx)} ${f(yt+H*k)}A${f(rx)} ${f(ry)} 0 0 0 ${f(c[0]+rx)} ${f(yt+H*k)}"/>`).join('');
  return body+bands+`<g class="lid"><ellipse class="ft" cx="${f(c[0])}" cy="${f(yt)}" rx="${f(rx)}" ry="${f(ry)}"/></g>`; },
 docs(o){ let s=''; for(let i=0;i<3;i++){ const sh=i*0.28; s+= i<2? box(o.x+sh,o.y-sh,o.w-0.3,o.d-0.3,0.2,i*0.24) : `<g class="lid">${box(o.x+sh,o.y-sh,o.w-0.3,o.d-0.3,0.2,i*0.24)}${[0.4,0.75,1.1].map(k=>{const a=iso(o.x+sh+0.35,o.y-sh+k,0.68),c=iso(o.x+sh+o.w-0.75,o.y-sh+k,0.68);return `<path class="dl" d="M${f(a[0])} ${f(a[1])}L${f(c[0])} ${f(c[1])}"/>`}).join('')}</g>`; } return s; },
 hex(o){ const R=o.w*0.58, H=1.45, pts=[...Array(6)].map((_,k)=>{const a=Math.PI/3*k+Math.PI/6;return [o.cx+R*Math.cos(a),o.cy+R*Math.sin(a)]});
  const sides=[]; for(let k=0;k<6;k++){ const p=pts[k],q=pts[(k+1)%6]; const nx=(p[1]+q[1])/2-o.cy+(p[0]+q[0])/2-o.cx; if(nx<=0.01) continue; sides.push(poly([iso(p[0],p[1],0),iso(q[0],q[1],0),iso(q[0],q[1],H),iso(p[0],p[1],H)], ((p[0]+q[0])/2-o.cx)>((p[1]+q[1])/2-o.cy)?'fr':'fl')); }
  const top=pts.map(p=>iso(p[0],p[1],H)); const t=iso(o.cx,o.cy,H);
  return sides.join('')+`<g class="lid">${poly(top,'ft')}<g transform="translate(${f(t[0])},${f(t[1])}) scale(0.9,0.55)"><g class="glyph"><circle r="12" class="gb"/><circle r="5"/><path d="M0-20v6M0 14v6M-20 0h6M14 0h6M-14-14l4 4M10 10l4 4M14-14l-4 4M-10 10l-4 4"/></g></g></g>`; },
 globe(o){ const t=iso(o.cx,o.cy,0), r=T*1.05, cy=t[1]-r-6;
  return `<rect x="${f(t[0]-r-10)}" y="${f(cy-r-10)}" width="${f(2*r+20)}" height="${f(2*r+24)}" fill="transparent" stroke="none"/><g class="lid"><g transform="translate(${f(t[0])},${f(cy)})"><g class="globe"><circle r="${f(r)}" class="gl"/><ellipse rx="${f(r*0.42)}" ry="${f(r)}"/><path d="M${f(-r)} 0H${f(r)}M${f(-r*0.86)} ${f(-r*0.5)}H${f(r*0.86)}M${f(-r*0.86)} ${f(r*0.5)}H${f(r*0.86)}"/><path class="orb" d="M${f(-r*1.35)} ${f(r*0.2)}A${f(r*1.35)} ${f(r*0.45)} 0 0 0 ${f(r*1.35)} ${f(-r*0.2)}"/></g></g></g>`; },
 users(o){ let s=box(o.x,o.y,o.w,o.d,0.4); [[0.7,0.8,'#f1c27d'],[1.5,0.6,'#a9d18e'],[1.1,1.7,'#d6894e'],[2.2,1.6,'#a9d18e'],[0.6,2.1,'#f1c27d']].forEach(([a,b,col])=>{const p=iso(o.x+a,o.y+b,0.4);s+=`<g class="person"><rect class="bd" x="${f(p[0]-5)}" y="${f(p[1]-16)}" width="10" height="15" rx="4.5" fill="${col}"/><circle class="hd" cx="${f(p[0])}" cy="${f(p[1]-21)}" r="5"/></g>`}); return `<g class="lid">${s}</g>`; }
};
const KINDS={
1:['users','person','laptop','chart','bulb'],
2:['laptop','hex','pkg','globe','server','browser'],
3:['lens','person','form','chat','tag','tree'],
4:['clock','click','browser','spin','check'],
5:['clock','click','pkg','tag','docs'],
6:['laptop','eye','check','spin','x'],
7:['click','tree','eye','clock','form','check'],
8:['docs','list','server','hex','pkg','chart'],
9:['list','hex','browser','person','chart'],
10:['x','eye','lens','terminal','bulb','spin'],
11:['docs','pkg','browser','gear','db','server'],
12:['laptop','spin','clock','check','terminal'],
13:['db','click','clock','check','trash'],
14:['form','globe','pkg','check','docs','link'],
15:['docs','laptop','pkg','server','browser','chart'],
16:['cloud','branch','tag','rocket','chat','check'],
17:['clock','branch','pkg','terminal','chart','bell'],
18:['chat','list','laptop','check','users','bulb'],
19:['person','hex','db','docs','bulb','check']};
const HEIGHT={laptop:1.8,browser:2.2,server:2.3,db:2.0,docs:0.9,hex:1.45,globe:2.1,users:0.6,check:1.5,clock:1.5,branch:1.5,lens:1.5,bell:1.5,bulb:1.5,gear:1.5,play:1.5,terminal:1.5,chart:1.5,person:1.5,pkg:1.5,click:1.5,form:1.5,tag:1.5,chat:1.5,tree:1.5,spin:1.5,eye:1.5,x:1.5,list:1.5,trash:1.5,link:1.5,cloud:1.5,lock:1.5,rocket:1.5};
const RULES=[
 [/git |git$|branch|commit|push|pull request|merge →|merge$/i,'branch'],
 [/npm|npx|--headed|--debug|repeat-each|command|terminal|reproduce/i,'terminal'],
 [/getby|locator|xpath|css|testid|label|placeholder|need an element|find|search|trace|read error|screenshot|read the element|visible\?|vector search/i,'lens'],
 [/notify|dialog|alert|slack/i,'bell'],
 [/learning|lesson|idea|retro|tip/i,'bulb'],
 [/context|team|users?\b|you\b|refine|review \/ demo|suite of|test suite/i,'users'],
 [/browser|chromium|webkit|firefox|new ?page|new tab|tab\b|page\.click|click the link|click download/i,'browser'],
 [/server|driver|worker|jenkins|checkout|install|own browser|process/i,'server'],
 [/database|vector|json|test-data|data\b|storage|chunks|embed/i,'db'],
 [/file|feature|report|config|spec|tests\/|document|pages\/|reporter|download object|saveas|step def/i,'docs'],
 [/websocket|network|send|request|api|http|link|chain|merged/i,'globe'],
 [/runner|hook|fixture|client library|promise|arrange|utils|split|context\b|own context|planning|development/i,'hex'],
 [/assert|expect|pass|✓|result|answer|enabled|matches|merge|fulfilled|done/i,'check'],
 [/wait|timeout|retry|stable|pending|await|attached/i,'clock'],
 [/code|action|act\b|call|question|role|start|trigger|testing/i,'laptop']];
function kindFor(text){ for(const [re,k] of RULES) if(re.test(text)) return k; return 'gear'; }
function draw(o,kind){ return D[kind]?D[kind](o):pedestal(o,kind); }
const kindOf=(ch,i,text)=>{const K=window.PWI_KINDS||KINDS;return (K[ch]&&K[ch][i])||kindFor(text)};
const isIcon=k=>!D[k]||k==='globe';
return {kindFor, kindOf, draw, HEIGHT, iso, T, isIcon};
})();
