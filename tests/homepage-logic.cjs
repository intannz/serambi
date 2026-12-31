/* VM logic test, not a browser rendering test. */
const assert=require("node:assert/strict"),vm=require("node:vm"),fs=require("node:fs"),path=require("node:path");
const project=path.resolve(__dirname,".."),read=p=>fs.readFileSync(path.join(project,p),"utf8");
const storage=new Map(),html=read("index.html");
let confirmAnswer=true,reloadCount=0,blob,downloadName,observers=[];
class El{
 constructor(){this.value="";this.textContent="";this.children=[];this.attrs={};this.style={getPropertyValue:k=>this.style[k],setProperty:(k,v)=>this.style[k]=v};this.classList={toggle(){},remove(){}};this.dataset={page:"index"};}
 replaceChildren(...c){this.children=c}append(...c){this.children.push(...c)}addEventListener(){}setAttribute(k,v){this.attrs[k]=String(v)}getAttribute(k){return this.attrs[k]}click(){if(this.download)downloadName=this.download;this.onclick?.()}
}
function env(){
 const ids=Object.fromEntries([...html.matchAll(/id="([^"]+)"/g)].map(m=>[m[1],new El()]));
 ids.phase.textContent="Maghrib";const events=new Map();
 const ctx={document:{body:new El(),getElementById:id=>ids[id],querySelector:s=>s==="#body.editorial-home"?ids.body:null,createElement:()=>new El(),addEventListener(){}},console,Date,Intl,AbortSignal,URL:{createObjectURL:b=>{blob=b;return "blob:test"},revokeObjectURL(){}},Blob,Map,Set,Option:class extends El{constructor(t,v){super();this.textContent=t;this.value=v}},MutationObserver:class{constructor(cb){observers.push(cb)}observe(){}},localStorage:{getItem:k=>storage.get(k)||null,setItem:(k,v)=>storage.set(k,v)},setInterval(){},setTimeout(){},addEventListener(k,fn){if(!events.has(k))events.set(k,[]);events.get(k).push(fn)},dispatchEvent(e){for(const fn of events.get(e.type)||[])fn(e)},Event,fetch:async()=>{throw Error("offline")},confirm:()=>confirmAnswer,location:{reload:()=>reloadCount++}};
 ctx.window=ctx;vm.createContext(ctx);
 for(const f of ["js/calendar.js","js/app.js","js/universal-nav.js","js/home-editorial.js"])vm.runInContext(read(f),ctx);
 return {ctx,ids};
}
(async()=>{
 let {ctx,ids}=env();const app=ctx.Serambi,today=app.today();
 await Promise.resolve();await Promise.resolve();await Promise.resolve();await Promise.resolve();
 assert.match(ids.countdown.textContent,/Ramadan/);
 const phaseDay=app.ramadan(today);
 assert.equal(ids.countdownNumber.textContent,phaseDay.index<0?String(-phaseDay.index):phaseDay.active?String(phaseDay.index+1):"");
 assert.equal(ids.countdownVisual.hidden,false);assert.equal(ids.calendarSummary.dataset.enhanced,"true");
 assert.equal(ids.dailyProgress.textContent,"0%");
 assert.equal(ids.homeJuz.textContent,"0 dari 30 juz");
 assert.equal(ids.homeDate.dateTime,today);
 assert.equal(ids.homeJournal.textContent,"Belum ada catatan hari ini.");
 assert.equal(ids.body.style["--bridge"],"#382b41");assert.equal(ids.body.dataset.theme,"dark");assert.equal(ctx.document.body.dataset.homeTone,"dark");assert.equal(ctx.document.body.style["--serambi-phase-seam"],"#382b41");
 ids.phase.textContent="Pagi";observers.at(-1)();assert.equal(ids.body.style["--bridge"],"#37464a");assert.equal(ids.body.dataset.theme,"light");assert.equal(ctx.document.body.dataset.homeTone,"light");assert.equal(ctx.document.body.style["--serambi-phase-seam"],"#37464a");
 ids.themeDark.click();assert.equal(ids.body.dataset.theme,"dark");assert.equal(ids.themeDark.attrs["aria-pressed"],"true");
 ids.phase.textContent="Dzuhur";observers.at(-1)();assert.equal(ids.body.dataset.theme,"dark");
 let persisted=env(); assert.equal(persisted.ids.body.dataset.theme,"dark");observers.splice(-2);
 ids.themeLight.click();assert.equal(ids.body.dataset.theme,"light");
 ids.phase.textContent="Isya";observers.at(-1)();assert.equal(ids.body.dataset.theme,"light");
 ids.themeAuto.click();assert.equal(ids.body.dataset.theme,"dark");assert.equal(storage.get("serambi-home-theme"),"auto");
 for(const [phase,theme] of [["Sahur","dark"],["Subuh","light"],["Pagi","light"],["Dzuhur","light"],["Asar","light"],["Maghrib","dark"],["Isya","dark"],["Larut malam","dark"]]){
  ids.phase.textContent=phase;observers.at(-1)();assert.equal(ids.body.dataset.theme,theme,phase);assert.equal(ctx.document.body.dataset.homeLighting,["Pagi","Dzuhur"].includes(phase)?"bright":"dim",phase);
 }
 ids.homeExport.click();assert.match(downloadName,/serambi-backup-\d{4}-\d{2}-\d{2}\.json/);
 const data=JSON.parse(await blob.text());assert.equal(data.version,2);assert.equal(data.app,"serambi");
 const importText=async text=>ids.homeRestoreFile.onchange({target:{files:[{size:text.length,text:async()=>text}],value:"test"}});
 await importText("{}");assert.match(ids.homeDataStatus.textContent,/tidak valid/);assert.equal(reloadCount,0);
 data.data.juz=[1,2,3];data.data.dz=11;data.data.dzDaily={[today]:11};data.data.days[today]={tasks:{Subuh:true,Puasa:true},qTarget:20,qRead:10,journal:"Tes catatan"};
 confirmAnswer=false;await importText(JSON.stringify(data));assert.match(ids.homeDataStatus.textContent,/dibatalkan/);assert.equal(reloadCount,0);assert.equal(storage.has("serambi-v2"),false);
 confirmAnswer=true;await importText(JSON.stringify(data));assert.equal(reloadCount,1);
 ({ctx,ids}=env());assert.equal(ids.homeJuz.textContent,"3 dari 30 juz");assert.equal(ids.homeDzikir.textContent,"11 hitungan hari ini");assert.match(ids.homeJournal.textContent,/tersimpan/);assert.equal(ids.dailyProgress.textContent,"43%");assert.equal(ctx.Serambi.state.days[today].journal,"Tes catatan");
 // Synthetic dates exercise countdown before, during and after Ramadan without
 // changing the official calendar or current date in the published preview.
 const original=storage.get("serambi-v2");
 for(const [offset,number,caption] of [[4,"4","hari menuju Ramadan"],[-3,"4","hari Ramadan"],[-40,"","Ramadan telah berlalu"]]){
  const payload=JSON.parse(original), date=new Date(today+"T00:00:00Z");
  date.setUTCDate(date.getUTCDate()+offset);
  payload.settings.calendarMode="manual";payload.settings.ramadanStart=date.toISOString().slice(0,10);payload.settings.ramadanDays=29;
  storage.set("serambi-v2",JSON.stringify(payload));
  const simulation=env();assert.equal(simulation.ids.countdownNumber.textContent,number);assert.equal(simulation.ids.countdownCaption.textContent,caption);
  assert.equal(simulation.ids.countdownNumber.hidden,number==="");
 }
 storage.set("serambi-v2",original);
 const tracker=JSON.parse(original);tracker.days[today].plan=["Subuh","Pribadi: Membaca"];tracker.days[today].tasks["Pribadi: Membaca"]=true;
 tracker.settings.worshipPlan=["Subuh","Pribadi: Membaca"];storage.set("serambi-v2",JSON.stringify(tracker));
 const updated=env();assert.equal(updated.ids.dailyProgress.textContent,"100%");updated.ids.homeExport.click();
 const roundtrip=JSON.parse(await blob.text());assert.equal(roundtrip.data.days[today].tasks["Pribadi: Membaca"],true);assert.equal(roundtrip.data.settings.worshipPlan.length,2);
 storage.set("serambi-v2",original);
 console.log("PASS: textured theme/seam and live countdown before/during/after Ramadan; actual app integration in VM; date, countdown, daily progress, saved juz/dzikir/journal, 8-phase adaptive theme, manual preference/persistence, bridge phase, export JSON v2, invalid import, cancel import, confirmed restore persistence");
})().catch(e=>{console.error(e);process.exitCode=1});
