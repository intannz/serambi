/* Feature-only presentation. The shared Serambi v2 store remains the source of truth. */
(()=>{
"use strict";
const app=window.Serambi;if(!app)return;
const $=id=>document.getElementById(id), page=document.body.dataset.page;
const dateText=d=>new Intl.DateTimeFormat("id-ID",{weekday:"long",day:"numeric",month:"long",year:"numeric",timeZone:"UTC"}).format(new Date(d+"T00:00:00Z"));
const shortDate=d=>new Intl.DateTimeFormat("id-ID",{day:"numeric",month:"short",timeZone:"UTC"}).format(new Date(d+"T00:00:00Z"));
const dayName=d=>new Intl.DateTimeFormat("id-ID",{weekday:"short",timeZone:"UTC"}).format(new Date(d+"T00:00:00Z"));
const labels=["Subuh","Dzuhur","Asar","Maghrib","Isya"];
const clock=()=>new Date(Date.now()+app.city().zone*3600000);
const seconds=()=>{const n=clock();return n.getUTCHours()*3600+n.getUTCMinutes()*60+n.getUTCSeconds()};
const hhmmss=n=>[Math.floor(n/3600),Math.floor(n%3600/60),n%60].map(v=>String(v).padStart(2,"0")).join(":");
const element=(tag,text,cls)=>{const e=document.createElement(tag);if(text!==undefined)e.textContent=text;if(cls)e.className=cls;return e};
function cachedToday(){
 try{const list=JSON.parse(localStorage.getItem("serambi-prayer-"+app.city().id+"-"+app.today().slice(0,7))||"[]");
 return list.find(r=>r.date===app.today()&&app.prayers.every((k,i)=>Number.isFinite(app.minutes(r[k]))&&(!i||app.minutes(r[k])>app.minutes(r[app.prayers[i-1]]))))||null}catch{return null}
}
let liveRow=null;
function nextPrayer(row,tomorrow,elapsed){
 if(!row)return null;
 const times=app.prayers.map(k=>app.minutes(row[k])*60);
 const active=times.findLastIndex(t=>t<=elapsed),next=times.findIndex(t=>t>elapsed);
 if(next>=0)return {active,next,left:times[next]-elapsed,tomorrow:false,time:row[app.prayers[next]]};
 const t=tomorrow?app.minutes(tomorrow.subuh)*60:NaN;
 return {active,next:0,left:Number.isFinite(t)?86400-elapsed+t:null,tomorrow:true,time:tomorrow?.subuh||null};
}
function flowerStage(p,total){return !total?0:p>=100?3:p>=65?2:p>=30?1:0}
function monday(date){return app.addDate(date,-((new Date(date+"T00:00:00Z").getUTCDay()+6)%7))}
const verses=[
 {arabic:"فَإِنَّ مَعَ الْعُسْرِ يُسْرًا",meaning:"Bersama kesulitan ada kemudahan.",ref:"QS. Asy-Syarh: 5",url:"https://quran.com/id/94/5",reflection:"Jika hari ini terasa berat, ambil satu langkah yang mampu kamu lakukan."},
 {arabic:"أَلَا بِذِكْرِ اللَّهِ تَطْمَئِنُّ الْقُلُوبُ",meaning:"Dengan mengingat Allah, hati menjadi tenteram.",ref:"QS. Ar-Ra’d: 28 (penggalan)",url:"https://quran.com/id/13/28",reflection:"Sisihkan sejenak waktu untuk berhenti, mengingat Allah, dan menenangkan hati."},
 {arabic:"يَا أَيُّهَا الَّذِينَ آمَنُوا اسْتَعِينُوا بِالصَّبْرِ وَالصَّلَاةِ ۚ إِنَّ اللَّهَ مَعَ الصَّابِرِينَ",meaning:"Mohonlah pertolongan melalui kesabaran dan salat. Allah bersama orang-orang yang sabar.",ref:"QS. Al-Baqarah: 153",url:"https://quran.com/id/2/153",reflection:"Tidak semua hal harus selesai sekarang. Kembalilah kepada doa dan salat dengan tenang."},
 {arabic:"لَا تَقْنَطُوا مِنْ رَحْمَةِ اللَّهِ",meaning:"Jangan kehilangan harapan akan rahmat Allah.",ref:"QS. Az-Zumar: 53 (penggalan)",url:"https://quran.com/id/39/53",reflection:"Jika pernah terlewat, selalu ada kesempatan untuk kembali memulai."}
];
function verseAt(date){const n=Math.floor(Date.parse(date)/86400000);return verses[((n%verses.length)+verses.length)%verses.length]}
// A 24-hour time axis, with a schematic daytime arc and a separate night track.
function solarPosition(row,elapsed){
 if(!row)return null;
 const start=app.minutes(row.subuh)*60,end=app.minutes(row.maghrib)*60;
 if(!Number.isFinite(start)||!Number.isFinite(end)||end<=start)return null;
 const x=t=>4+92*t/86400, y=t=>82-66*Math.sin(Math.PI*(t-start)/(end-start));
 const daytime=elapsed>=start&&elapsed<end;
 const day=Array.from({length:101},(_,i)=>{const t=start+(end-start)*i/100;return (i?"L":"M")+(x(t)*10).toFixed(4)+" "+y(t).toFixed(4)}).join(" ");
 const night="M40 82 H"+x(start)*10+" M"+x(end)*10+" 82 H960";
 const ticks=app.prayers.map(k=>{const t=app.minutes(row[k])*60,px=x(t)*10;return "M"+px+" 86 V95"}).join(" ");
 return {x:x(Math.max(0,Math.min(86400,elapsed))),y:daytime?y(elapsed):82,daytime,day,night,ticks};
}
window.SerambiFeatures={nextPrayer,flowerStage,monday,verseAt,solarPosition};
if(page==="jadwal"){
 let request=0,monthRequest=0,daySeen=app.today(),nextRow=null,source="",nextFetch="",renderKey="";
 const city=$("featureCity"),month=$("featureMonth");
 city.replaceChildren(...app.cities.map(c=>new Option(c.name,c.id)));city.value=app.city().id;month.value=app.today().slice(0,7);
 const status=res=>res.rows.length?(res.cached?"Jadwal cache MyQuran · offline":"Sumber: MyQuran"):"Jadwal belum tersedia. Sambungkan internet dan coba lagi.";
 function drawToday(){
  const date=app.today(),elapsed=seconds(),info=nextPrayer(liveRow,nextRow,elapsed);
  $("scheduleDate").textContent=dateText(date);$("localClock").textContent=hhmmss(elapsed)+" "+({7:"WIB",8:"WITA",9:"WIT"}[app.city().zone]||"waktu setempat")+" · waktu setempat";
  $("nextPrayer").textContent=info?labels[info.next]:"—";
  $("nextPrayerDetail").textContent=info?(info.tomorrow?"Besok · "+(info.time||"jadwal besok belum tersedia"):"Hari ini · "+info.time):"Jadwal belum tersedia";
  $("prayerCountdown").textContent=info&&info.left!==null?hhmmss(info.left):"--:--:--";
  const key=[date,source,JSON.stringify(liveRow),info?.active,info?.next,info?.tomorrow,app.ramadan(date).active].join("|");
  if(key!==renderKey){
   renderKey=key;
   $("todayPrayers").replaceChildren(...app.prayers.map((k,i)=>{
    const el=element("div",undefined,"prayer-time"+(info?.active===i?" active":"")+(info?.next===i&&!info.tomorrow?" next":""));
    el.append(element("span",labels[i]),element("strong",liveRow?.[k]||"—"),element("small",info?.active===i?"Sedang berlangsung":info?.next===i&&!info.tomorrow?"Berikutnya":""));return el;
   }));
   $("imsakToday").hidden=!app.ramadan(date).active;
   $("imsakToday").textContent="Imsak Ramadan hari ini: "+(liveRow?.imsak||"—");
   $("solarLabels").replaceChildren(...app.prayers.map((k,i)=>{const el=element("div",labels[i]);el.append(element("span",liveRow?.[k]||"—"));return el}));
  }
  const sun=$("solarSun"),position=solarPosition(liveRow,elapsed);
  sun.hidden=!position;
  if(position){
   sun.style.left=position.x+"%";sun.style.top=position.y+"%";sun.dataset.night=String(!position.daytime);
   $("solarDay")?.setAttribute("d",position.day);$("solarNight")?.setAttribute("d",position.night);$("solarTicks")?.setAttribute("d",position.ticks);
   $("solarNote").textContent="Sekarang "+hhmmss(elapsed).slice(0,5)+" · "+(info?.active<0?"Sebelum Subuh":labels[info?.active]||"Waktu setempat")+" · ilustrasi fase, bukan posisi astronomis.";
  }else{
   $("solarDay")?.setAttribute("d","");$("solarNight")?.setAttribute("d","");$("solarTicks")?.setAttribute("d","");$("solarNote").textContent="Lintasan menunggu jadwal aktual.";
  }
  window.SerambiTheme?.sync();
 }
 async function fetchToday(){
  const id=++request,date=app.today(),cityId=app.city().id, tomorrow=app.addDate(date,1);
  liveRow=cachedToday();nextRow=null;nextFetch="";source="";renderKey="";$("todayStatus").textContent=liveRow?"Jadwal cache · memperbarui…":"Memuat jadwal MyQuran…";drawToday();
  const res=await app.schedule(date.slice(0,7));
  if(id!==request||cityId!==app.city().id||date!==app.today())return;
  liveRow=res.rows.find(r=>r.date===date)||null;nextRow=res.rows.find(r=>r.date===tomorrow)||null;source=status(res);
  $("todayStatus").textContent=liveRow?source:res.rows.length?"Data hari ini belum tersedia dalam jadwal bulan ini.":source;drawToday();maybeTomorrow();
 }
 async function maybeTomorrow(){
  if(!liveRow||nextRow||seconds()<app.minutes(liveRow.isya)*60)return;
  const date=app.today(),tomorrow=app.addDate(date,1),key=app.city().id+tomorrow;if(nextFetch===key)return;
  nextFetch=key;const id=request,res=await app.schedule(tomorrow.slice(0,7));
  if(id!==request||date!==app.today())return;nextRow=res.rows.find(r=>r.date===tomorrow)||null;drawToday();
 }
 async function fetchMonth(){
  if(!month.value)return;const id=++monthRequest,selected=month.value,cityId=app.city().id;
  $("monthStatus").textContent="Memuat jadwal…";$("monthRows").replaceChildren();$("emptySchedule").hidden=true;
  const res=await app.schedule(selected);if(id!==monthRequest||cityId!==app.city().id||selected!==month.value)return;
  $("monthStatus").textContent=status(res);$("emptySchedule").hidden=!!res.rows.length;
  $("monthRows").replaceChildren(...[...res.rows].sort((a,b)=>a.date.localeCompare(b.date)).map(r=>{
   const tr=element("tr");if(r.date===app.today())tr.className="current";
   tr.append(element("td",shortDate(r.date)),...["imsak",...app.prayers].map(k=>element("td",r[k])));return tr;
  }));
 }
 city.onchange=()=>{if(!app.cities.some(c=>c.id===city.value))return;app.state.settings.city=city.value;app.save();window.dispatchEvent(new Event("serambi-city"));fetchToday();fetchMonth()};
 month.onchange=fetchMonth;$("featureReload").onclick=()=>{fetchToday();fetchMonth()};
 fetchToday();fetchMonth();setInterval(()=>{if(daySeen!==app.today()){const was=daySeen.slice(0,7);daySeen=app.today();if(month.value===was)month.value=daySeen.slice(0,7);fetchToday();fetchMonth()}else{drawToday();maybeTomorrow()}},1000);
}
if(page==="ibadah"){
 let selected=app.today(),lastToday=selected,editSet=null,customList=[],historyMonth=selected.slice(0,7);
 const dateInput=$("trackerDate"),monthInput=$("historyMonth");
 // Start the new tracker without discarding legacy task values or changing old daily snapshots.
 if(!Array.isArray(app.state.settings.worshipPlan))app.state.settings.worshipPlan=[...app.defaultPlan];
 const activate=date=>{const d=app.day(date);if(!Array.isArray(d.plan))d.plan=app.planFor(date);return d};
 activate(selected);app.save();
 const data=()=>app.state.days[selected];
 const currentPlan=()=>data()?.plan??app.planFor(selected);
 const label=k=>k.startsWith("Pribadi: ")?k.slice(9):k==="Ashar"?"Asar":k==="Puasa"?"Puasa Ramadan":k==="Dzikir"?"Dzikir tasbih":k;
 const getSummary=d=>{const record=app.state.days[d];return app.worshipSummary(record,record?.plan??app.planFor(d))};
 function choose(date){
  if(!/^\d{4}-\d{2}-\d{2}$/.test(date)||!Number.isFinite(Date.parse(date))||new Date(date).toISOString().slice(0,10)!==date||date>app.today())return;
  selected=date;historyMonth=date.slice(0,7);closeEditor();draw();
 }
 function drawSummary(){
  const {done,total,percent}=getSummary(selected);
  $("trackerDateLabel").textContent=dateText(selected);$("worshipPercent").textContent=total?percent+"%":"—";$("worshipCount").textContent=total?done+" dari "+total+" aktivitas tercatat":"Tidak ada target yang berlaku";$("worshipBar").value=percent;
  const complete=total&&done===total;
  $("worshipMessage").textContent=complete?"Alhamdulillah, target tercatat.":!total?"Tidak perlu memaksakan diri.":done?"Sedikit demi sedikit.":"Bismillah, mulai hari ini.";
  $("worshipEncouragement").textContent=complete?"Semoga Allah menerima ibadahmu dan memudahkanmu untuk terus istiqamah.":!total?"Jalani ibadah sesuai keadaan dan kemampuanmu.":done?"Lanjutkan sesuai kemampuanmu.":"Setiap langkah kebaikan dapat dimulai dari hal kecil.";
  const phase=flowerStage(percent,total),flower=$("worshipFlower"),names=["Tunas","Tanaman muda","Kuncup","Mekar"];
  if(flower.dataset.stage!==String(phase)){flower.dataset.stage=String(phase);flower.classList.remove("changed");void flower.offsetWidth;flower.classList.add("changed")}
  flower.setAttribute("aria-label","Tahap visual bunga: "+names[phase]);$("flowerCaption").textContent=names[phase];
 }
 function drawGroups(){
  const plan=currentPlan(),d=data(),all=[...app.worshipGroups,{name:"Aktivitas pribadi",items:plan.filter(k=>k.startsWith("Pribadi: "))}];
  const sections=all.map(group=>({name:group.name,items:group.items.filter(k=>plan.includes(k))})).filter(group=>group.items.length);
  $("trackerGroups").replaceChildren(...sections.map(group=>{
   const section=element("section",undefined,"feature-panel tracker-group");section.append(element("h3",group.name));
   for(const k of group.items){
    const excused=!!d?.excused?.includes(k),auto=k==="Tilawah"&&!!d&&(d.qRead>=d.qTarget||(d.qAyat?.length||0)>=(d.qAyatTarget||20));
    const row=element("div",undefined,"tracker-row"+(excused?" excused":"")),lbl=element("label"),cb=element("input");cb.type="checkbox";cb.checked=app.taskDone(d,k);cb.disabled=excused||auto;
    const name=element("span",label(k)+(auto?" · target tercapai":""));lbl.append(cb,name);
    cb.onchange=()=>{const record=activate(selected);record.tasks[k]=cb.checked;app.save();drawSummary();drawHistory()};
    const skip=element("button",excused?"Berlaku lagi":"Berhalangan","outline-btn excuse-btn");skip.type="button";skip.setAttribute("aria-pressed",String(excused));skip.setAttribute("aria-label",(excused?"Berlakukan kembali ":"Tandai berhalangan: ")+label(k));
    skip.onclick=()=>{const record=activate(selected),prior=record.excused||[];record.excused=excused?prior.filter(x=>x!==k):[...prior,k];app.save();drawGroups();drawSummary();drawHistory()};
    row.append(lbl,skip);section.append(row);
   }return section;
  }));
  if(!sections.length)$("trackerGroups").append(element("p","Belum ada target. Pilih aktivitas di Atur target.","subtle"));
 }
 function drawDates(){
  dateInput.max=app.today();dateInput.value=selected;$("nextDay").disabled=selected>=app.today();$("backToday").disabled=selected===app.today();
  const start=monday(selected);
  $("weekStrip").replaceChildren(...Array.from({length:7},(_,i)=>{const date=app.addDate(start,i),b=element("button");b.type="button";b.disabled=date>app.today();if(date===selected)b.setAttribute("aria-current","date");b.setAttribute("aria-label",dateText(date));b.append(element("span",dayName(date)),element("strong",date.slice(8)));b.onclick=()=>choose(date);return b}));
  $("trackerHeading").textContent=selected===app.today()?"Catatan hari ini":"Catatan ibadah";$("trackerSeason").textContent=(app.ramadan(selected).active?"Ramadan · Hari ke-"+(app.ramadan(selected).index+1):"Hari biasa")+" · "+dateText(selected);
 }
 function drawHistory(){
  const week=Array.from({length:7},(_,i)=>app.addDate(selected,i-6));
  $("weeklyBars").replaceChildren(...week.map(d=>{const s=getSummary(d),col=element("div",undefined,"weekly-bar"),track=element("div",undefined,"bar-track"),fill=element("div",undefined,"bar-fill");fill.style.height=s.percent+"%";track.append(fill);col.append(element("span",s.percent+"%"),track,element("span",dayName(d)));col.setAttribute("aria-label",dateText(d)+": "+s.percent+"%");return col}));
  $("weeklyNote").textContent=week.filter(d=>getSummary(d).done>0).length+" dari 7 hari memiliki catatan aktivitas.";
  monthInput.value=historyMonth;monthInput.max=app.today().slice(0,7);
  const first=historyMonth+"-01",start=(new Date(first+"T00:00:00Z").getUTCDay()+6)%7,year=Number(historyMonth.slice(0,4)),month=Number(historyMonth.slice(5,7)),len=new Date(Date.UTC(year,month,0)).getUTCDate();
  $("historyGrid").replaceChildren(...["Sen","Sel","Rab","Kam","Jum","Sab","Min"].map(x=>element("div",x,"weekday")),...Array.from({length:start},()=>element("div")),...Array.from({length:len},(_,i)=>{const date=app.addDate(first,i),s=getSummary(date),b=element("button",String(i+1));b.type="button";b.disabled=date>app.today();b.dataset.level=s.total&&s.done===s.total?"complete":s.done?"partial":"empty";if(date===selected)b.setAttribute("aria-current","date");b.setAttribute("aria-label",dateText(date)+", "+s.done+" dari "+s.total+" tercatat");b.onclick=()=>choose(date);return b}));
 }
 function drawReading(){const d=data();$("trackQTarget").value=d?.qTarget||20;$("trackQRead").value=d?.qRead||0}
 function drawVerse(){const v=verseAt(app.today());$("verseArabic").textContent=v.arabic;$("verseMeaning").textContent=v.meaning;$("verseSource").textContent=v.ref;$("verseSource").href=v.url;$("verseReflection").textContent=v.reflection}
 function draw(){drawDates();drawSummary();drawGroups();drawReading();drawHistory();drawVerse()}
 function closeEditor(){editSet=null;$("planEditor").hidden=true;$("editPlan").setAttribute("aria-expanded","false")}
 function drawEditor(){
  const groups=[...app.worshipGroups,{name:"Aktivitas pribadi",items:customList}];
  $("planOptions").replaceChildren(...groups.filter(g=>g.items.length).map(g=>{const field=element("fieldset");field.append(element("legend",g.name));for(const key of g.items){const l=element("label"),cb=element("input");cb.type="checkbox";cb.checked=editSet.has(key);cb.onchange=()=>{if(cb.checked)editSet.add(key);else editSet.delete(key)};l.append(cb,element("span",label(key)));field.append(l)}return field}));
 }
 $("editPlan").onclick=()=>{if(editSet){closeEditor();return}editSet=new Set(currentPlan());if(!app.ramadan(selected).active)for(const k of app.worshipGroups[4].items)if(app.state.settings.worshipPlan.includes(k))editSet.add(k);customList=[...new Set([...currentPlan(),...app.state.settings.worshipPlan].filter(k=>k.startsWith("Pribadi: ")))];$("planDefault").checked=selected===app.today();$("customName").value="";$("customStatus").textContent="";$("planEditor").hidden=false;$("editPlan").setAttribute("aria-expanded","true");drawEditor()};
 $("cancelPlan").onclick=closeEditor;
 $("customForm").onsubmit=e=>{e.preventDefault();const k="Pribadi: "+$("customName").value.trim();if(!app.allowedTask(k)||customList.length>=30){$("customStatus").textContent="Isi nama aktivitas yang valid (maksimal 60 karakter).";return}if(!customList.includes(k))customList.push(k);editSet.add(k);$("customName").value="";$("customStatus").textContent="Aktivitas ditambahkan. Simpan target untuk menerapkan.";drawEditor()};
 $("savePlan").onclick=()=>{if(!editSet)return;const plan=app.cleanPlan([...editSet]),d=activate(selected);d.plan=plan.filter(k=>app.ramadan(selected).active||!app.worshipGroups[4].items.includes(k));if($("planDefault").checked)app.state.settings.worshipPlan=plan;app.save();closeEditor();draw()};
 dateInput.onchange=()=>choose(dateInput.value);$("previousDay").onclick=()=>choose(app.addDate(selected,-1));$("nextDay").onclick=()=>choose(app.addDate(selected,1));$("backToday").onclick=()=>choose(app.today());monthInput.onchange=()=>{if(/^\d{4}-(0[1-9]|1[0-2])$/.test(monthInput.value)&&monthInput.value<=app.today().slice(0,7)){historyMonth=monthInput.value;drawHistory()}};
 function updateReading(done=false){const d=activate(selected),clamp=(v,a,b,f)=>v===""?f:Math.max(a,Math.min(b,Math.floor(Number(v)||f)));d.qTarget=clamp($("trackQTarget").value,1,604,20);d.qRead=done?d.qTarget:clamp($("trackQRead").value,0,604,0);delete d.tasks.Tilawah;app.save();drawReading();drawGroups();drawSummary();drawHistory()}
 $("trackQTarget").onchange=()=>updateReading();$("trackQRead").onchange=()=>updateReading();$("trackQDone").onclick=()=>updateReading(true);
 draw();setInterval(()=>{if(lastToday!==app.today()){const follow=selected===lastToday;lastToday=app.today();if(follow){activate(lastToday);app.save();choose(lastToday)}else draw()}},15000);
}
})();
