/* Homepage-specific presentation and the existing v2 local backup format.
   The shared navigation controller owns the theme preference. */
(() => {
  "use strict";
  const root=document.querySelector("#body.editorial-home"), app=window.Serambi;
  if(!root || !app)return;
  const $=id=>document.getElementById(id);
  // Preserve the approved village-to-body palette; shared navbar owns the preference.
  const phaseStyles={
    "Dini hari":["dark","#202838","#30294a"],"Sahur":["dark","#20283c","#3c3159"],
    "Subuh":["light","#363847","#edc1be"],"Pagi":["light","#37464a","#d8e7d8"],
    "Dzuhur":["light","#354445","#f6e1ae"],"Asar":["light","#494049","#f6bc90"],
    "Maghrib":["dark","#382b41","#a64d59"],"Isya":["dark","#252a42","#514578"],
    "Larut malam":["dark","#1d2538","#363a66"]
  };
  const phase=$("phase");
  function syncTheme(){
    const current=phase?.textContent.trim();
    const [auto,seam,haze]=phaseStyles[current]||phaseStyles["Pagi"];
    const preference=window.SerambiTheme?.preference||"auto";
    const theme=preference==="auto"?auto:preference;
    if(root.dataset.theme!==theme)root.dataset.theme=theme;
    // Share only the presentation palette; never modify the village renderer or its time.
    if(document.body.dataset.homeTone!==theme)document.body.dataset.homeTone=theme;
    const lighting=current==="Pagi"||current==="Dzuhur"?"bright":"dim";
    if(document.body.dataset.homeLighting!==lighting)document.body.dataset.homeLighting=lighting;
    if(document.body.style.getPropertyValue("--serambi-phase-seam")!==seam)document.body.style.setProperty("--serambi-phase-seam",seam);
    if(root.style.getPropertyValue("--bridge")!==seam)root.style.setProperty("--bridge",seam);
    if(root.style.getPropertyValue("--phase-haze")!==haze)root.style.setProperty("--phase-haze",haze);
  }
  window.addEventListener("serambi-theme",syncTheme);
  if(phase)new MutationObserver(syncTheme).observe(phase,{childList:true,characterData:true,subtree:true});
  syncTheme();
  function refresh(){
    const today=app.today(),state=app.state,day=state.days[today];
    const countdown=app.ramadan(today);
    $("countdownNumber").textContent=countdown.index<0 ? String(-countdown.index) : countdown.active ? String(countdown.index+1) : "";
    $("countdownNumber").hidden=!(countdown.index<0||countdown.active);
    $("countdownCaption").textContent=countdown.index<0?"hari menuju Ramadan":countdown.active?"hari Ramadan":"Ramadan telah berlalu";
    $("countdownVisual").hidden=false;
    $("calendarSummary").dataset.enhanced="true";
    const date=$("homeDate");
    date.dateTime=today;
    date.textContent=new Intl.DateTimeFormat("id-ID",{weekday:"long",day:"numeric",month:"long",year:"numeric",timeZone:"UTC"}).format(new Date(today+"T00:00:00Z"));
    $("homeJuz").textContent=state.juz.length+" dari 30 juz";
    $("homeJuzBar").value=state.juz.length;
    $("homeDzikir").textContent=state.dzDaily?.[today] ? state.dzDaily[today].toLocaleString("id-ID")+" hitungan hari ini" : "Hitung dan baca dzikir.";
    $("homeJournal").textContent=day?.journal.trim()?"Catatan hari ini tersimpan.":"Belum ada catatan hari ini.";
  }
  refresh();window.addEventListener("pageshow",event=>{if(event.persisted)location.reload();else refresh();});window.addEventListener("serambi-city",refresh);
  let day=app.today();setInterval(()=>{if(day!==app.today()){day=app.today();refresh();}},15000);
  // Offline homepage also opens in the existing real-time mode. Keep dev mode opt-in.
  if(location.protocol==="file:" && new URLSearchParams(location.search).get("dev")!=="1"){
    $("realtime")?.click();if($("uji"))$("uji").hidden=true;
  }
  const status=$("homeDataStatus");
  $("homeExport").onclick=()=>{
    try{
      const blob=new Blob([JSON.stringify({app:"serambi",version:2,data:app.state},null,2)],{type:"application/json"});
      const url=URL.createObjectURL(blob),a=document.createElement("a");
      a.href=url;a.download="serambi-backup-"+app.today()+".json";a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);
      status.textContent="File cadangan disiapkan. Simpan di tempat yang aman.";
    }catch{status.textContent="Cadangan gagal dibuat. Coba lagi.";}
  };
  $("homeImport").onclick=()=>$("homeRestoreFile").click();
  $("homeRestoreFile").onchange=async event=>{
    const file=event.target.files[0];
    if(!file)return;
    try{
      if(file.size>5000000)throw Error("size");
      const json=JSON.parse(await file.text());
      if(json.app!=="serambi"||![1,2].includes(json.version))throw Error("format");
      const restored=app.normalize(json.data,json.version===2);
      if(!confirm("Ganti catatan di browser ini dengan data cadangan? Unduh cadangan saat ini terlebih dahulu jika perlu.")){status.textContent="Pemulihan dibatalkan.";return;}
      try{localStorage.setItem("serambi-v2",JSON.stringify(restored));}
      catch{status.textContent="Browser tidak dapat menyimpan data. Data lama tidak diubah.";return;}
      location.reload();
    }catch{status.textContent="File cadangan tidak valid atau terlalu besar.";}
    finally{event.target.value="";}
  };
})();
