// HUNTER STRATEGY LAB v3.0.0 — research only. No wagering or Telegram actions.
// This module is imported by index.ts; uses the existing DB binding.
const VERSION = 'LAB_3.0.0';
const MIN_SCORE = 60; // provisional research threshold, not a probability
const STAKE = 10;
const KEYS = ['xg','xgot','xa','shots','sot','box','corners','big'] as const;
type Metric = typeof KEYS[number];
type Metrics = Record<Metric, number | null>;
const BENCH: Record<Metric, number> = {xg:.035,xgot:.025,xa:.025,shots:.35,sot:.14,box:.45,corners:.13,big:.05};
const MOM_WEIGHTS: Record<Metric, number> = {xg:25,xgot:10,xa:15,shots:15,sot:15,box:10,corners:5,big:5};
const STRATEGIES = ['V1 ORIGINAL','V2 CURRENT','V3 INTENSITY','V3 QUALITY','V3 MOMENTUM'];
const initialized = new WeakSet<object>();
const num = (v:any):number|null => typeof v === 'number' && Number.isFinite(v) && v >= 0 ? v : null;
const iso = (ms:number) => new Date(ms).toISOString();
const round = (n:number) => Math.round(n*100)/100;
function parseJson(v:any):any { try { return JSON.parse(v); } catch { return null; } }
function isZeroFirst(m:any):boolean {
  return m?.period === '1H' && m?.score?.home === 0 && m?.score?.away === 0 &&
    m?.score?.df_sui_check?.goal_count !== undefined && !(m.score.df_sui_check.goal_count > 0) &&
    m?.data_quality?.statistics_status === 200;
}
function snapshotSeconds(m:any):number|null {
  const d = String(m?.minute_display ?? '').match(/^(\d+):(\d{2})$/);
  return d && Number(d[2]) < 60 && Number(d[1]) === Number(m.minute) ? Number(d[1])*60+Number(d[2]) : null;
}
function calcRate(metrics:Metrics, minutes:number):number|null {
  if (!(minutes > 0) || KEYS.some(k => num(metrics?.[k]) === null)) return null;
  return round(KEYS.reduce((a,k)=>{ const rate=metrics[k]!/minutes; return a+MOM_WEIGHTS[k]*rate/(rate+BENCH[k]); },0));
}
function interval(current:any, old:any):any {
  const secs = current.seconds-old.seconds;
  const wall = (current.observedMs-old.observedMs)/1000;
  if (!Number.isFinite(secs) || secs<=0 || wall<=0 || Math.abs(wall-secs)>90) return null;
  const d = {} as Metrics;
  for(const k of KEYS){
    const a=num(current.raw?.[k]), b=num(old.raw?.[k]);
    if(a===null || b===null || a<b) return null; // missing or provider correction
    d[k]=round(a-b);
  }
  return {minutes:round(secs/60),delta:d,score:calcRate(d,secs/60)};
}
function momentum(current:any, history:any[]):any {
  if(current.seconds===null) return {score:null,reason:'NO_PRECISE_MATCH_CLOCK'};
  const choose=(target:number)=>history.filter(x=>x.seconds!==null && x.observedMs<current.observedMs && Math.abs(current.seconds-x.seconds-target*60)<=45)
    .sort((a,b)=>Math.abs(current.seconds-a.seconds-target*60)-Math.abs(current.seconds-b.seconds-target*60))[0];
  const a=choose(3), b=choose(5);
  const d3=a?interval(current,a):null, d5=b?interval(current,b):null;
  if(d3?.score==null || d5?.score==null) return {score:null,reason:'INSUFFICIENT_VALID_3M_5M_HISTORY',d3,d5};
  return {score:round(.4*d3.score+.6*d5.score),reason:'OK',d3,d5};
}
async function ensure(env:any) {
  if(!env.DB) throw new Error('DB binding missing');
  if(initialized.has(env.DB)) return;
  await env.DB.batch([
    env.DB.prepare(`CREATE TABLE IF NOT EXISTS hunter_lab_entries_v3 (
      signal_id INTEGER PRIMARY KEY, match_id TEXT NOT NULL, entry_time TEXT NOT NULL, entry_minute INTEGER NOT NULL,
      v1 REAL, v2 INTEGER NOT NULL, intensity REAL, quality REAL, momentum REAL,
      momentum_reason TEXT, raw_json TEXT NOT NULL, formula_version TEXT NOT NULL)`),
    env.DB.prepare(`CREATE INDEX IF NOT EXISTS hunter_lab_entries_v3_time ON hunter_lab_entries_v3(entry_time)`),
    env.DB.prepare(`CREATE TABLE IF NOT EXISTS hunter_lab_recent_v3 (
      match_id TEXT NOT NULL, minute INTEGER NOT NULL, observed_ms INTEGER NOT NULL, payload TEXT NOT NULL,
      PRIMARY KEY(match_id,minute))`),
    env.DB.prepare(`CREATE INDEX IF NOT EXISTS hunter_lab_recent_v3_time ON hunter_lab_recent_v3(observed_ms)`),
    env.DB.prepare(`CREATE TABLE IF NOT EXISTS hunter_lab_meta_v3 (id INTEGER PRIMARY KEY CHECK(id=1), updated_at TEXT NOT NULL, live_json TEXT NOT NULL)`),
    env.DB.prepare(`CREATE TABLE IF NOT EXISTS hunter_lab_control_v3 (
      match_id TEXT PRIMARY KEY, entry_time TEXT NOT NULL, match_name TEXT NOT NULL, minute INTEGER NOT NULL,
      v1 REAL, intensity REAL, quality REAL, momentum REAL, result TEXT, resolved_at TEXT)`),
    env.DB.prepare(`CREATE INDEX IF NOT EXISTS hunter_lab_control_v3_time ON hunter_lab_control_v3(entry_time)`),
    env.DB.prepare(`CREATE INDEX IF NOT EXISTS hunter_lab_control_v3_result ON hunter_lab_control_v3(result,entry_time)`)
  ]);
  initialized.add(env.DB);
}
async function runBatches(env:any, statements:any[]) {
  for(let i=0;i<statements.length;i+=40) await env.DB.batch(statements.slice(i,i+40));
}
// Called once per tracker run with the existing V27 response. No extra network fetches.
export async function collectLabRun(env:any, matches:any[], now:Date, feedTimestamp:any) {
  await ensure(env);
  const timestamp=typeof feedTimestamp==='string'?Date.parse(feedTimestamp):NaN;
  const observedMs=Number.isFinite(timestamp)?timestamp:now.getTime();
  if(Math.abs(now.getTime()-observedMs)>120000) return; // stale payload must not build history
  const from=observedMs-15*60000;
  const prior=await env.DB.prepare(`SELECT match_id,payload FROM hunter_lab_recent_v3 WHERE observed_ms>=? AND observed_ms<=?`).bind(from,observedMs).all();
  const byId=new Map<string,any[]>();
  for(const row of prior.results??[]){const p=parseJson(row.payload); if(p){const a=byId.get(row.match_id)??[];a.push(p);byId.set(row.match_id,a);}}
  const statements:any[]=[], live:any[]=[];
  const controls=await env.DB.prepare(`SELECT match_id,entry_time FROM hunter_lab_control_v3 WHERE result IS NULL AND entry_time>=?`).bind(iso(observedMs-3*3600000)).all();
  const map=new Map(matches.map(m=>[String(m?.id??''),m]));
  // Control population: fixed 15–16' observation, independent of the Hunter entry filter.
  // No odds, no wager eligibility, no inference from a generic second-half score.
  for(const row of controls.results??[]){
    const m=map.get(String(row.match_id));
    if(!m || num(m?.score?.home)===null || num(m?.score?.away)===null) continue;
    const total=m.score.home+m.score.away;
    const p=String(m.period??'').toUpperCase();
    let result:string|null=null;
    if(p==='1H' && total>0 && Number(m.minute)>=17) result='GOAL HIT';
    // A second-half score of 0:0 after 50' also establishes that no first-half goal stands.
    // A nonzero score first seen in the second half cannot locate the goal in 1H.
    if(['HT','HALF TIME','HALFTIME','HALF_TIME','HALF-TIME'].includes(p)) result=total>0?'GOAL HIT':'NO GOAL';
    if(p==='2H' && Number(m.minute)>=50 && total===0) result='NO GOAL';
    if(result) statements.push(env.DB.prepare(`UPDATE hunter_lab_control_v3 SET result=?,resolved_at=? WHERE match_id=? AND result IS NULL`).bind(result,iso(observedMs),row.match_id));
  }
  for(const m of matches){
    const minute=Number(m?.minute), id=String(m?.id??'');
    if(!id || !Number.isInteger(minute) || minute<5 || minute>25 || !isZeroFirst(m)) continue;
    const lab=m?.strategy_lab;
    if(!lab || lab.version!==VERSION || !lab.raw) continue; // deploy proxy first
    const item={seconds:snapshotSeconds(m),observedMs,raw:lab.raw};
    const mom=momentum(item,byId.get(id)??[]);
    m.strategy_lab={...lab,momentum:mom.score,momentum_details:mom};
    statements.push(env.DB.prepare(`INSERT OR IGNORE INTO hunter_lab_recent_v3(match_id,minute,observed_ms,payload) VALUES(?,?,?,?)`).bind(id,minute,observedMs,JSON.stringify(item)));
    const v1=num(m?.goal_signal?.score);
    const attack=num(m?.derived?.attack_score),pressure=num(m?.derived?.goal_pressure);
    const v2=v1!==null && v1>=60 && attack!==null && attack>=90 && pressure!==null && pressure>=20.6 && pressure<24.5;
    if(minute>=10 && minute<=21) live.push({match_id:id,match_name:String(m.match??id),minute,v1,v2:v2?1:0,intensity:num(lab.intensity),quality:num(lab.quality),momentum:mom.score,momentum_reason:mom.reason});
    if(minute===15 || minute===16) statements.push(env.DB.prepare(`INSERT OR IGNORE INTO hunter_lab_control_v3(match_id,entry_time,match_name,minute,v1,intensity,quality,momentum) VALUES(?,?,?,?,?,?,?,?)`).bind(id,iso(observedMs),String(m.match??id),minute,v1,num(lab.intensity),num(lab.quality),mom.score));
  }
  await runBatches(env,statements);
  // Short-lived history, persistent entry/control records. No unbounded per-minute archive.
  await env.DB.prepare(`DELETE FROM hunter_lab_recent_v3 WHERE observed_ms<?`).bind(observedMs-2*3600000).run();
  await env.DB.prepare(`INSERT INTO hunter_lab_meta_v3(id,updated_at,live_json) VALUES(1,?,?) ON CONFLICT(id) DO UPDATE SET updated_at=excluded.updated_at,live_json=excluded.live_json WHERE excluded.updated_at>=hunter_lab_meta_v3.updated_at`).bind(iso(observedMs),JSON.stringify(live.slice(0,200))).run();
}
// Independent of the Cloudbet path and the V2 gate. Frozen at original entry.
export async function recordLabEntry(env:any,m:any,row:any){
  await ensure(env);
  const raw=JSON.stringify(m??null), lab=m?.strategy_lab;
  const a=num(row.attack_score),p=num(row.goal_pressure),v1=num(row.hunter_score),minute=Number(row.entry_minute);
  const v2=minute>=10&&minute<=21&&v1!==null&&v1>=60&&a!==null&&a>=90&&p!==null&&p>=20.6&&p<24.5;
  await env.DB.prepare(`INSERT OR IGNORE INTO hunter_lab_entries_v3(signal_id,match_id,entry_time,entry_minute,v1,v2,intensity,quality,momentum,momentum_reason,raw_json,formula_version) VALUES(?,?,?,?,?,?,?,?,?,?,?,?)`)
    .bind(row.id,String(row.match_id),row.entry_time,minute,v1,v2?1:0,num(lab?.intensity),num(lab?.quality),num(lab?.momentum),lab?.momentum_details?.reason??'PROXY_OR_HISTORY_UNAVAILABLE',raw,VERSION).run();
  // Keep the existing research column useful even for entries which never reach Cloudbet.
  // Existing deployments already contain this column; independent lab snapshot survives if absent.
  try{await env.DB.prepare(`UPDATE hunter_signals SET research_match_snapshot_json=COALESCE(research_match_snapshot_json,?) WHERE id=?`).bind(raw,row.id).run();}catch(e){console.error('LAB_LEGACY_SNAPSHOT',String(e));}
}
function json(value:any,status=200){return new Response(JSON.stringify(value),{status,headers:{'Content-Type':'application/json; charset=utf-8','Cache-Control':'no-store','X-Content-Type-Options':'nosniff'}});}
function sofiaMidnight(daysAgo:number):string {
  const parts=new Intl.DateTimeFormat('en-CA',{timeZone:'Europe/Sofia',year:'numeric',month:'2-digit',day:'2-digit'}).formatToParts(new Date());
  const p=(k:string)=>Number(parts.find(x=>x.type===k)?.value);
  const target=Date.UTC(p('year'),p('month')-1,p('day')-daysAgo);
  let t=target;
  const f=new Intl.DateTimeFormat('en-GB',{timeZone:'Europe/Sofia',year:'numeric',month:'2-digit',day:'2-digit',hour:'2-digit',minute:'2-digit',second:'2-digit',hourCycle:'h23'});
  for(let i=0;i<3;i++){const a=f.formatToParts(new Date(t));const n=(k:string)=>Number(a.find(x=>x.type===k)?.value);t+=target-Date.UTC(n('year'),n('month')-1,n('day'),n('hour'),n('minute'),n('second'));}
  return iso(t);
}
function range(period:string){return {from:period==='all'?'1970-01-01T00:00:00.000Z':sofiaMidnight(period==='yesterday'?1:period==='7d'?6:period==='30d'?29:0),to:period==='yesterday'?sofiaMidnight(0):iso(Date.now()+1000)};}
const baseSql=`SELECT l.signal_id,l.match_id,l.entry_time,l.entry_minute,l.v1,l.v2,l.intensity,l.quality,l.momentum,l.momentum_reason,
  s.match_name,s.league,s.result,s.status,s.cloudbet_event_id,s.entry_odds,s.odds_available,s.bet_ready_at,s.goal_after_minutes,s.goal_minute,
  CASE WHEN s.cloudbet_event_id IS NOT NULL AND TRIM(CAST(s.cloudbet_event_id AS TEXT))<>'' AND s.entry_odds>1 AND s.odds_available=1 AND s.bet_ready_at IS NOT NULL THEN 1 ELSE 0 END AS ready,
  CASE WHEN s.cloudbet_event_id IS NOT NULL AND TRIM(CAST(s.cloudbet_event_id AS TEXT))<>'' AND s.entry_odds>1 AND s.odds_available=1 AND s.bet_ready_at IS NOT NULL
    AND julianday(s.bet_ready_at)>=julianday(l.entry_time)
    AND (s.result='NO GOAL' OR (s.result='GOAL HIT' AND s.goal_after_minutes IS NOT NULL AND (julianday(s.bet_ready_at)-julianday(l.entry_time))*1440+1<s.goal_after_minutes)) THEN 1 ELSE 0 END AS timed
  FROM hunter_lab_entries_v3 l JOIN hunter_signals s ON s.id=l.signal_id WHERE l.entry_minute BETWEEN 10 AND 21 AND l.entry_time>=? AND l.entry_time<?`;
const membership=`CASE k WHEN 0 THEN v1>=60 WHEN 1 THEN v2=1 WHEN 2 THEN intensity>=60 WHEN 3 THEN quality>=60 WHEN 4 THEN momentum>=60 END`;
const known=`CASE k WHEN 0 THEN v1 IS NOT NULL WHEN 1 THEN 1 WHEN 2 THEN intensity IS NOT NULL WHEN 3 THEN quality IS NOT NULL WHEN 4 THEN momentum IS NOT NULL END`;
async function getData(env:any,url:URL){
  const period=['today','yesterday','7d','30d','all'].includes(url.searchParams.get('period')??'')?url.searchParams.get('period')!:'7d';
  const page=Math.min(100000,Math.max(1,Math.floor(Number(url.searchParams.get('page'))||1)));
  const filter=url.searchParams.get('cloudbet')??'all';
  const r=range(period);
  const exists=await env.DB.prepare(`SELECT name FROM sqlite_master WHERE type='table' AND name='hunter_lab_entries_v3'`).first();
  if(!exists)return {success:true,initialized:false,version:VERSION,strategies:[],archive:[],live:[],control:[],daily:[],total:0,page,period};
  const filterSql=filter==='ready'?'ready=1':filter==='matched'?'cloudbet_event_id IS NOT NULL AND TRIM(CAST(cloudbet_event_id AS TEXT))<>\'\' AND ready=0':filter==='unmatched'?'cloudbet_event_id IS NULL OR TRIM(CAST(cloudbet_event_id AS TEXT))=\'\'':'1=1';
  const [summary,archive,total,daily,meta,control]=await env.DB.batch([
    env.DB.prepare(`WITH b AS (${baseSql}), keys(k) AS (VALUES(0),(1),(2),(3),(4)) SELECT k,
      SUM(CASE WHEN signal_id IS NOT NULL AND (${known}) THEN 1 ELSE 0 END) AS evaluated,
      SUM(CASE WHEN ${membership} THEN 1 ELSE 0 END) AS entries,
      SUM(CASE WHEN (${membership}) AND ready=1 THEN 1 ELSE 0 END) AS ready,
      SUM(CASE WHEN (${membership}) AND result='GOAL HIT' THEN 1 ELSE 0 END) AS goals,
      SUM(CASE WHEN (${membership}) AND result='NO GOAL' THEN 1 ELSE 0 END) AS no_goals,
      SUM(CASE WHEN (${membership}) AND timed=1 THEN 1 ELSE 0 END) AS priced_resolved,
      SUM(CASE WHEN (${membership}) AND timed=1 AND result='GOAL HIT' THEN 1 ELSE 0 END) AS priced_wins,
      AVG(CASE WHEN (${membership}) AND ready=1 THEN entry_odds END) AS avg_odds,
      SUM(CASE WHEN (${membership}) AND timed=1 THEN CASE WHEN result='GOAL HIT' THEN (entry_odds-1)*10 ELSE -10 END ELSE 0 END) AS pnl
      FROM keys LEFT JOIN b ON 1=1 GROUP BY k ORDER BY k`).bind(r.from,r.to),
    env.DB.prepare(`SELECT * FROM (${baseSql}) WHERE ${filterSql} ORDER BY entry_time DESC,signal_id DESC LIMIT 10 OFFSET ?`).bind(r.from,r.to,(page-1)*10),
    env.DB.prepare(`SELECT COUNT(*) AS n FROM (${baseSql}) WHERE ${filterSql}`).bind(r.from,r.to),
    env.DB.prepare(`WITH b AS (${baseSql}),keys(k) AS (VALUES(0),(1),(2),(3),(4)) SELECT k,substr(entry_time,1,10) AS day,
      SUM(CASE WHEN result='GOAL HIT' THEN (entry_odds-1)*10 ELSE -10 END) AS pnl FROM b CROSS JOIN keys WHERE (${membership}) AND timed=1 GROUP BY k,day ORDER BY day,k`).bind(r.from,r.to),
    env.DB.prepare(`SELECT updated_at,live_json FROM hunter_lab_meta_v3 WHERE id=1`),
    env.DB.prepare(`WITH keys(k) AS (VALUES(0),(2),(3),(4)) SELECT k,COUNT(c.match_id) AS observed,
      SUM(CASE WHEN ${known} THEN 1 ELSE 0 END) AS evaluated,
      SUM(CASE WHEN ${membership} THEN 1 ELSE 0 END) AS selected,
      SUM(CASE WHEN (${membership}) AND result='GOAL HIT' THEN 1 ELSE 0 END) AS goals,
      SUM(CASE WHEN (${membership}) AND result='NO GOAL' THEN 1 ELSE 0 END) AS no_goals
      FROM keys LEFT JOIN (SELECT *,0 AS v2 FROM hunter_lab_control_v3 WHERE entry_time>=? AND entry_time<?) c ON 1=1 GROUP BY k ORDER BY k`).bind(r.from,r.to)
  ]);
  const stats=(summary.results??[]).map((s:any)=>{const entries=Number(s.entries||0),goals=Number(s.goals||0),no=Number(s.no_goals||0),n=Number(s.priced_resolved||0);return {...s,name:STRATEGIES[s.k],entries,goals,no_goals:no,open:entries-goals-no,win_rate:goals+no?round(100*goals/(goals+no)):null,roi:n?round(100*s.pnl/(n*STAKE)):null,pnl:n?round(s.pnl):null};});
  const last=meta.results?.[0]; const live=last?parseJson(last.live_json)??[]:[];
  return {success:true,initialized:true,version:VERSION,period,page,range:r,stake:STAKE,threshold:MIN_SCORE,strategies:stats,archive:archive.results??[],total:total.results?.[0]?.n??0,daily:daily.results??[],live,live_updated_at:last?.updated_at??null,control:(control.results??[]).map((s:any)=>({...s,name:STRATEGIES[s.k]}))};
}
export async function handleLabRoute(request:Request,env:any):Promise<Response|null>{
  const url=new URL(request.url);
  if(!['/dashboard','/api/strategy-lab'].includes(url.pathname))return null;
  if(request.method!=='GET')return json({success:false,error:'METHOD_NOT_ALLOWED'},405);
  if(url.pathname==='/dashboard')return new Response(HTML,{headers:{'Content-Type':'text/html; charset=utf-8','Cache-Control':'no-store','X-Content-Type-Options':'nosniff','Content-Security-Policy':"default-src 'none'; script-src 'unsafe-inline'; style-src 'unsafe-inline'; connect-src 'self'; img-src 'self' data:; base-uri 'none'; frame-ancestors 'none'"}});
  const secret=String(env.STRATEGY_LAB_TOKEN??'');
  if(secret && request.headers.get('Authorization')!==`Bearer ${secret}`)return json({success:false,error:'AUTH_REQUIRED'},401);
  try{return json(await getData(env,url));}catch(e){console.error('STRATEGY_LAB_API',String(e));return json({success:false,error:'LAB_READ_FAILED'},500);}
}
const HTML=String.raw`<!doctype html><html lang="bg"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Hunter Strategy Lab</title><style>
:root{color-scheme:dark;--bg:#0c1320;--panel:#152133;--border:#2c3b50;--muted:#a1b2c7;--green:#62d6ac;--red:#ff9292}*{box-sizing:border-box}body{margin:0;background:var(--bg);color:#eaf0f8;font:14px/1.5 system-ui,sans-serif}main{max-width:1450px;margin:auto;padding:20px}h1{font-size:25px;margin:0}h2{font-size:18px;margin:0 0 12px}p{margin:7px 0;color:var(--muted)}header{display:flex;flex-wrap:wrap;justify-content:space-between;gap:12px}section{margin:18px 0;padding:16px;background:var(--panel);border:1px solid var(--border);border-radius:12px}.toolbar{display:flex;gap:8px;align-items:center;flex-wrap:wrap}select,button,input{font:inherit;background:#101b2b;color:inherit;border:1px solid var(--border);padding:8px;border-radius:6px}button{cursor:pointer}button:disabled{opacity:.5;cursor:default}.cards{display:grid;grid-template-columns:repeat(auto-fit,minmax(210px,1fr));gap:10px}.card{padding:12px;border:1px solid var(--border);border-radius:8px;background:#101b2b}.card h3{margin:0 0 8px;font-size:15px}.metrics{display:grid;grid-template-columns:1fr 1fr;gap:7px}.metrics small{display:block;color:var(--muted)}.metrics strong{font-size:19px}.muted{color:var(--muted)}.pos{color:var(--green)}.neg{color:var(--red)}.scroll{overflow-x:auto}table{border-collapse:collapse;width:100%;white-space:nowrap}th,td{text-align:left;padding:9px 10px;border-bottom:1px solid var(--border)}th{font-size:12px;color:var(--muted)}svg{width:100%;height:auto;max-height:300px}#legend{display:flex;gap:12px;flex-wrap:wrap}#status{min-height:22px}#auth{display:none}.right{margin-left:auto}@media(max-width:600px){main{padding:10px}section{padding:10px}}
</style></head><body><main><header><div><h1>HUNTER STRATEGY LAB</h1><p>V1 ORIGINAL · Telegram / останалите — само изследване</p></div><div class="toolbar"><select id="period"><option value="today">Днес</option><option value="yesterday">Вчера</option><option value="7d" selected>7 дни</option><option value="30d">30 дни</option><option value="all">От старта</option></select><button id="refresh">Обнови</button></div></header><div id="status" role="status" class="muted"></div><form id="auth"><label>Ключ за достъп <input id="token" type="password" autocomplete="off"></label> <button>Свържи</button></form><section><h2>Сравнение на стратегиите</h2><p>Обща ENTRY извадка 10–21′. Новите оценки са експериментални; праг 60, не процент вероятност. ROI е виртуален при €10 и налични записани коефициенти, с ориентировъчна проверка на времето до гола.</p><div id="cards" class="cards"></div></section><section><h2>Натрупан виртуален P/L</h2><div id="chart"></div><div id="legend"></div><p>Дневни резултати по UTC дата на ENTRY, само разрешени сигнали с проверим запис на коефициента.</p></section><section><h2>Контролна извадка · всички мачове на 15–16′</h2><p>Независимо от оригиналния Score. Без Cloudbet ROI. Резултат при наблюдаван гол през 1H, HT snapshot или 0:0 след 50′. Неизвестните остават отделно; Win Rate само сред известните резултати може да е изкривен.</p><div id="control" class="scroll"></div></section><section><h2>LIVE MONITOR</h2><p id="live-time"></p><div id="live" class="scroll"></div></section><section><h2>Архив · 10 сигнала на страница</h2><div class="toolbar"><select id="cloudbet"><option value="all">Всички</option><option value="ready">Записан BET READY</option><option value="matched">MATCHED без READY</option><option value="unmatched">Без event ID</option></select><button id="prev">Назад</button><span id="page"></span><button id="next">Напред</button></div><div id="archive" class="scroll"></div></section></main><script>
(()=>{'use strict';const $=id=>document.getElementById(id);let page=1,total=0,busy=false,token='';try{token=sessionStorage.getItem('hunterLabToken')||''}catch{}const names=['V1 ORIGINAL','V2 CURRENT','V3 INTENSITY','V3 QUALITY','V3 MOMENTUM'];const colors=['#8db8ff','#efb269','#63d6ad','#c6a7ff','#f58bae'];const fmt=(v,d=2)=>v==null||!Number.isFinite(Number(v))?'—':Number(v).toFixed(d);const esc=v=>String(v??'—').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));const sign=v=>v==null?'':Number(v)>=0?'pos':'neg';const val=(v,unit='')=>v==null?'—':fmt(v)+unit;const table=(heads,rows)=>'<table><thead><tr>'+heads.map(h=>'<th>'+esc(h)+'</th>').join('')+'</tr></thead><tbody>'+rows.map(r=>'<tr>'+r.map(c=>'<td>'+esc(c)+'</td>').join('')+'</tr>').join('')+'</tbody></table>';
function render(d){const summaries=d.strategies||[];$('cards').innerHTML=names.map((name,k)=>{const s=summaries.find(x=>x.k===k)||{};const metrics=[['Оценени',s.evaluated],['ENTRY',s.entries],['BET READY',s.ready],['OPEN',s.open],['GOAL HIT',s.goals],['NO GOAL',s.no_goals],['Win Rate',val(s.win_rate,'%')],['Среден коеф.',fmt(s.avg_odds,3)],['ROI извадка',s.priced_resolved],['ROI победи',s.priced_wins],['P/L',val(s.pnl,' €')],['ROI',val(s.roi,'%')]];return '<div class="card"><h3>'+esc(name)+'</h3><p>'+(k===0?'ORIGINAL · TG':'RESEARCH ONLY')+'</p><div class="metrics">'+metrics.map((m,i)=>'<div><small>'+esc(m[0])+'</small><strong class="'+(i===10?sign(s.pnl):i===11?sign(s.roi):'')+'">'+esc(m[1])+'</strong></div>').join('')+'</div></div>'}).join('');
const control=d.control||[];$('control').innerHTML=table(['Стратегия','Наблюдавани','Оценени','Избрани','GOAL','NO GOAL','Неизвестни','Win Rate'],control.map(s=>[s.name,s.observed,s.evaluated,s.selected,s.goals,s.no_goals,Number(s.selected||0)-Number(s.goals||0)-Number(s.no_goals||0),Number(s.goals)+Number(s.no_goals)>0?fmt(100*s.goals/(Number(s.goals)+Number(s.no_goals)))+'%':'—']));
const age=d.live_updated_at?(Date.now()-Date.parse(d.live_updated_at))/60000:null;$('live-time').textContent=d.live_updated_at?'Последен CRON: '+new Date(d.live_updated_at).toLocaleString('bg-BG',{timeZone:'Europe/Sofia'})+(age>3?' · ОСТАРЕЛИ ДАННИ':''):'Няма данни от CRON';$('live').innerHTML=table(['Мач','Минута','V1','V2','Intensity','Quality','Momentum','Momentum статус'],(d.live||[]).map(r=>[r.match_name,r.minute,fmt(r.v1,0),r.v2?'PASS':'—',fmt(r.intensity,1),fmt(r.quality,1),fmt(r.momentum,1),r.momentum_reason]));
$('archive').innerHTML=table(['Дата (София)','Мач','Минута','V1','V2','Intensity','Quality','Momentum','Cloudbet','Коеф.','Резултат','Вирт. P/L'],(d.archive||[]).map(r=>[new Date(r.entry_time).toLocaleString('bg-BG',{timeZone:'Europe/Sofia'}),r.match_name,r.entry_minute,fmt(r.v1,0),r.v2?'PASS':'—',fmt(r.intensity,1),fmt(r.quality,1),fmt(r.momentum,1),r.ready?'BET READY':r.cloudbet_event_id?'MATCHED':'NO EVENT ID',fmt(r.entry_odds,3),r.result||r.status,r.timed?val(r.result==='GOAL HIT'?(r.entry_odds-1)*10:-10,' €'):'—']));total=Number(d.total||0);$('page').textContent=page+' / '+Math.max(1,Math.ceil(total/10))+' · '+total;$('prev').disabled=page<=1;$('next').disabled=page*10>=total;
const daily=d.daily||[],days=[...new Set(daily.map(x=>x.day))].sort(),series=names.map((_,k)=>{let p=0;return [0,...days.map(day=>p+=Number(daily.find(x=>x.k===k&&x.day===day)?.pnl||0))]});if(!days.length){$('chart').textContent='Няма приключени сигнали с допустими коефициенти.';$('legend').textContent='';return;}const lo=Math.min(0,...series.flat()),hi=Math.max(0,...series.flat()),span=Math.max(hi-lo,1);const X=i=>50+i*840/days.length,Y=v=>245-(v-lo)*205/span;$('chart').innerHTML='<svg viewBox="0 0 920 280" role="img" aria-label="Натрупан виртуален резултат"><line x1="50" y1="'+Y(0)+'" x2="890" y2="'+Y(0)+'" stroke="#718096" stroke-dasharray="5 5"/><text x="5" y="45" fill="#a1b2c7">'+fmt(hi,0)+'€</text><text x="5" y="245" fill="#a1b2c7">'+fmt(lo,0)+'€</text>'+series.map((s,k)=>'<polyline fill="none" stroke="'+colors[k]+'" stroke-width="2" points="'+s.map((v,i)=>X(i)+','+Y(v)).join(' ')+'"/>').join('')+'<text x="50" y="270" fill="#a1b2c7">'+esc(days[0])+'</text><text x="890" y="270" text-anchor="end" fill="#a1b2c7">'+esc(days[days.length-1])+'</text></svg>';$('legend').innerHTML=names.map((n,k)=>'<span style="color:'+colors[k]+'">'+esc(n)+': '+fmt(series[k].at(-1))+' €</span>').join('');}
async function load(){if(busy)return;busy=true;try{const q=new URLSearchParams({period:$('period').value,page:String(page),cloudbet:$('cloudbet').value});const res=await fetch('/api/strategy-lab?'+q,{cache:'no-store',headers:token?{Authorization:'Bearer '+token}:{}});if(res.status===401){$('auth').style.display='block';$('status').textContent='Необходим е ключ за достъп.';return;}if(!res.ok)throw new Error('HTTP '+res.status);const d=await res.json();if(!d.success)throw new Error(d.error||'API error');$('auth').style.display='none';render(d);$('status').textContent=(d.initialized?'Обновено: '+new Date().toLocaleTimeString('bg-BG'):'Изчаква се първият CRON след deploy.')+' · '+d.version;}catch(e){$('status').textContent='Грешка при обновяване: '+e.message;}finally{busy=false;}}
$('auth').addEventListener('submit',e=>{e.preventDefault();token=$('token').value;try{sessionStorage.setItem('hunterLabToken',token)}catch{}load()});$('period').onchange=$('cloudbet').onchange=()=>{page=1;load()};$('refresh').onclick=load;$('prev').onclick=()=>{if(page>1){page--;load()}};$('next').onclick=()=>{if(page*10<total){page++;load()}};load();setInterval(()=>{if(!document.hidden)load()},30000);})();
</script></body></html>`;
