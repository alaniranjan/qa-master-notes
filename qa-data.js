/* Builds the lesson/review data model (CH, FD, kinds, icons) from the notebook's own data: QB, TF, TI, QTE. */
(function(){
const MODS=[
{t:'M1 · JavaScript Fundamentals',x:[[3,'Variables: var, let, const'],[3,'Data types & operators'],[3,'Functions & arrow functions'],[3,'Conditions & loops'],[3,'Arrays & objects'],[3,'map, filter, reduce'],[2,'Destructuring, spread & rest'],[2,'Callbacks'],[3,'Promises'],[3,'async / await'],[3,'Exception handling (try/catch)'],[3,'Classes & objects'],[2,'OOP concepts'],[2,'Inheritance & encapsulation'],[3,'Modules: import / export']]},
{t:'M2 · TypeScript',x:[[3,'Types & interfaces'],[2,'Generics'],[2,'Enums'],[3,'Access modifiers (public/private/readonly)']]},
{t:'M3 · Playwright Automation',x:[[3,'What is Playwright?'],[3,'Architecture & working'],[3,'Installation & setup'],[1,'JS vs TS with Playwright'],[3,'Locators & selectors'],[3,'Browser, BrowserContext, Page'],[3,'Actions & assertions'],[3,'Auto-waiting'],[3,'Dropdowns, alerts, frames, windows'],[2,'Tables & dynamic elements'],[3,'Hooks & fixtures'],[3,'Page Object Model (POM)'],[3,'Data-driven testing'],[2,'API integration in UI tests'],[3,'Authentication & storageState'],[2,'Cross-browser testing'],[3,'Parallel execution'],[2,'Tags & annotations'],[2,'Retry mechanism'],[3,'Screenshots, videos, traces'],[2,'HTML & Allure reports'],[2,'Environment variables'],[3,'Git & GitHub'],[3,'Jenkins CI/CD'],[3,'Framework architecture'],[3,'E-commerce project (end-to-end)']]},
{t:'M4 · API Testing',x:[[3,'API fundamentals'],[3,'HTTP methods'],[3,'Status codes'],[3,'Headers, params, body'],[3,'JSON'],[3,'Authentication vs authorization'],[3,'CRUD operations'],[2,'Postman collections'],[3,'API assertions'],[3,'Playwright APIRequestContext'],[3,'GET/POST/PUT/PATCH/DELETE automation'],[3,'API chaining'],[2,'Schema validation'],[3,'Positive & negative testing'],[2,'API automation framework']]},
{t:'M5 · SQL Testing',x:[[2,'Database fundamentals'],[2,'Tables, rows, columns'],[3,'Primary & foreign keys'],[3,'SELECT, INSERT, UPDATE, DELETE'],[3,'WHERE, ORDER BY, GROUP BY'],[3,'Aggregate functions'],[3,'Joins: INNER, LEFT, RIGHT, FULL'],[2,'Subqueries'],[2,'Constraints'],[3,'Finding duplicate records'],[2,'NULL values'],[3,'Real-time QA SQL queries'],[3,'SQL interview problems']]},
{t:'M6 · AI Testing',x:[[2,'What is AI testing?'],[2,'Traditional vs AI testing'],[2,'Testing AI-generated outputs'],[2,'Prompt testing'],[2,'LLM testing fundamentals'],[3,'Hallucination testing'],[2,'Accuracy & consistency'],[2,'Bias & safety testing'],[2,'AI test-case generation'],[3,'AI-powered Playwright automation'],[2,'MCP fundamentals'],[2,'Practical AI testing project']]},
{t:'M7 · Interview Preparation',x:[[3,'Basic → advanced question banks'],[3,'Real-time project scenarios'],[3,'Debugging questions'],[3,'Framework design questions'],[2,'Mock interview rounds'],[2,'Final revision tests']]}];
const QB=window.QB||{}, TF=window.TF||{}, TI=window.TI||{}, QTE=window.QTE||{};
const TYPE={c:'Concept',p:'Coding',s:'Scenario',d:'Debug'};
/* question icon by meaning (Lucide). First match wins; otherwise the topic's own icon. */
const RULES=[
 [/\bjoin|self join/i,'merge'],[/duplicate/i,'copy'],[/\bnull\b|missing|undefined|empty/i,'circle-dashed'],[/second highest|3rd highest|rank|top 3|highest/i,'trophy'],
 [/count|total|sum|average|avg|min|max|revenue/i,'sigma'],[/delete|clean ?up|remove|truncate|drop/i,'trash-2'],[/\binsert\b|create (a|an|the) (user|product|booking|record|resource|row|cart|order)|post (a|the|\/)/i,'circle-plus'],[/update|patch|put\b|change only/i,'pencil'],
 [/jwt|bearer|token on|api auth|types of api auth/i,'key-round'],[/storagestate|login state|session/i,'cookie'],[/secret|password/i,'lock'],[/login|log in|logged in|authentication|authorization/i,'log-in'],[/security|safety|injection|harmful/i,'shield-alert'],[/bias|fair/i,'scale'],[/hallucinat|doesn't know|fake product/i,'ghost'],
 [/schema|ajv|zod/i,'file-json'],[/header/i,'heading'],[/query param|path param|params/i,'link-2'],[/status|200|201|401|403|404|500|2xx/i,'badge-check'],[/chain/i,'link'],
 [/upload|multipart|file\b/i,'file-up'],[/download/i,'download'],[/iframe|frame/i,'frame'],[/dialog|confirm|alert/i,'message-square-warning'],[/tab\b|popup|new page|window/i,'app-window'],
 [/dropdown|select option|sort/i,'arrow-down-up'],[/table|row|column|cell/i,'table'],[/screenshot|visual/i,'camera'],[/video/i,'video'],[/trace/i,'scan-search'],[/report|allure|html report/i,'chart-bar'],
 [/retry|retries|flaky|repeat/i,'refresh-cw'],[/parallel|worker|shard/i,'gauge'],[/tag|@smoke|grep|annotation|skip|fixme/i,'tags'],[/jenkins|pipeline|ci\b|cron|nightly/i,'workflow'],[/git |merge conflict|branch|rebase|commit|push/i,'git-branch'],
 [/env|\.env|dotenv|environment|staging/i,'server-cog'],[/fixture|hook|beforeall|beforeeach/i,'anchor'],[/page object|pom|class|extends|super\(|basepage/i,'layout-template'],[/interface|type alias|generic|enum|readonly|private|public|protected/i,'file-type'],
 [/locator|getby|xpath|css|selector|strict mode|testid|data-qa/i,'crosshair'],[/wait|spinner|timeout|waitfor/i,'hourglass'],[/promise|async|await/i,'timer'],[/callback/i,'phone-incoming'],[/console|error|throw|catch|try/i,'bug'],
 [/mock|route|fulfill/i,'drama'],[/api|request|endpoint|rest|soap|postman|newman/i,'network'],[/\bsql\b|\bselect\b.*\bfrom\b|where clause|group by|having|database|\bquery\b/i,'database'],[/json/i,'braces'],
 [/prompt/i,'message-square'],[/\brag\b|retrieval/i,'book-open'],[/temperature/i,'thermometer'],[/token|context window/i,'coins'],[/mcp/i,'cable'],[/codegen|agent|self-healed/i,'wand-sparkles'],[/golden|accuracy|metric/i,'target'],[/llm|judge/i,'brain'],[/chatbot|bot\b|ai\b/i,'bot'],[/interview|tell me|yourself|star|resume|checklist|revise/i,'mic'],[/bug|production|works on my machine/i,'bug'],
 [/mobile|iphone|device|geolocation/i,'smartphone'],[/browser|chromium|firefox|webkit|safari/i,'globe'],[/loop|for…of|foreach|while/i,'repeat'],[/array|map|filter|reduce|includes/i,'list'],[/object|spread|destructur/i,'braces'],
 [/function|arrow|parameter/i,'square-function'],[/import|export|module/i,'package'],[/price|cart|checkout|order|stock|e-commerce/i,'shopping-cart'],[/compare|vs\b|difference|==/i,'git-compare'],[/install|npm|command|init|ui mode|debug/i,'terminal']];
const pick=(q,topic)=>{for(const [re,ic] of RULES) if(re.test(q)) return ic; return topic;};
const CH=[], FD={}, KINDS={}, REVIEW={};
let id=0;
MODS.forEach((m,mi)=>m.x.forEach(([p,name],ti)=>{
 const key=mi+'-'+ti; id++;
 const flow=(TF[key]||[]).map(b=>b[0]);
 FD[id]=(TF[key]||[]).map(b=>[b[0],b[2],b[3],'']);
 KINDS[id]=(TF[key]||[]).map(b=>b[1]);
 const qs=(QB[key]||[]).map(([t,q,a],i)=>{ const r=`M${mi+1}.${ti+1}.${i+1}`; REVIEW[r]={i:pick(q,TI[key]||'circle-help'),t:TYPE[t]||'Concept'}; return {r,q,a,te:(QTE[key]||[])[i]||'',type:TYPE[t]}; });
 CH.push({id,key,code:`M${mi+1}·${String(ti+1).padStart(2,'0')}`,mod:m.t,t:name,p,flow:flow.length?flow:['Learn','Practise','Check','Revise'],qs,rev:flow.map(f=>f+' — explain it in your own words')});
}));
window.CH=CH; window.FD=FD; window.PWI_KINDS=KINDS; window.REVIEW=REVIEW; window.QA_MODS=MODS;
window.QKEY2ID=Object.fromEntries(CH.map(c=>[c.key,c.id]));
})();
