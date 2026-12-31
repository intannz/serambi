"use strict";
(() => {
const $ = id => document.getElementById(id), page=document.body.dataset.page;
const KEY="serambi-v2", prayers=["subuh","dzuhur","ashar","maghrib","isya"], labels=["Subuh","Dzuhur","Ashar","Maghrib","Isya"], dzLabels=["Dzikir Pagi","Dzikir Petang","Dzikir Tarawih"];
const cities=[["1301","DKI Jakarta",7],["1108","Tangerang Selatan",7],["1219","Bandung",7],["1638","Surabaya",7],["1428","Semarang",7],["0228","Medan",7]].map(([id,name,zone])=>({id,name,zone}));
const read=(key,fallback)=>{try{return JSON.parse(localStorage.getItem(key))??fallback}catch{return fallback}};
const int=(n,min,max,fallback=min)=>Number.isFinite(Number(n))?Math.min(max,Math.max(min,Math.floor(Number(n)))):fallback;
const iso=d=>d.toISOString().slice(0,10), validDate=d=>typeof d==="string"&&/^\d{4}-\d{2}-\d{2}$/.test(d)&&Number.isFinite(Date.parse(d))&&iso(new Date(d))===d;
const addDate=(d,n)=>iso(new Date(Date.parse(d)+n*86400000));
const worshipGroups=[
 {name:"Salat wajib",items:labels},
 {name:"Salat sunnah",items:["Tahajud","Duha","Rawatib","Witir"]},
 {name:"Al-Qur’an & dzikir",items:["Tilawah","Hafalan","Dzikir Pagi","Dzikir Petang","Dzikir","Istighfar"]},
 {name:"Kebaikan & puasa sunnah",items:["Sedekah","Puasa sunnah"]},
 {name:"Khusus Ramadan",items:["Puasa","Tarawih","Dzikir Tarawih"]}
];
const worshipKeys=worshipGroups.flatMap(g=>g.items);
const defaultPlan=[...labels,"Tilawah","Dzikir Pagi","Dzikir Petang","Dzikir","Puasa","Tarawih","Dzikir Tarawih"];
const allowedTask=k=>typeof k==="string"&&(worshipKeys.includes(k)||(/^Pribadi: [^\x00-\x1f]{1,60}$/u.test(k)&&!/[<>]/.test(k)));
const cleanPlan=x=>Array.isArray(x)?[...new Set(x.filter(allowedTask))].slice(0,60):[];
const emptyDay=()=>({tasks:{},qTarget:20,qRead:0,journal:""});
const defaults=()=>({days:{},juz:[],completedKhatam:0,dz:0,dzTarget:33,dzHistory:[],dzDaily:{},dzDate:"",qBookmark:[],qLast:null,qKhatam:[],doaFavorites:[],dzMode:"wood",dzReading:"local-dzikir-3",settings:{city:"1301",...SerambiCalendar.KHGT}});
const verseKeys=x=>Array.isArray(x)?[...new Set(x.filter(k=>typeof k==="string"&&/^(?:[1-9]|[1-9]\d|10\d|11[0-4]):(?:[1-9]|[1-9]\d|1\d\d|2[0-7]\d|28[0-6])$/.test(k)))].slice(0,6236):[];
const plain=x=>x!==null&&typeof x==="object"&&!Array.isArray(x);
function normalize(v,strict=false){
 if(!plain(v)||!plain(v.days))throw Error("Format catatan tidak valid");
 const out=defaults();
 for(const [date,d] of Object.entries(v.days)){
  if(!validDate(date)||!plain(d)||!plain(d.tasks)||typeof d.journal!=="string"||d.journal.length>20000||Object.values(d.tasks).some(x=>typeof x!=="boolean"))throw Error("Catatan harian tidak valid");
  const tasks={};for(const k of Object.keys(d.tasks))if(allowedTask(k))tasks[k]=d.tasks[k];
  if(strict&&(!Number.isInteger(d.qTarget)||d.qTarget<1||d.qTarget>604||!Number.isInteger(d.qRead)||d.qRead<0||d.qRead>604))throw Error("Target tilawah tidak valid");
  out.days[date]={tasks,journal:d.journal,qTarget:int(d.qTarget??20,1,604),qRead:int(d.qRead??0,0,604)};
  if(d.qAyat!==undefined)out.days[date].qAyat=verseKeys(d.qAyat);
  if(d.qAyatTarget!==undefined)out.days[date].qAyatTarget=int(d.qAyatTarget,1,6236,20);
  if(typeof d.journalTitle==="string")out.days[date].journalTitle=d.journalTitle.slice(0,120);
  if(["tenang","senang","sedih","lelah","bersyukur","biasa"].includes(d.journalMood))out.days[date].journalMood=d.journalMood;
  if(typeof d.journalFav==="boolean")out.days[date].journalFav=d.journalFav;
  if(d.plan!==undefined){if(!Array.isArray(d.plan)||d.plan.length>60||d.plan.some(k=>!allowedTask(k)))throw Error("Target ibadah tidak valid");out.days[date].plan=cleanPlan(d.plan);}
  if(d.excused!==undefined){if(!Array.isArray(d.excused)||d.excused.length>60||d.excused.some(k=>!allowedTask(k)))throw Error("Status ibadah tidak valid");out.days[date].excused=cleanPlan(d.excused);}

 }
 if(Array.isArray(v.juz)&&v.juz.every(x=>Number.isInteger(x)&&x>=1&&x<=30))out.juz=[...new Set(v.juz)].sort((a,b)=>a-b);
 else if(!strict&&Number.isInteger(v.juz)&&v.juz>=0&&v.juz<=30)out.juz=Array.from({length:v.juz},(_,i)=>i+1);
 else throw Error("Data juz tidak valid");
 if(!Number.isSafeInteger(v.dz)||v.dz<0||v.dz>1000000)throw Error("Hitungan dzikir tidak valid");
 out.dz=v.dz;
 if(strict&&(!Number.isSafeInteger(v.completedKhatam)||v.completedKhatam<0||![33,99,100,1000].includes(v.dzTarget)||!plain(v.settings)))throw Error("Pengaturan tidak valid");
 out.completedKhatam=int(v.completedKhatam??0,0,1000000);
 out.dzTarget=[33,99,100,1000].includes(v.dzTarget)?v.dzTarget:33;
 const readingId=x=>typeof x==="string"&&/^(?:api-[0-9]+|local-(?:doa|dzikir)-[0-9]+)$/.test(x);
 if(v.doaFavorites!==undefined){if(!Array.isArray(v.doaFavorites)||v.doaFavorites.length>1000||!v.doaFavorites.every(readingId))throw Error("Favorit tidak valid");out.doaFavorites=[...new Set(v.doaFavorites)]}
 if(v.dzHistory!==undefined){if(!Array.isArray(v.dzHistory)||v.dzHistory.length>3650||!v.dzHistory.every(h=>plain(h)&&validDate(h.date)&&readingId(h.reading)&&typeof h.title==="string"&&h.title.length<=200&&[33,99,100,1000].includes(h.target)))throw Error("Riwayat dzikir tidak valid");out.dzHistory=v.dzHistory.map(h=>({date:h.date,reading:h.reading,title:h.title,target:h.target}))}
 if(plain(v.dzDaily)){for(const [k,n] of Object.entries(v.dzDaily)){if(validDate(k)&&Number.isSafeInteger(n)&&n>=0)out.dzDaily[k]=n;}}
 if(validDate(v.dzDate))out.dzDate=v.dzDate;
 if(Array.isArray(v.qBookmark))out.qBookmark=v.qBookmark.filter(b=>plain(b)&&Number.isInteger(b.s)&&b.s>=1&&b.s<=114&&Number.isInteger(b.a)&&b.a>=1&&b.a<=286).slice(0,2000);
 out.qKhatam=verseKeys(v.qKhatam);
 if(plain(v.qLast)&&Number.isInteger(v.qLast.s)&&v.qLast.s>=1&&v.qLast.s<=114&&Number.isInteger(v.qLast.a)&&v.qLast.a>=1&&v.qLast.a<=286)out.qLast={s:v.qLast.s,a:v.qLast.a};
 if(readingId(v.dzReading))out.dzReading=v.dzReading;
 if(["wood","digital"].includes(v.dzMode))out.dzMode=v.dzMode;

 if(plain(v.settings)){
  const s=v.settings;if(strict&&s.calendarMode!==undefined&&!["khgt","manual"].includes(s.calendarMode))throw Error("Sumber kalender tidak valid");if(strict&&(!cities.some(c=>c.id===s.city)||!validDate(s.ramadanStart)||![29,30].includes(s.ramadanDays)||(s.eidDate!==""&&!validDate(s.eidDate))))throw Error("Pengaturan tanggal/kota tidak valid");
  if(cities.some(c=>c.id===s.city))out.settings.city=s.city;
  if(validDate(s.ramadanStart))out.settings.ramadanStart=s.ramadanStart;
  if([29,30].includes(s.ramadanDays))out.settings.ramadanDays=s.ramadanDays;
  if(validDate(s.eidDate)||s.eidDate==="")out.settings.eidDate=s.eidDate;
  out.settings=SerambiCalendar.resolve({...out.settings,calendarMode:s.calendarMode,ramadanStart:s.ramadanStart||out.settings.ramadanStart,ramadanDays:s.ramadanDays||out.settings.ramadanDays,eidDate:s.eidDate||""});
  if(s.worshipPlan!==undefined){if(!Array.isArray(s.worshipPlan)||s.worshipPlan.length>60||s.worshipPlan.some(k=>!allowedTask(k)))throw Error("Preferensi ibadah tidak valid");out.settings.worshipPlan=cleanPlan(s.worshipPlan);}

 }
 return out;
}
let state=defaults();
try{const fresh=read(KEY,null),old=read("serambi-body-v1",null);if(fresh)state=normalize(fresh,true);else if(old){state=normalize(old);const oldCity=read("serambi-city","1301");if(cities.some(c=>c.id===oldCity))state.settings.city=oldCity;}}catch{}
const city=()=>cities.find(c=>c.id===state.settings.city)||cities[0];
const today=()=>iso(new Date(Date.now()+city().zone*3600000));
function rollDz(){const d=today();if(!state.dzDate){for(const h of state.dzHistory)state.dzDaily[h.date]=(state.dzDaily[h.date]||0)+h.target;state.dzDaily[d]=Math.max(state.dzDaily[d]||0,state.dz);state.dzDate=d;}else if(state.dzDate!==d){state.dzDate=d;state.dz=0;save();return true}return false}
rollDz();
if(SerambiCalendar.forDate)Object.assign(state.settings,SerambiCalendar.forDate(state.settings,today()));
function planFor(date=today()){
 const list=state.settings.worshipPlan??defaultPlan;
 return list.filter(k=>!worshipGroups[4].items.includes(k)||ramadan(date).active);
}
function day(d=today()){
 const record=state.days[d]??(state.days[d]=emptyDay());
 if(state.settings.worshipPlan!==undefined&&!Array.isArray(record.plan))record.plan=planFor(d);
 return record;
}
const verseDone=d=>!!d&&(d.qAyat?.length||0)>=(d.qAyatTarget||20);
const taskDone=(d,k)=>!!d&&(!!d.tasks[k]||(k==="Tilawah"&&(d.qRead>=d.qTarget||verseDone(d))));
function worshipSummary(d,plan=d?.plan??[]){
 const applicable=plan.filter(k=>!d?.excused?.includes(k));
 const done=applicable.filter(k=>taskDone(d,k)).length;
 return {done,total:applicable.length,percent:applicable.length?Math.round(done/applicable.length*100):0};
}
function save(){try{localStorage.setItem(KEY,JSON.stringify(state));if($("saveStatus"))$("saveStatus").textContent="Tersimpan di browser ini.";return true}catch{if($("saveStatus"))$("saveStatus").textContent="Gagal menyimpan di browser. Cadangkan data sebelum meninggalkan halaman.";return false}}
function ramadan(date=today()){const {ramadanStart:start,ramadanDays:total}=SerambiCalendar.forDate?SerambiCalendar.forDate(state.settings,date):state.settings;const index=Math.round((Date.parse(date)-Date.parse(start))/86400000);return {start,total,index,active:index>=0&&index<total}}
function progress(d){if(!d)return 0;if(Array.isArray(d.plan))return worshipSummary(d).percent;let salat=labels.filter(k=>d.tasks[k]).length/5, dz=dzLabels.filter(k=>d.tasks[k]).length/3;if(d.tasks.Dzikir&&dz===0)dz=1;return Math.round((salat+dz+Math.max(d.tasks.Tilawah?1:0,Math.min(1,Math.max(d.qRead/d.qTarget,(d.qAyat?.length||0)/(d.qAyatTarget||20))))+(d.tasks.Puasa?1:0))*25)}
function streak(date=today()){let n=0,d=date;if(progress(state.days[d])<50)d=addDate(d,-1);for(;progress(state.days[d])>=50;d=addDate(d,-1))n++;return n}
const minutes=s=>{if(typeof s!=="string"||!/^([01]\d|2[0-3]):[0-5]\d$/.test(s))return NaN;return Number(s.slice(0,2))*60+Number(s.slice(3))};
function cleanRows(rows,month){return Array.isArray(rows)?rows.filter(r=>plain(r)&&validDate(r.date)&&r.date.startsWith(month)&&prayers.every((k,i)=>Number.isFinite(minutes(r[k]))&&(!i||minutes(r[k])>minutes(r[prayers[i-1]])))&&Number.isFinite(minutes(r.imsak))).map(r=>Object.fromEntries(["date","imsak",...prayers].map(k=>[k,r[k]]))):[]}
const pending=new Map();
async function schedule(month=today().slice(0,7)){
 if(!/^\d{4}-(0[1-9]|1[0-2])$/.test(month))return {rows:[],cached:false};
 const id=city().id,key="serambi-prayer-"+id+"-"+month;
 if(pending.has(key))return pending.get(key);
 const task=(async()=>{const cached=cleanRows(read(key,[]),month);try{
  const response=await fetch("https://api.myquran.com/v2/sholat/jadwal/"+id+"/"+month.replace("-","/"),{signal:AbortSignal.timeout(9000)});
  if(!response.ok)throw Error("API gagal");const data=await response.json(),rows=cleanRows(data.data?.jadwal,month);
  if(!data.status||!rows.length)throw Error("Data jadwal tidak valid");
  try{localStorage.setItem(key,JSON.stringify(rows))}catch{}return {rows,cached:false};
 }catch{return {rows:cached,cached:true}}})();pending.set(key,task);try{return await task}finally{pending.delete(key)}}
window.Serambi={get state(){return state},save,city,today,ramadan,rollDz,prayers,minutes,schedule,normalize,progress,streak,addDate,cities,worshipGroups,defaultPlan,allowedTask,cleanPlan,planFor,day,taskDone,worshipSummary};
const menu=$("menuButton");if(menu){menu.onclick=()=>{const open=menu.getAttribute("aria-expanded")!=="true";menu.setAttribute("aria-expanded",open);$("navMenu").classList.toggle("open",open)};document.addEventListener("keydown",e=>{if(e.key==="Escape"){$("navMenu").classList.remove("open");menu.setAttribute("aria-expanded","false")}});}
function showProgress(){const p=progress(state.days[today()]);if($("dailyProgress"))$("dailyProgress").textContent=p+"%";if($("dailyBar"))$("dailyBar").value=p;if($("streak"))$("streak").textContent=streak()+" hari";if($("motivation"))$("motivation").textContent=p===100?"Alhamdulillah, seluruh target hari ini tercatat.":p>=50?"Teruskan pelan-pelan, kamu sudah melangkah.":"Mulai dari yang bisa kamu lakukan hari ini.";if($("qDaily")){$("qDaily").textContent=day().qRead+" / "+day().qTarget+" halaman";$("qDailyBar").value=Math.min(100,day().qRead/day().qTarget*100)}}
function updateCountdown(){const r=ramadan();if($("countdown"))$("countdown").textContent=r.index<0?(-r.index)+" hari menuju Ramadan":r.active?"Hari ke-"+(r.index+1)+" Ramadan":"Ramadan telah berlalu";if($("ramadanLabel"))$("ramadanLabel").textContent=r.active?(r.total-r.index-1)+" hari tersisa":(state.settings.calendarMode==="khgt"?"KHGT Muhammadiyah · 1448–1449 H":"Kalender manual (data lama)")}
function renderChecks(id,keys){if(!$(id))return;$(id).replaceChildren(...keys.map(k=>{let l=document.createElement("label"),c=document.createElement("input");c.type="checkbox";c.checked=!!day().tasks[k];c.onchange=()=>{day().tasks[k]=c.checked;save();showProgress()};l.append(c,k);return l}))}
function setupQ(){if(!$("qTarget"))return;const refresh=()=>{$("qTarget").value=day().qTarget;$("qRead").value=day().qRead;showProgress()};const update=()=>{delete day().tasks.Tilawah;day().qTarget=int($("qTarget").value,1,604,20);day().qRead=int($("qRead").value,0,604);save();refresh()};$("qTarget").onchange=update;$("qRead").onchange=update;$("qDone").onclick=()=>{day().qRead=day().qTarget;save();refresh()};refresh()}
function renderJuz(){if(!$("juzGrid"))return;$("qtext").textContent=state.juz.length+" dari 30 juz · "+state.completedKhatam+" kali khatam tercatat";$("qbar").value=state.juz.length;$("juzGrid").replaceChildren(...Array.from({length:30},(_,i)=>{let b=document.createElement("button"),n=i+1;b.textContent="Juz "+n;b.setAttribute("aria-pressed",state.juz.includes(n));b.className=state.juz.includes(n)?"done":"";b.onclick=()=>{state.juz=state.juz.includes(n)?state.juz.filter(x=>x!==n):[...state.juz,n];save();renderJuz()};return b}))}
function renderFast(){if(!$("fastGrid"))return;let r=ramadan(),count=0;let buttons=Array.from({length:r.total},(_,i)=>{let date=addDate(r.start,i),b=document.createElement("button"),done=!!state.days[date]?.tasks.Puasa;if(done)count++;b.textContent=(i+1)+(done?" ✓":"");b.title=date;b.disabled=date>today();b.className=(done?"done ":"")+(date===today()?"current":"");b.setAttribute("aria-pressed",done);b.onclick=()=>{day(date).tasks.Puasa=!done;save();renderFast()};return b});$("fastGrid").replaceChildren(...buttons);$("fastBar").max=r.total;$("fastBar").value=count;$("fastProgress").textContent=count+" / "+r.total+" hari tercatat"}
let scheduleRequest=0;
async function renderSchedule(){if(!$("scheduleStatus"))return;let req=++scheduleRequest, month=$("scheduleMonth")?.value||today().slice(0,7);$("scheduleStatus").textContent="Memuat jadwal…";const res=await schedule(month);if(req!==scheduleRequest)return;let row=res.rows.find(r=>r.date===today());$("scheduleStatus").textContent=res.rows.length?(res.cached?"Jadwal tersimpan · offline":"Sumber: MyQuran"):"Jadwal belum tersedia. Hubungkan internet dan coba lagi.";
 $("prayerGrid").replaceChildren(...["imsak",...prayers].map((k,i)=>{let el=document.createElement("div"),label=document.createElement("span"),strong=document.createElement("strong");label.textContent=i===0?"Imsak":labels[i-1];strong.textContent=row?.[k]||"—";el.append(label,strong);return el}));
 if($("scheduleRows"))$("scheduleRows").replaceChildren(...res.rows.map(r=>{let tr=document.createElement("tr");if(r.date===today())tr.className="current";for(const k of ["date","imsak",...prayers]){let td=document.createElement("td");td.textContent=r[k];tr.append(td)}return tr}))
}
if($("city")){$("city").replaceChildren(...cities.map(c=>new Option(c.name,c.id)));$("city").value=city().id;$("city").onchange=()=>{state.settings.city=$("city").value;save();renderSchedule();window.dispatchEvent(new Event("serambi-city"))}}
if($("scheduleMonth")){$("scheduleMonth").value=today().slice(0,7);$("scheduleMonth").onchange=renderSchedule;$("reloadSchedule").onclick=renderSchedule}
renderSchedule();showProgress();updateCountdown();renderChecks("prayerTasks",labels);renderChecks("dzTasks",dzLabels);renderChecks("fastTask",["Puasa"]);setupQ();renderJuz();renderFast();
if($("resetJuz"))$("resetJuz").onclick=()=>{if(confirm((state.juz.length===30||state.qKhatam?.length===6236)?"Catat satu khatam dan mulai lagi?":"Mulai ulang progres juz yang belum selesai?")){if(state.juz.length===30||state.qKhatam?.length===6236)state.completedKhatam++;state.juz=[];state.qKhatam=[];save();renderJuz();window.dispatchEvent(new Event("serambi-quran"))}};
if($("dzAdd")){const render=()=>{$("dzAdd").textContent=state.dz;$("dzStatus").textContent=state.dz+" / "+state.dzTarget+(state.dz>=state.dzTarget?" · Target tercapai!":"");$("dzTarget").value=state.dzTarget};$("dzAdd").onclick=()=>{if(state.dz<state.dzTarget){state.dz++;if(state.dz===state.dzTarget)day().tasks.Dzikir=true;save();render()}};$("dzTarget").onchange=()=>{state.dzTarget=Number($("dzTarget").value);save();render()};$("dzReset").onclick=()=>{if(confirm("Reset hitungan dzikir?")){state.dz=0;save();render()}};const readings=[...document.querySelectorAll(".dzikir-item")];$("dzReading").replaceChildren(...readings.map(r=>new Option(r.querySelector("h3").textContent,r.id)));const select=()=>readings.forEach(r=>r.hidden=r.id!==$("dzReading").value);$("dzReading").onchange=select;select();render()}
if($("zakatForm")){let rup=n=>new Intl.NumberFormat("id-ID",{style:"currency",currency:"IDR",maximumFractionDigits:0}).format(n);const type=()=>{$("goldFields").hidden=$("zakatType").value!=="gold";$("incomeFields").hidden=!$("goldFields").hidden};const reset=()=>{for(let k of ["zakatTotal","nisabYear","nisabMonth"])$(k).textContent="—";$("zakatAmount").textContent="Rp 0";$("zakatStatus").textContent="Belum dihitung.";type()};$("zakatType").onchange=reset;$("zakatForm").onreset=()=>setTimeout(reset);$("zakatForm").onsubmit=e=>{e.preventDefault();const gold=Number($("goldPrice").value),goldMode=$("zakatType").value==="gold",value=goldMode?Number($("goldGrams").value)*gold:Number($("income").value)+Number($("otherIncome").value),year=gold*85,threshold=goldMode?year:year/12;const due=value>=threshold&&(!goldMode||$("haul").checked);$("zakatTotal").textContent=rup(value);$("nisabYear").textContent=rup(year);$("nisabMonth").textContent=goldMode?"—":rup(year/12);$("zakatAmount").textContent=rup(due?value*.025:0);$("zakatStatus").textContent=value<threshold?"Belum mencapai nisab":due?"Mencapai nisab":"Mencapai nisab, belum memenuhi haul"};type()}
if($("journal")&&!$("journalTitle")){let date=$("journalDate");date.value=today();date.max=today();const list=()=>{$("journalList").replaceChildren(...Object.keys(state.days).filter(d=>state.days[d].journal.trim()&&(!$("journalMonth")?.value||d.startsWith($("journalMonth").value))&&(! $("journalSearch")?.value||state.days[d].journal.toLowerCase().includes($("journalSearch").value.toLowerCase()))).sort().reverse().map(d=>{let b=document.createElement("button");b.className="journal-entry";b.textContent=d+" · "+state.days[d].journal.slice(0,80);b.onclick=()=>{date.value=d;load()};return b}))};const load=()=>{$("journal").value=state.days[date.value]?.journal||""};date.onchange=load;$("journal").oninput=()=>{if(validDate(date.value)&&date.value<=today()){day(date.value).journal=$("journal").value;save();list()}};load();list();if($("journalSearch"))$("journalSearch").oninput=list;if($("journalMonth"))$("journalMonth").onchange=list;if($("journalDelete"))$("journalDelete").onclick=()=>{if(confirm("Hapus catatan pada tanggal ini?")){day(date.value).journal="";save();load();list()}}}
if($("saveSettings")){
 const mode=$("calendarMode"),fields=["ramadanStart","ramadanDays","eidDateSetting"];
 const apply=(s)=>{$("ramadanStart").value=s.ramadanStart;$("ramadanDays").value=s.ramadanDays;$("eidDateSetting").value=s.eidDate;};
 mode.value=state.settings.calendarMode;apply(state.settings);
 const lock=()=>{fields.forEach(k=>$(k).disabled=mode.value==="khgt");if(mode.value==="khgt")apply(SerambiCalendar.KHGT);};
 mode.onchange=lock;lock();
 $("saveSettings").onclick=()=>{let start=$("ramadanStart").value,eid=$("eidDateSetting").value;if(!validDate(start)||eid&&!validDate(eid)){alert("Isi tanggal yang valid.");return}state.settings={...state.settings,...SerambiCalendar.resolve({...state.settings,calendarMode:mode.value,ramadanStart:start,ramadanDays:Number($("ramadanDays").value),eidDate:eid})};save();apply(state.settings);};
 $("backup").onclick=()=>{let url=URL.createObjectURL(new Blob([JSON.stringify({app:"serambi",version:2,data:state},null,2)],{type:"application/json"})),a=document.createElement("a");a.href=url;a.download="serambi-backup-"+today()+".json";a.click();setTimeout(()=>URL.revokeObjectURL(url),1000)};
 $("restore").onclick=()=>$("restoreFile").click();$("restoreFile").onchange=async e=>{try{const f=e.target.files[0];if(!f||f.size>5000000)throw Error();const j=JSON.parse(await f.text());if(j.app!=="serambi"||![1,2].includes(j.version))throw Error();const restored=normalize(j.data,j.version===2);if(confirm("Ganti catatan di browser ini dengan salinan tersebut? Cadangkan catatan saat ini terlebih dahulu jika perlu.")){state=restored;if(save())location.reload()}}catch{$("saveStatus").textContent="File cadangan tidak valid atau terlalu besar."}finally{e.target.value=""}}
}
let renderedDay=today();setInterval(()=>{if(document.body.classList?.contains?.("murottal-shell"))return;if(today()!==renderedDay){renderedDay=today();rollDz();Object.assign(state.settings,SerambiCalendar.forDate?SerambiCalendar.forDate(state.settings,today()):state.settings);updateCountdown();showProgress();renderChecks("prayerTasks",labels);renderChecks("dzTasks",dzLabels);renderChecks("fastTask",["Puasa"]);setupQ();renderFast();if($("scheduleMonth"))$("scheduleMonth").value=today().slice(0,7);renderSchedule()}},15000);
})();
