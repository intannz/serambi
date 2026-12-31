const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm'),path=require('node:path');
const read=f=>fs.readFileSync(path.join(__dirname,'..',f),'utf8'),storage=new Map();
class El{
 constructor(tag='div'){this.tagName=tag;this.children=[];this.attrs={};this.style={};this.dataset={};this.hidden=false;this.checked=false;this.value='';this.textContent='';this.classList={toggle(){},add(){},remove(){}}}
 append(...x){this.children.push(...x)} replaceChildren(...x){this.children=x} setAttribute(k,v){this.attrs[k]=String(v)}getAttribute(k){return this.attrs[k]??null}addEventListener(){}
 click(){if(!this.disabled)this.onclick?.()} change(){this.onchange?.()} 
}
let time=Date.parse('2027-02-10T10:00:00+07:00');class Clock extends Date{constructor(...a){super(...(a.length?a:[time]))}static now(){return time}}
const rows=(month)=>Array.from({length:new Date(Date.UTC(+month.slice(0,4),+month.slice(5),0)).getUTCDate()},(_,i)=>({date:month+'-'+String(i+1).padStart(2,'0'),imsak:'04:25',subuh:'04:35',dzuhur:'12:03',ashar:'15:15',maghrib:'18:12',isya:'19:23'}));
const flush=()=>new Promise(r=>setImmediate(r));
function env(page,{offline=false}={}){
 const html=read(page+'.html'),ids=Object.fromEntries([...html.matchAll(/id="([^"]+)"/g)].map(m=>[m[1],new El()]));const nav=new El(),timers=[];
 const ctx={Date:Clock,Intl,console,AbortSignal,URL,Blob,Event,confirm:()=>true,alert(){},location:{reload(){}},scrollY:0,document:{body:new El(),getElementById:k=>ids[k]||null,querySelector:()=>nav,querySelectorAll:()=>[],createElement:t=>new El(t),addEventListener(){}},localStorage:{getItem:k=>storage.get(k)||null,setItem:(k,v)=>storage.set(k,String(v))},addEventListener(){},dispatchEvent(){},setInterval:(f,ms)=>timers.push({f,ms}),setTimeout(){},Option:class extends El{constructor(text,value){super('option');this.textContent=text;this.value=value}},fetch:async url=>{if(offline)throw Error('offline');let m=url.match(/(\d{4})\/(\d{2})$/);return {ok:true,json:async()=>({status:true,data:{jadwal:rows(m[1]+'-'+m[2])}})}}};
 ctx.document.body.dataset.page=page;ctx.window=ctx;vm.createContext(ctx);for(const f of ['js/calendar.js','js/app.js','js/universal-nav.js',...(["jadwal","ibadah"].includes(page)?['js/feature-editorial.js']:[]),...(page==='dzikir'?['js/reading-local.js','js/reading-api.js','js/dzikir-doa.js']:[])])vm.runInContext(read(f),ctx);return {ctx,ids,timers}
}
const checkboxRows=ids=>ids.trackerGroups.children.flatMap(s=>s.children.slice(1));
(async()=>{
 let {ctx,ids,timers}=env('jadwal');await flush();const A=ctx.Serambi,F=ctx.SerambiFeatures;
 assert.equal(ids.todayPrayers.children.length,5);assert.equal(ids.nextPrayer.textContent,'Dzuhur');assert.equal(ids.prayerCountdown.textContent,'02:03:00');assert.equal(ids.monthRows.children.length,28);assert.equal(ids.imsakToday.hidden,false);
 ids.featureMonth.value='2027-03';ids.featureMonth.change();await flush();assert.equal(ids.monthRows.children.length,31);assert.equal(ids.nextPrayer.textContent,'Dzuhur');
 ids.featureCity.value='1219';ids.featureCity.change();await flush();assert.equal(JSON.parse(storage.get('serambi-v2')).settings.city,'1219');assert.equal(ids.todayStatus.textContent,'Sumber: MyQuran');
 const row=rows('2027-02')[9], tomorrow=rows('2027-02')[10];
 assert.equal(F.nextPrayer(row,tomorrow,19*3600+23*60).left,9*3600+12*60);assert.equal(F.nextPrayer(row,null,23*3600).left,null);assert.equal(F.nextPrayer(null,null,0),null);
 const sub=4*3600+35*60,mag=18*3600+12*60;
 for(const [sec,day] of [[0,false],[sub-1,false],[sub,true],[12*3600,true],[15*3600+15*60,true],[mag-1,true],[mag,false],[86399,false]]){const p=F.solarPosition(row,sec);assert.equal(p.daytime,day);assert.ok(Math.abs(p.x-(4+92*sec/86400))<1e-8);assert.ok(p.y>=16&&p.y<=82);if(!day)assert.equal(p.y,82)}
 assert.equal(F.solarPosition(null,0),null);assert.equal(F.solarPosition(row,sub).y,82);

 time=Date.parse('2027-02-28T23:59:00+07:00');timers.find(x=>x.ms===1000).f();await flush();await flush();assert.equal(ids.nextPrayer.textContent,'Subuh');assert.equal(ids.prayerCountdown.textContent,'04:36:00');
 ids.themeToggle.click();ids.themeDark.click();assert.equal(ctx.document.body.dataset.theme,'dark');assert.equal(storage.get('serambi-home-theme'),'dark');
 let off=env('jadwal',{offline:true});await flush();assert.equal(off.ctx.document.body.dataset.theme,'dark');assert.match(off.ids.todayStatus.textContent,/cache/);off.ids.featureCity.value='0228';off.ids.featureCity.change();await flush();assert.equal(off.ids.prayerCountdown.textContent,'--:--:--');assert.match(off.ids.todayStatus.textContent,/belum tersedia/);
 storage.clear();time=Date.parse('2027-02-10T10:00:00+07:00');({ctx,ids,timers}=env('ibadah'));
 const app=ctx.Serambi,day=app.today();assert.ok(app.state.days[day].plan.includes('Puasa'));assert.ok(app.state.days[day].plan.includes('Tarawih'));assert.equal(ids.worshipFlower.dataset.stage,'0');
 let rr=checkboxRows(ids);rr[0].children[0].children[0].checked=true;rr[0].children[0].children[0].change();assert.ok(app.state.days[day].tasks.Subuh);assert.ok(app.progress(app.state.days[day])>0);
 ids.trackQTarget.value=12;ids.trackQDone.click();assert.equal(app.state.days[day].qRead,12);
 rr=checkboxRows(ids);rr[1].children[1].click();assert.ok(app.state.days[day].excused.includes('Dzuhur'));assert.equal(app.worshipSummary(app.state.days[day]).total,app.state.days[day].plan.length-1);
 ids.editPlan.click();ids.customName.value='Membaca buku';ids.customForm.onsubmit({preventDefault(){}});ids.savePlan.click();assert.ok(app.state.days[day].plan.includes('Pribadi: Membaca buku'));
 for(const row of checkboxRows(ids)){const cb=row.children[0].children[0];if(!cb.disabled){cb.checked=true;cb.change()}}
 assert.equal(ids.worshipPercent.textContent,'100%');assert.equal(ids.worshipFlower.dataset.stage,'3');assert.match(ids.worshipMessage.textContent,/Alhamdulillah/);
 assert.equal(app.progress(app.state.days[day]),100);
 const saved=JSON.parse(storage.get('serambi-v2'));const restored=app.normalize(saved,true);assert.equal(restored.days[day].tasks['Pribadi: Membaca buku'],true);assert.ok(restored.days[day].excused.includes('Dzuhur'));assert.ok(restored.settings.worshipPlan.includes('Pribadi: Membaca buku'));
 assert.throws(()=>app.normalize({...saved,settings:{...saved.settings,worshipPlan:[42]}},true));
 ids.previousDay.click();assert.notEqual(ids.trackerDate.value,day);assert.equal(ids.worshipPercent.textContent,'0%');ids.backToday.click();assert.equal(ids.worshipPercent.textContent,'100%');
 let reload=env('ibadah');assert.equal(reload.ids.worshipPercent.textContent,'100%');assert.equal(reload.ids.worshipFlower.dataset.stage,'3');
 time=Date.parse('2027-04-01T10:00:00+07:00');let normal=env('ibadah');const p=normal.ctx.Serambi.state.days[normal.ctx.Serambi.today()].plan;assert.ok(!p.includes('Puasa')&&!p.includes('Tarawih')&&!p.includes('Dzikir Tarawih'));
 assert.equal(normal.ctx.SerambiFeatures.flowerStage(100,0),0);assert.equal(normal.ctx.SerambiFeatures.flowerStage(30,10),1);assert.equal(normal.ctx.SerambiFeatures.flowerStage(65,10),2);
 assert.ok(normal.ids.verseSource.href.startsWith('https://quran.com/'));
 const dz=env('dzikir');for(let i=0;i<33;i++)dz.ids.tasbihAdd.click();
 assert.equal(JSON.parse(storage.get('serambi-v2')).days[normal.ctx.Serambi.today()].tasks.Dzikir,true);
 const again=env('ibadah');assert.ok(again.ctx.Serambi.taskDone(again.ctx.Serambi.state.days[again.ctx.Serambi.today()],'Dzikir'));
 const q=env('quran');q.ids.qTarget.value=10;q.ids.qRead.value=10;q.ids.qRead.change();const fromQ=env('ibadah');assert.ok(fromQ.ctx.Serambi.taskDone(fromQ.ctx.Serambi.state.days[fromQ.ctx.Serambi.today()],'Tilawah'));
 console.log('PASS: schedule today/month independence, city selection, next-prayer countdown, month rollover, cache/missing data, theme, Ramadan/non-Ramadan tasks, custom goals, exemption, tilawah, all four flower states, past dates, persistence and backup validation');
})().catch(e=>{console.error(e);process.exitCode=1});
