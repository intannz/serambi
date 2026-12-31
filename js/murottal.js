/* Persistent, opt-in playback shell. Normal links and file:// remain multipage.
   Only after a user plays recitation do same-origin page links use one iframe.
   The active page is its own document, so all existing lifecycle code remains isolated. */
(()=>{
"use strict";
const routeNames=new Set(["index.html","jadwal.html","ibadah.html","quran.html","doa.html","dzikir.html","zakat.html","kalender.html","jurnal.html","tentang.html"]);
const sameOrigin=location.protocol==="https:"||location.protocol==="http:";
const parentPlayer=(()=>{try{return window.parent!==window&&window.parent.SerambiAudio?.persistent?window.parent.SerambiAudio:null}catch{return null}})();
function eligible(a,event){if(!sameOrigin||!a||a.target&&a.target!=="_self"||a.hasAttribute("download")||event.defaultPrevented||event.button!==0||event.ctrlKey||event.metaKey||event.shiftKey||event.altKey)return null;const u=new URL(a.href,location.href);return u.origin===location.origin&&routeNames.has(u.pathname.split("/").pop())&&!(u.pathname===location.pathname&&u.hash)?u:null}
if(parentPlayer){
 window.SerambiAudio=parentPlayer;
 document.addEventListener("click",ev=>{const u=eligible(ev.target.closest?.("a[href]"),ev);if(u){ev.preventDefault();parentPlayer.navigate(u.href);return}const a=ev.target.closest?.("a[href]");if(a&&!ev.defaultPrevented&&!a.target&&!ev.ctrlKey&&!ev.metaKey&&!ev.shiftKey&&ev.button===0){const dest=new URL(a.href,location.href);if(/^https?:$/.test(dest.protocol)&&dest.origin!==location.origin){ev.preventDefault();window.open(dest.href,"_blank","noopener")}}});
 return;
}
if(document.body.dataset.page!=="quran")return;
const audio=new Audio();audio.preload="metadata";
let current=null,queue=[],auto=false,repeat=false,error="",frame=null,mini=null,themeObserver=null,navToken=0,lastRoute=location.href;
const valid=i=>i&&Number.isInteger(i.surah)&&i.surah>=1&&i.surah<=114&&typeof i.url==="string"&&/^https:\/\/cdn\.equran\.id\//.test(i.url);
const snapshot=()=>({item:current,queue:[...queue],auto,repeat,playing:!!current&&!audio.paused,error,time:Number.isFinite(audio.currentTime)?audio.currentTime:0,duration:Number.isFinite(audio.duration)?audio.duration:0});
function notify(){
 const data=snapshot();window.dispatchEvent(new Event("serambi-audio"));
 try{frame?.contentWindow.dispatchEvent(new frame.contentWindow.Event("serambi-audio"))}catch{}
 if(!mini&&current)makeMini();if(!mini)return;try{mini.dataset.tone=(frame?.contentDocument?.body||document.body).dataset.theme||"light"}catch{}
 mini.hidden=!current;mini.querySelector("strong").textContent=current?current.name+(current.ayah?" · Ayat "+current.ayah:""):"";mini.querySelector("small").textContent=error||current?.reciter||"";mini.querySelector("[data-toggle]").textContent=data.playing?"Ⅱ":"▶";mini.querySelector("[data-toggle]").setAttribute("aria-label",data.playing?"Jeda murottal":"Putar murottal");mini.querySelector("progress").value=data.duration?100*data.time/data.duration:0;
 document.body.classList.toggle("murottal-active",!!current);
 if("mediaSession" in navigator){try{navigator.mediaSession.playbackState=data.playing?"playing":current?"paused":"none";if(data.duration>0&&data.time<=data.duration)navigator.mediaSession.setPositionState({duration:data.duration,position:data.time,playbackRate:1})}catch{}}
}
function installMedia(){
 if(!("mediaSession" in navigator))return;
 try{navigator.mediaSession.metadata=new MediaMetadata({title:current.name+(current.ayah?" · Ayat "+current.ayah:""),artist:current.reciter,album:"Serambi · Murottal",artwork:[{src:new URL("assets/home/tilawah.webp",location.href).href,type:"image/webp"}]})}catch{}
 for(const [action,fn] of Object.entries({play:()=>audio.play().catch(fail),pause:()=>audio.pause(),previoustrack:()=>step(-1),nexttrack:()=>step(1),seekto:d=>{if(Number.isFinite(d.seekTime)&&Number.isFinite(audio.duration))audio.currentTime=Math.min(audio.duration,Math.max(0,d.seekTime))},seekbackward:d=>{audio.currentTime=Math.max(0,audio.currentTime-(d.seekOffset||10))},seekforward:d=>{if(Number.isFinite(audio.duration))audio.currentTime=Math.min(audio.duration,audio.currentTime+(d.seekOffset||10))},stop:closePlayer}))try{navigator.mediaSession.setActionHandler(action,fn)}catch{}
}
function fail(){error="Audio gagal atau belum diizinkan. Tekan putar untuk mencoba lagi.";notify()}
function play(i){if(!valid(i))return false;navToken++;current={...i};error="";audio.src=current.url;audio.loop=repeat;installMedia();notify();audio.play().catch(fail);return true}
function toggle(){if(!current)return;if(audio.paused){error="";audio.play().catch(fail)}else audio.pause();notify()}
function enqueue(i){if(!valid(i)||queue.some(x=>x.url===i.url)||queue.length>=114)return false;queue.push({...i});notify();return true}
async function step(direction,ended=false){
 if(!current)return;
 if(direction===1&&queue.length){play(queue.shift());return}
 if(ended&&!auto){notify();return}
 const n=current.surah+direction,prior=current,token=++navToken;if(n<1||n>114){notify();return}
 try{let data;try{const r=await fetch("https://equran.id/api/v2/surat/"+n,{signal:AbortSignal.timeout(10000)});if(!r.ok)throw Error();const j=await r.json();data=j.data;if(!data)throw Error()}catch{data=JSON.parse(localStorage.getItem("serambi-quran-cache-surat/"+n)||"null")}
 if(token!==navToken)return;if(Number(data?.nomor)!==n||!play({...prior,surah:n,name:data.namaLatin,ayah:0,url:data.audioFull?.[prior.qari]}))throw Error();
 }catch{if(token===navToken){error="Surah berikutnya belum tersedia.";notify()}}
}
function closePlayer(){navToken++;audio.pause();audio.removeAttribute("src");audio.load();current=null;error="";queue=[];if("mediaSession" in navigator)try{navigator.mediaSession.metadata=null}catch{};notify();if(frame)location.replace(lastRoute)}
function makeMini(){
 mini=document.createElement("aside");mini.className="murottal-mini";mini.setAttribute("aria-label","Pemutar murottal");mini.innerHTML='<div class="murottal-art" aria-hidden="true">♪</div><div class="murottal-copy"><strong></strong><small></small><progress max="100"></progress></div><button type="button" data-toggle>▶</button><button type="button" data-next aria-label="Surah berikutnya">⏭</button><button type="button" data-stop aria-label="Tutup pemutar">×</button>';mini.querySelector("[data-toggle]").onclick=toggle;mini.querySelector("[data-next]").onclick=()=>step(1);mini.querySelector("[data-stop]").onclick=closePlayer;document.body.append(mini)
}
function showFrame(url,historyMode=true){
 const u=new URL(url,location.href);if(u.origin!==location.origin||!routeNames.has(u.pathname.split("/").pop()))return;
 lastRoute=u.href;if(!frame){document.querySelectorAll("dialog[open]").forEach(d=>d.close());frame=document.createElement("iframe");frame.title="Halaman Serambi";frame.className="murottal-frame";document.body.append(frame);document.body.classList.add("murottal-shell");
 frame.addEventListener("load",()=>{try{document.title=frame.contentDocument.title||"Serambi";frame.contentWindow.dispatchEvent(new frame.contentWindow.Event("serambi-audio"));themeObserver?.disconnect();themeObserver=new MutationObserver(()=>{if(mini)mini.dataset.tone=frame.contentDocument.body.dataset.theme||"light"});themeObserver.observe(frame.contentDocument.body,{attributes:true,attributeFilter:["data-theme"]});if(mini)mini.dataset.tone=frame.contentDocument.body.dataset.theme||"light";frame.focus()}catch{}});frame.src=u.href}
 else {try{frame.contentWindow.location.replace(u.href)}catch{frame.src=u.href}}
 if(historyMode&&location.href!==u.href)history.pushState({serambiAudio:true},"",u.href);
}
window.SerambiAudio={persistent:true,snapshot,play,toggle,enqueue,remove(i){queue.splice(i,1);notify()},step,seek(f){if(Number.isFinite(audio.duration))audio.currentTime=Math.max(0,Math.min(1,f))*audio.duration},setRepeat(v){repeat=!!v;audio.loop=repeat;notify()},setAuto(v){auto=!!v;notify()},pauseForPrayer(){if(current&&!audio.paused){audio.pause();error="Dijeda untuk suara azan atau takbir.";notify()}},navigate:showFrame};
document.addEventListener("click",ev=>{if(!current||frame)return;const u=eligible(ev.target.closest?.("a[href]"),ev);if(u&&u.href!==location.href){ev.preventDefault();showFrame(u.href)}});
window.addEventListener("popstate",()=>{if(frame)showFrame(location.href,false)});
for(const event of ["play","pause","timeupdate","loadedmetadata","durationchange"])audio.addEventListener(event,notify);
audio.addEventListener("error",()=>{if(current)fail()});audio.addEventListener("ended",()=>step(1,true));
})();
