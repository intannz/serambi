/* Navigation and theme preference shared by every Serambi page. */
(()=>{
"use strict";
const app=window.Serambi,$=id=>document.getElementById(id),body=document.body,home=body.dataset.page==="index";
const nav=$("nav"),menu=$("menu"),navMenu=$("navMenu"),toggle=$("themeToggle"),panel=$("themeMenu"),audio=$("audio");
if(!nav||!toggle||!panel)return;
const key="serambi-home-theme",soundKey="serambi-village-sound",modes={auto:"Otomatis",light:"Terang",dark:"Gelap"};
const buttons={auto:$("themeAuto"),light:$("themeLight"),dark:$("themeDark")};
const read=(k,f)=>{try{return localStorage.getItem(k)??f}catch{return f}};
const write=(k,v)=>{try{localStorage.setItem(k,v)}catch{}};
let pref=read(key,"auto");if(!Object.hasOwn(modes,pref))pref="auto";
let row=null,rowKey="",request=0;
const phaseStyles={"Dini hari":"dark","Sahur":"dark","Subuh":"light","Pagi":"light","Dzuhur":"light","Asar":"light","Ashar":"light","Maghrib":"dark","Isya":"dark","Larut malam":"dark"};
function validRow(r,date){return r?.date===date&&app.prayers.every((k,i)=>Number.isFinite(app.minutes(r[k]))&&(!i||app.minutes(r[k])>app.minutes(r[app.prayers[i-1]])))}
function automatic(){
 const phase=home?$("phase")?.textContent?.trim():null;
 if(phaseStyles[phase])return phaseStyles[phase];
 if(!app)return "light";
 const date=app.today(),city=app.city(),now=new Date(Date.now()+city.zone*3600000),m=now.getUTCHours()*60+now.getUTCMinutes(),k=city.id+"/"+date;
 let actual=rowKey===k&&validRow(row,date)?row:null;
 if(!actual){try{const cache=JSON.parse(read("serambi-prayer-"+city.id+"-"+date.slice(0,7),"[]"));actual=cache.find(r=>validRow(r,date))||null}catch{}}
 // Fallback affects visual theme only, never prayer schedules.
 return m>=(actual?app.minutes(actual.maghrib):1080)||m<(actual?app.minutes(actual.subuh):275)?"dark":"light";
}
function sync(){
 const theme=pref==="auto"?automatic():pref;
 if(body.dataset.theme!==theme)body.dataset.theme=theme;
 toggle.setAttribute("aria-label","Tema: "+modes[pref]);toggle.setAttribute("title","Tema: "+modes[pref]);
 for(const [k,b] of Object.entries(buttons))b?.setAttribute("aria-pressed",String(k===pref));
 for(const icon of toggle.querySelectorAll?.("[data-theme-icon]")||[])icon.hidden=icon.dataset.themeIcon!==({auto:"auto",light:"sun",dark:"moon"}[pref]);
 return theme;
}
function choose(value){if(!Object.hasOwn(modes,value))return;pref=value;write(key,value);sync();window.dispatchEvent(new Event("serambi-theme"));closeTheme(true)}
window.SerambiTheme={get preference(){return pref},automatic,sync,choose};
function closeTheme(focus=false){panel.hidden=true;toggle.setAttribute("aria-expanded","false");if(focus)toggle.focus?.()}
function closeMenu(){menu?.setAttribute("aria-expanded","false");navMenu?.classList.remove("open")}
toggle.onclick=()=>{const open=panel.hidden;closeMenu();panel.hidden=!open;toggle.setAttribute("aria-expanded",String(open));if(open)buttons[pref]?.focus?.()};
for(const [mode,button] of Object.entries(buttons))if(button)button.onclick=()=>choose(mode);
if(menu){menu.onclick=()=>{const open=menu.getAttribute("aria-expanded")!=="true";closeTheme();menu.setAttribute("aria-expanded",String(open));navMenu?.classList.toggle("open",open)}}
document.addEventListener("click",e=>{if(e.target&&!panel.contains?.(e.target)&&!toggle.contains?.(e.target))closeTheme()});
document.addEventListener("keydown",e=>{if(e.key==="Escape"){const wasOpen=!panel.hidden;closeTheme(wasOpen);closeMenu()}});
async function fetchPhase(){
 if(home||!app?.schedule)return;
 const date=app.today(),cityId=app.city().id,k=cityId+"/"+date;
 if(rowKey===k)return;rowKey=k;row=null;const id=++request;
 try{const result=await app.schedule(date.slice(0,7));if(id===request&&app.city().id===cityId&&app.today()===date){row=result.rows.find(r=>validRow(r,date))||null;sync()}}catch{}
}
function updateScroll(){if(!home)nav.classList.toggle("scrolled",body.classList?.contains?.("legacy-feature")||window.scrollY>20)}
if(!home){window.addEventListener("scroll",updateScroll,{passive:true});updateScroll();window.addEventListener("pageshow",e=>{if(e.persisted)location.reload()})}
window.addEventListener("storage",e=>{if(e.key===key){pref=read(key,"auto");if(!Object.hasOwn(modes,pref))pref="auto";sync();window.dispatchEvent(new Event("serambi-theme"))}});
window.addEventListener("serambi-city",()=>{rowKey="";fetchPhase();sync()});
if(home&&$("phase")&&typeof MutationObserver!=="undefined")new MutationObserver(sync).observe($("phase"),{childList:true,characterData:true,subtree:true});
sync();fetchPhase();setInterval(()=>{sync();fetchPhase()},15000);
// Only the village plays sound; other pages can set the village preference.
if(audio){
 const original=home?audio.onclick:null;
 const renderAudio=on=>{audio.setAttribute("aria-pressed",String(on));audio.setAttribute("aria-label",on?"Matikan suara kampung":"Nyalakan suara kampung");if($("waves"))$("waves").style.display=on?"":"none";if($("mute"))$("mute").style.display=on?"none":""};
 let enabled=read(soundKey,"false")==="true";
 if(original&&enabled&&audio.getAttribute("aria-pressed")!=="true")original.call(audio);
 else if(!original)renderAudio(enabled);
 audio.onclick=()=>{if(original){original.call(audio);enabled=audio.getAttribute("aria-pressed")==="true"}else{enabled=!enabled;renderAudio(enabled)}write(soundKey,String(enabled))};
}
})();
