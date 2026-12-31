/* Quran reader: explicit daily verse credit, separate manual page log and bookmarks. */
(()=>{
"use strict";
const app=window.Serambi,$=id=>document.getElementById(id),s=app.state,base="https://equran.id/api/v2/";
const e=(tag,text,cls)=>{const n=document.createElement(tag);if(text!==undefined)n.textContent=text;if(cls)n.className=cls;return n};
const btn=(text,fn,cls="q-neutral")=>{const b=e("button",text,cls);b.type="button";b.onclick=fn;return b};
const status=t=>$("qStatus").textContent=t;
let catalogue=[],current=null,mode="read",page=0,request=0,tafReq=0,tafCache=null;
const size=()=> $("qPageSize").value==="all"?(current?.jumlahAyat||1):Number($("qPageSize").value);
const keys=(arr)=>new Set(arr||[]);
async function get(path){
 const key="serambi-quran-cache-"+path;
 try{const r=await fetch(base+path,{signal:AbortSignal.timeout(10000)});if(!r.ok)throw Error();const j=await r.json();if(j.code!==200||!j.data)throw Error();try{localStorage.setItem(key,JSON.stringify(j.data))}catch{}return {data:j.data,cached:false}}
 catch{try{const data=JSON.parse(localStorage.getItem(key));if(data)return {data,cached:true}}catch{}throw Error("Belum tersedia offline. Hubungkan internet untuk membuka bacaan ini.")}
}
function refresh(){
 const d=app.day(),count=d.qAyat?.length||0,target=d.qAyatTarget||20;
 $("qVerseSummary").textContent=count+" / "+target+" ayat";$("qVerseBar").value=Math.min(100,count/target*100);
 $("qVerseTarget").value=target;$("qManualSummary").textContent=d.qRead+" / "+d.qTarget+" halaman · catatan manual"+(app.taskDone(d,"Tilawah")?" · target tercatat":"");
 const last=s.qLast,meta=catalogue.find(x=>x.nomor===last?.s);$("qLastLabel").textContent=last?(meta?.namaLatin||"Surah "+last.s)+" · Ayat "+last.a:"Belum ditandai";
 let total=s.qKhatam?.length||0;$("qKhatamVerses").textContent=total.toLocaleString("id-ID")+" / 6.236 ayat unik ditandai · "+Math.round(total/6236*100)+"%";$("qKhatamBar").value=total;
}
function record(verses){
 if(!current||!verses.length)return;
 const d=app.day(),daily=keys(d.qAyat),all=keys(s.qKhatam);
 for(const a of verses){let k=current.nomor+":"+a;daily.add(k);all.add(k)}
 d.qAyat=[...daily];s.qKhatam=[...all];s.qLast={s:current.nomor,a:verses.at(-1)};
 if(app.save())status("Bacaan ditandai · "+d.qAyat.length+" ayat hari ini.");refresh();drawRead();
}
function bookmark(v){
 const i=s.qBookmark.findIndex(b=>b.s===current.nomor&&b.a===v);
 if(i>=0)s.qBookmark.splice(i,1);else if(s.qBookmark.length<2000)s.qBookmark.push({s:current.nomor,a:v});
 app.save();drawRead();drawMarks();
}
function drawRead(){
 const list=$("verseList");list.replaceChildren();if(!current){$("qMarkPage").disabled=true;return}
 const verses=current.ayat,limit=size(),pages=Math.ceil(verses.length/limit);page=Math.max(0,Math.min(pages-1,page));const chunk=verses.slice(page*limit,(page+1)*limit),daily=keys(app.day().qAyat);
 $("qRange").textContent="Ayat "+chunk[0].nomorAyat+"–"+chunk.at(-1).nomorAyat+" dari "+verses.length;$("qPageNumber").textContent=(page+1)+" / "+pages;
 $("qPrevious").disabled=page===0;$("qNext").disabled=page===pages-1;$("qMarkPage").disabled=false;$("qMarkPage").textContent="Tandai "+chunk.length+" ayat di halaman ini";
 for(const v of chunk){
  const n=v.nomorAyat,article=e("article",undefined,"q-verse"),head=e("div","Ayat "+n,"q-eyebrow"),ar=e("p",v.teksArab,"arabic");article.id="ayat-"+n;ar.lang="ar";ar.dir="rtl";
  const actions=e("div",undefined,"q-verse-actions"),marked=daily.has(current.nomor+":"+n),saved=s.qBookmark.some(b=>b.s===current.nomor&&b.a===n);
  const mark=btn(marked?"✓ Dibaca hari ini":"Tandai dibaca",()=>record([n])),fav=btn(saved?"★ Tersimpan":"☆ Bookmark",()=>bookmark(n));
  mark.setAttribute("aria-pressed",String(marked));fav.setAttribute("aria-pressed",String(saved));
  const upto=btn("Tandai sampai sini",()=>record(chunk.filter(a=>a.nomorAyat<=n).map(a=>a.nomorAyat)));upto.title="Tandai ayat "+chunk[0].nomorAyat+"–"+n+" di halaman ini";
  actions.append(mark,upto,fav,btn("Putar ayat",()=>playItem(item(current,v))),btn("Tafsir",()=>{setMode("tafsir");$("qTafsirAyah").value=n;drawTafsir()}));
  article.append(head,ar,e("p",v.teksLatin),e("p",v.teksIndonesia),actions);list.append(article);
 }
}
function drawMarks(){
 const list=$("bookmarkList");list.replaceChildren();if(!s.qBookmark.length){list.append(e("p","Belum ada bookmark."));return}
 for(const b of s.qBookmark){const row=e("div",undefined,"q-bookmark-row"),name=catalogue.find(x=>x.nomor===b.s)?.namaLatin||"Surah "+b.s;row.append(btn(name+" · Ayat "+b.a,()=>{setMode("read");load(b.s,b.a)}),btn("Hapus",()=>{s.qBookmark=s.qBookmark.filter(x=>x.s!==b.s||x.a!==b.a);app.save();drawMarks();drawRead()}));list.append(row)}
}
async function drawTafsir(){
 if(mode!=="tafsir"||!current)return;
 const id=current.nomor,seq=++tafReq,n=Number($("qTafsirAyah").value),list=$("tafsirList");list.textContent="Memuat tafsir…";
 try{if(tafCache?.id!==id){let {data}=await get("tafsir/"+id);if(seq!==tafReq||current?.nomor!==id)return;if(!Array.isArray(data.tafsir))throw Error("Format tafsir tidak dikenali.");tafCache={id,data:data.tafsir}}
 if(seq!==tafReq||mode!=="tafsir")return;const t=tafCache.data.find(v=>Number(v.ayat)===n),v=current.ayat.find(v=>v.nomorAyat===n);if(!t)throw Error("Tafsir ayat ini belum tersedia.");const ar=e("p",v?.teksArab||"","arabic");ar.dir="rtl";ar.lang="ar";const a=e("article",undefined,"q-verse");a.append(e("h3","Ayat "+n),ar,e("p",v?.teksIndonesia||""),e("p",t.teks));list.replaceChildren(a)
 }catch(err){if(seq===tafReq)list.textContent=err.message}
}
function options(){
 const q=$("surahSearch").value.toLowerCase().trim(),rows=catalogue.filter(x=>(x.nomor+" "+x.namaLatin+" "+(x.arti||"")).toLowerCase().includes(q));$("surahSelect").replaceChildren(...rows.map(x=>new Option(x.nomor+". "+x.namaLatin,x.nomor)));
 if(current&&rows.some(x=>x.nomor===current.nomor))$("surahSelect").value=current.nomor;
 else if(rows.length){const opt=new Option("Pilih surah…","");opt.disabled=true;opt.selected=true;$("surahSelect").prepend(opt)}
}
async function load(id,anchor=1){
 const seq=++request;tafReq++;current=null;drawRead();$("qPlay").disabled=true;$("qQueue").disabled=true;status("Memuat surah…");
 try{const {data,cached}=await get("surat/"+id);if(request!==seq)return;if(!Array.isArray(data.ayat)||!data.ayat.length||Number(data.nomor)!==Number(id))throw Error("Respons surah tidak valid.");
 current=data;const a=Math.max(1,Math.min(data.ayat.length,anchor));page=Math.floor((a-1)/size());
 $("surahTitle").textContent=data.nomor+". "+data.namaLatin+" · "+data.arti;$("qListenTitle").textContent=data.namaLatin;$("qTafsirTitle").textContent="Tafsir "+data.namaLatin;
 for(const key of ["qJump","qTafsirAyah"]){$(key).replaceChildren(...data.ayat.map(v=>new Option("Ayat "+v.nomorAyat,v.nomorAyat)));$(key).value=a}
 $("surahSearch").value="";options();$("qPlay").disabled=false;$("qQueue").disabled=false;
 status((cached?"Salinan lokal":"EQuran.id")+" · "+data.ayat.length+" ayat");drawRead();drawTafsir();refresh();
 if(anchor>1&&mode==="read")$("ayat-"+a)?.scrollIntoView({block:"start"});
 }catch(err){if(seq===request)status(err.message)}
}
function setMode(m){mode=m;document.querySelectorAll("[data-q-mode]").forEach(b=>b.setAttribute("aria-pressed",String(b.dataset.qMode===m)));document.querySelectorAll("[data-q-panel]").forEach(p=>p.hidden=p.dataset.qPanel!==m);$("qPicker").hidden=!["read","listen","tafsir"].includes(m);if(m==="tafsir")drawTafsir();if(m==="marks")drawMarks();refresh()}
function flip(delta){page+=delta;drawRead();if(current)$("qJump").value=current.ayat[page*size()]?.nomorAyat||1;$("qReader").scrollIntoView({block:"start"})}
const item=(data,v)=>({surah:Number(data.nomor),name:data.namaLatin,qari:$("qari").value,reciter:$("qari").selectedOptions[0]?.textContent||"",ayah:v?.nomorAyat||0,url:(v?v.audio:data.audioFull)?.[$("qari").value]});
const player=window.SerambiAudio;
function playItem(i){if(!player||!player.play(i))status("Audio tidak tersedia atau URL tidak dikenal.")}
function renderAudio(){
 if(!player)return;const a=player.snapshot();$("qNowPlaying").textContent=a.item?(a.item.name+(a.item.ayah?" · Ayat "+a.item.ayah:"")+" · "+a.item.reciter+(a.error?" · "+a.error:"")):"Belum ada sesi pemutaran.";
 $("qToggleAudio").textContent=a.playing?"Jeda":"Putar";$("qSeek").value=a.duration?100*a.time/a.duration:0;
 const fmt=n=>Math.floor(n/60)+":"+String(Math.floor(n%60)).padStart(2,"0");$("qTime").textContent=fmt(a.time)+" / "+fmt(a.duration);$("qRepeat").checked=a.repeat;$("qAutoplay").checked=a.auto;
 const list=$("qQueueList");list.replaceChildren(...a.queue.map((i,index)=>{const row=e("div",undefined,"q-bookmark-row");row.append(e("span",i.name+" · "+i.reciter),btn("Hapus",()=>player.remove(index)));return row}));if(!a.queue.length)list.append(e("p","Antrean kosong."));
}
document.querySelectorAll("[data-q-mode]").forEach(b=>b.onclick=()=>setMode(b.dataset.qMode));
$("surahSearch").oninput=options;$("surahSelect").onchange=()=>load(Number($("surahSelect").value));$("qResume").onclick=()=>{setMode("read");load(s.qLast?.s||1,s.qLast?.a||1)};
$("qPageSize").onchange=()=>{const a=Number($("qJump").value)||1;page=Math.floor((a-1)/size());drawRead()};$("qJump").onchange=()=>{page=Math.floor((Number($("qJump").value)-1)/size());drawRead();$("ayat-"+$("qJump").value)?.scrollIntoView({block:"start"})};
$("qPrevious").onclick=()=>flip(-1);$("qNext").onclick=()=>flip(1);$("qMarkPage").onclick=()=>record(current?.ayat.slice(page*size(),(page+1)*size()).map(v=>v.nomorAyat)||[]);
$("qTafsirAyah").onchange=drawTafsir;$("qVerseTarget").onchange=()=>{app.day().qAyatTarget=Math.max(1,Math.min(6236,Math.floor(Number($("qVerseTarget").value)||20)));app.save();refresh()};
$("qPlay").onclick=()=>current&&playItem(item(current));$("qQueue").onclick=()=>{if(current&&!player?.enqueue(item(current)))status("Audio tidak tersedia atau sudah ada di antrean.")};$("qToggleAudio").onclick=()=>{if(player?.snapshot().item)player.toggle();else if(current)playItem(item(current))};$("qNextAudio").onclick=()=>player?.step(1);$("qPrevAudio").onclick=()=>player?.step(-1);$("qSeek").onchange=()=>player?.seek(Number($("qSeek").value)/100);$("qRepeat").onchange=()=>player?.setRepeat($("qRepeat").checked);$("qAutoplay").onchange=()=>player?.setAuto($("qAutoplay").checked);
for(const key of ["qRead","qTarget","qDone"]){const n=$(key);n.addEventListener(key==="qDone"?"click":"change",()=>refresh())}
let lastDay=app.today();setInterval(()=>{if(document.body.classList.contains("murottal-shell"))return;if(lastDay!==app.today()){lastDay=app.today();refresh();drawRead()}},15000);
window.addEventListener("serambi-quran",refresh);window.addEventListener("serambi-audio",renderAudio);renderAudio();refresh();setMode("read");
(async()=>{try{const {data}=await get("surat");if(!Array.isArray(data))throw Error();catalogue=data}catch{catalogue=Array.from({length:114},(_,i)=>({nomor:i+1,namaLatin:"Surah "+(i+1),arti:""}))}options();await load(s.qLast?.s||1,s.qLast?.a||1)})();
})();
