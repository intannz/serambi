const fs=require("node:fs"),vm=require("node:vm"),assert=require("node:assert/strict");
const read=p=>fs.readFileSync(p,"utf8"),flush=()=>new Promise(r=>setImmediate(r));
class El{
 constructor(tag="div"){this.tagName=tag;this.children=[];this.dataset={};this.attrs={};this.style={};this.value="";this.hidden=false;this.checked=false;this.disabled=false;this.textContent="";this.handlers={};this.classList={set:new Set(),contains(k){return this.set.has(k)},add(k){this.set.add(k)},toggle(k,v){v?this.set.add(k):this.set.delete(k)}}}
 append(...n){this.children.push(...n)} prepend(...n){this.children.unshift(...n)} replaceChildren(...n){this.children=n} setAttribute(k,v){this.attrs[k]=String(v)}getAttribute(k){return this.attrs[k]}hasAttribute(k){return k in this.attrs} addEventListener(k,f){(this.handlers[k]??=[]).push(f)} dispatchEvent(e){for(const f of this.handlers[e.type]||[])f(e)} click(){if(!this.disabled){this.onclick?.();this.dispatchEvent({type:"click"})}} focus(){} scrollIntoView(){} showModal(){this.open=true}close(){this.open=false} querySelector(k){return (this._query??={})[k]??=((this._query)[k]=new El())}
 get selectedOptions(){return [{textContent:"Test Qari"}]} 
}
const rows=Array.from({length:25},(_,i)=>({nomorAyat:i+1,teksArab:"١",teksLatin:"test",teksIndonesia:"fixture",audio:{"01":"https://cdn.equran.id/audio/test-"+i+".mp3"}}));
const surah=n=>({nomor:n,namaLatin:"Fixture "+n,arti:"Test",jumlahAyat:rows.length,ayat:rows,audioFull:{"01":"https://cdn.equran.id/audio/test-surah"+n+".mp3"}});
const storage=new Map();
function env(page){
 const ids=Object.fromEntries([...read(page+".html").matchAll(/id="([^"]+)"/g)].map(m=>[m[1],new El()])),body=new El("body");body.dataset.page=page;
 const modes=["read","listen","tafsir","marks","progress"].map(v=>Object.assign(new El("button"),{dataset:{qMode:v}})),panels=modes.map(v=>Object.assign(new El(),{dataset:{qPanel:v.dataset.qMode}}));
 const events={},docHandlers={},audioInstances=[];
 class Audio extends El{constructor(){super("audio");this.paused=true;this.currentTime=0;this.duration=120;audioInstances.push(this)}play(){this.paused=false;this.dispatchEvent({type:"play"});return Promise.resolve()}pause(){this.paused=true;this.dispatchEvent({type:"pause"})}removeAttribute(){}load(){}}
 const c={document:{body,hidden:false,createElement:t=>{let el=new El(t);if(t==="iframe")el.contentWindow={location:{replace(v){el.src=v}},Event:class{constructor(type){this.type=type}},dispatchEvent(){}};return el},getElementById:k=>ids[k]||null,querySelectorAll:q=>q==="[data-q-mode]"?modes:q==="[data-q-panel]"?panels:[],querySelector:()=>null,addEventListener:(k,f)=>docHandlers[k]=f},location:{protocol:"https:",href:"https://serambi.test/"+page+".html",origin:"https://serambi.test",pathname:"/"+page+".html",replace(v){this.href=v}},history:{pushState(a,b,v){c.location.href=v}},navigator:{},Audio,URL,Intl,Date,AbortSignal,Option:class{constructor(text,value){this.textContent=text;this.value=value}},Event:class{constructor(type){this.type=type}},localStorage:{getItem:k=>storage.get(k)||null,setItem:(k,v)=>storage.set(k,String(v))},setInterval(){},setTimeout(){},confirm:()=>true,addEventListener:(k,f)=>(events[k]??=[]).push(f),dispatchEvent:e=>(events[e.type]||[]).forEach(f=>f(e)),fetch:async url=>({ok:true,json:async()=>({code:200,data:url.endsWith("/surat")?[{nomor:1,namaLatin:"Fixture 1",arti:"Test"},{nomor:2,namaLatin:"Fixture 2",arti:"Test"}]:url.includes("/tafsir/")?{tafsir:rows.map(v=>({ayat:v.nomorAyat,teks:"Fixture tafsir "+v.nomorAyat}))}:surah(Number(url.split("/").pop()))})})};c.window=c;c.parent=c;vm.createContext(c);
 if(ids.qPageSize)ids.qPageSize.value="10";if(ids.qari)ids.qari.value="01";if(ids.journalOrder)ids.journalOrder.value="new";
 for(const f of ["js/khgt-data.js","js/calendar.js","js/app.js",...(page==="quran"?["js/murottal.js","js/quran-reader.js"]:page==="jurnal"?["js/journal.js"]:page==="kalender"?["js/final.js"]:[])])vm.runInContext(read(f),c);return {c,ids,modes,panels,audioInstances}
}
(async()=>{
 const q=env("quran");await flush();await flush();let {c,ids}=q;const app=c.Serambi,day=app.today();
 assert.equal(ids.verseList.children.length,10);assert.equal(ids.qPageNumber.textContent,"1 / 3");
 ids.qMarkPage.click();ids.qMarkPage.click();assert.equal(app.state.days[day].qAyat.length,10);assert.equal(app.state.qKhatam.length,10);assert.equal(app.state.days[day].qRead,0);
 ids.qNext.click();assert.equal(ids.qPageNumber.textContent,"2 / 3");ids.qMarkPage.click();assert.equal(app.state.days[day].qAyat.length,20);assert.ok(app.taskDone(app.state.days[day],"Tilawah"));
 ids.qPageSize.value="5";ids.qPageSize.onchange();assert.equal(ids.verseList.children.length,5);
 const restored=app.normalize(JSON.parse(storage.get("serambi-v2")),true);assert.equal(restored.qKhatam.length,20);assert.equal(restored.days[day].qAyat.length,20);
 q.modes[2].click();await flush();assert.equal(q.panels[0].hidden,true);assert.equal(q.panels[2].hidden,false);assert.equal(ids.tafsirList.children.length,1);
 q.modes[1].click();ids.qPlay.click();assert.ok(c.SerambiAudio.snapshot().playing);assert.equal(q.panels[0].hidden,true);assert.equal(c.SerambiAudio.snapshot().item.surah,1);
 assert.equal(c.SerambiAudio.play({surah:1,url:"javascript:alert(1)"}),false);
 ids.qQueue.click();assert.equal(c.SerambiAudio.snapshot().queue.length,1);c.SerambiAudio.navigate("https://serambi.test/jurnal.html");assert.ok(c.document.body.classList.contains("murottal-shell"));assert.ok(c.SerambiAudio.snapshot().playing);assert.equal(q.audioInstances.length,1);
 c.SerambiAudio.toggle();assert.equal(c.SerambiAudio.snapshot().playing,false);c.SerambiAudio.toggle();assert.equal(c.SerambiAudio.snapshot().playing,true);
 const journal=env("jurnal"),j=journal.ids,ja=journal.c.Serambi;j.journalTitle.value="Catatan awal";j.journalTitle.oninput();j.journal.value="Hari yang baik";j.journal.oninput();j.journalMood.value="senang";j.journalMood.onchange();assert.equal(j.journalWords.textContent,"3 kata");assert.equal(j.journalList.children.length,1);let card=j.journalList.children[0];card.children[0].children[1].click();assert.ok(ja.state.days[day].journalFav);j.journalFavOnly.checked=true;j.journalFavOnly.dispatchEvent({type:"change"});assert.equal(j.journalList.children.length,1);
 const check=ja.normalize(JSON.parse(storage.get("serambi-v2")),true);assert.equal(check.days[day].journalTitle,"Catatan awal");assert.equal(check.days[day].journalMood,"senang");assert.equal(check.days[day].journalFav,true);assert.equal(check.days[day].qAyat.length,20);
 card=j.journalList.children[0];card.children.at(-1).children[0].click();assert.equal(j.journalReadText.textContent,"Hari yang baik");j.journalReadClose.click();card.children.at(-1).children[2].click();assert.equal(ja.state.days[day].journal,"");assert.equal(ja.state.days[day].qAyat.length,20);
 console.log("PASS: Quran five modes, pagination, unique per-day verse marks, manual pages separate, backup normalization, ayat tafsir, mocked persistent audio/queue, journal CRUD, favorites/mood and data preservation");
})().catch(e=>{console.error(e);process.exitCode=1});
