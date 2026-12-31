/* Local-first journal: one entry per date, metadata extends existing backup v2. */
(()=>{
"use strict";
const app=window.Serambi,$=id=>document.getElementById(id),s=app.state;
const date=$("journalDate"),title=$("journalTitle"),mood=$("journalMood"),body=$("journal"),list=$("journalList");
const moods={tenang:"Tenang",senang:"Senang",sedih:"Sedih",lelah:"Lelah",bersyukur:"Bersyukur",biasa:"Biasa saja"};
const paths={plus:'<path d="M12 5v14M5 12h14"/>',book:'<path d="M12 7v14M3 18V4c3-1 6-1 9 2 3-3 6-3 9-2v14c-3-1-6-1-9 2-3-3-6-3-9-2Z"/>',pencil:'<path d="m16 3 5 5M4 20l4-1L21 6l-3-3L5 16Z"/>',trash:'<path d="M3 6h18M8 6V3h8v3m3 0-1 15H6L5 6M10 10v7m4-7v7"/>',star:'<path d="m12 3 2.8 5.7 6.2.9-4.5 4.4 1 6.2-5.5-3-5.5 3 1-6.2L3 9.6l6.2-.9Z"/>'};
function icon(name){return '<svg viewBox="0 0 24 24" width="19" height="19" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+paths[name]+'</svg>'}
function el(tag,text,cls){const n=document.createElement(tag);if(text!==undefined)n.textContent=text;if(cls)n.className=cls;return n}
function control(name,label,fn){const b=el("button",undefined,"journal-icon");b.type="button";b.innerHTML=icon(name);b.setAttribute("aria-label",label);b.title=label;b.onclick=fn;return b}
const fmt=d=>new Intl.DateTimeFormat("id-ID",{dateStyle:"long",timeZone:"UTC"}).format(new Date(d+"T00:00:00Z"));
const valid=d=>/^\d{4}-\d{2}-\d{2}$/.test(d)&&d<=app.today()&&Number.isFinite(Date.parse(d));
const content=d=>s.days[d]||{};
const has=d=>!!(d.journal?.trim()||d.journalTitle?.trim());
function count(){const n=body.value.trim()?body.value.trim().split(/\s+/u).length:0;$("journalWords").textContent=n+" kata"}
function load(d){if(!valid(d))return;date.value=d;const v=content(d);title.value=v.journalTitle||"";mood.value=v.journalMood||"";body.value=v.journal||"";count();$("journalPrompt").textContent=["Hal kecil apa yang membuatmu bersyukur hari ini?","Apa yang ingin kamu perbaiki esok hari?","Apa yang membuat hatimu terasa lebih ringan?"][Math.floor(Date.parse(d)/86400000)%3];$("saveStatus").textContent="Catatan tersimpan otomatis di perangkat ini."}
function persist(){if(!valid(date.value))return;const d=app.day(date.value);d.journal=body.value;d.journalTitle=title.value;d.journalMood=mood.value;const ok=app.save();$("saveStatus").textContent=ok?"Tersimpan otomatis.":"Gagal menyimpan. Cadangkan data sebelum meninggalkan halaman.";count();draw()}
function edit(d){load(d);$("journalEditor").scrollIntoView({block:"start"});title.focus()}
function remove(d){if(!confirm("Hapus catatan jurnal "+fmt(d)+"? Catatan ibadah pada tanggal ini tetap tersimpan."))return;let v=app.day(d);v.journal="";delete v.journalTitle;delete v.journalMood;delete v.journalFav;app.save();if(d===date.value)load(d);draw()}
let reading="";
function read(d){reading=d;const v=content(d);$("journalReadDate").textContent=fmt(d)+(moods[v.journalMood]?" · "+moods[v.journalMood]:"");$("journalReadTitle").textContent=v.journalTitle?.trim()||"Catatan hari ini";$("journalReadText").textContent=v.journal||"";$("journalRead").showModal()}
function draw(){
 const q=$("journalSearch").value.toLowerCase().trim(),month=$("journalMonth").value,filter=$("journalMoodFilter").value,fav=$("journalFavOnly").checked;
 let dates=Object.keys(s.days).filter(d=>{let v=s.days[d];return has(v)&&(!month||d.startsWith(month))&&(!filter||v.journalMood===filter)&&(!fav||v.journalFav)&&((v.journalTitle||"")+" "+v.journal).toLowerCase().includes(q)}).sort();if($("journalOrder").value==="new")dates.reverse();
 list.replaceChildren(...dates.map(d=>{const v=content(d),card=el("article",undefined,"journal-card"),top=el("div",undefined,"journal-card-meta"),actions=el("div",undefined,"journal-card-actions"),star=control("star",v.journalFav?"Hapus favorit":"Jadikan favorit",()=>{v.journalFav=!v.journalFav;app.save();draw()});star.setAttribute("aria-pressed",String(!!v.journalFav));top.append(el("small",fmt(d)+(moods[v.journalMood]?" · "+moods[v.journalMood]:"")),star);card.append(top,el("h3",v.journalTitle?.trim()||"Catatan hari ini"),el("p",v.journal.slice(0,180)+(v.journal.length>180?"…":"")));actions.append(control("book","Baca catatan",()=>read(d)),control("pencil","Edit catatan",()=>edit(d)),control("trash","Hapus catatan",()=>remove(d)));card.append(actions);return card}));
 if(!dates.length)list.append(el("p","Belum ada catatan yang sesuai dengan filter."));
}
date.max=app.today();date.onchange=()=>load(date.value);title.oninput=body.oninput=mood.onchange=persist;
$("journalNew").innerHTML=icon("plus")+" Tulis hari ini";$("journalNew").onclick=()=>edit(app.today());$("journalDelete").innerHTML=icon("trash");$("journalDelete").onclick=()=>remove(date.value);
$("journalReadClose").onclick=()=>$("journalRead").close();$("journalReadEdit").onclick=()=>{$("journalRead").close();edit(reading)};
for(const id of ["journalSearch","journalMonth","journalMoodFilter","journalFavOnly","journalOrder"]){$(id).addEventListener(id==="journalSearch"?"input":"change",draw)}
$("journalClear").onclick=()=>{for(const id of ["journalSearch","journalMonth","journalMoodFilter"])$(id).value="";$("journalFavOnly").checked=false;$("journalOrder").value="new";draw()};
load(app.today());draw();
})();
