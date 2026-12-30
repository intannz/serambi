/* Node VM tests using a minimal DOM and mock network/media; not a browser test. */
const assert=require("node:assert/strict"),vm=require("node:vm"),fs=require("node:fs"),path=require("node:path");
const root=path.resolve(__dirname,".."),read=f=>fs.readFileSync(path.join(root,f),"utf8");
const storage=new Map(),raf=[],tracks=[];
class El {
 constructor(tag="div"){this.tagName=tag;this.children=[];this.style={};this.value="";this.textContent="";this.attrs={};this.hidden=false;this.classList={toggle(){},remove(){}}}
 setAttribute(k,v){this.attrs[k]=String(v)}getAttribute(k){return this.attrs[k]??null}replaceChildren(...x){this.children=x}append(...x){this.children.push(...x)}addEventListener(){}click(){this.onclick?.()}getContext(){return {imageSmoothingEnabled:false}}
}
function mock(page,extra={}){
 const html=read(page+".html"),ids=Object.fromEntries([...html.matchAll(/id="([^"]+)"/g)].map(m=>[m[1],new El()]));
 if(ids.scene){ids.scene.clientWidth=1440;ids.scene.clientHeight=800;const {createCanvas}=require("@napi-rs/canvas");ids.scene=createCanvas(640,360);ids.scene.clientWidth=1440;ids.scene.clientHeight=800;}
 const doc={body:new El(),getElementById:id=>ids[id]||null,createElement:t=>t==="canvas"?require("@napi-rs/canvas").createCanvas(1,1):new El(t),addEventListener(){},querySelectorAll:q=>q==="#phases button"?ids.phases?.children||[]:[],hidden:false};
 doc.body.dataset={page};let apiCalls=0;
 const ctx={document:doc,console,localStorage:{getItem:k=>storage.get(k)??null,setItem:(k,v)=>storage.set(k,String(v))},setInterval(){},setTimeout(){},requestAnimationFrame:cb=>raf.push(cb),URLSearchParams,location:{protocol:"http:",search:extra.dev?"?dev=1":""},AbortSignal,fetch:async u=>{apiCalls++;if(extra.offline)throw Error("offline");const t=u.match(/(\d{4})\/(\d{2})$/);return {ok:true,json:async()=>({status:true,data:{jadwal:[{date:t[1]+"-"+t[2]+"-01",imsak:"04:30",subuh:"04:40",dzuhur:"12:00",ashar:"15:20",maghrib:"18:00",isya:"19:10"},{date:t[1]+"-"+t[2]+"-02",imsak:"04:30",subuh:"25:40",dzuhur:"12:00",ashar:"15:20",maghrib:"18:00",isya:"19:10"}]}})}},Option:class extends El{constructor(text,value){super("option");this.value=value;this.textContent=text}},Audio:class{constructor(src){this.src=src;tracks.push(this)}play(){return Promise.resolve()}pause(){}},addEventListener(){},dispatchEvent(){},Event,confirm:()=>true,alert(){},Date,URL,Blob};
 ctx.window=ctx;vm.createContext(ctx);vm.runInContext(read("js/app.js"),ctx);return {ctx,ids,get calls(){return apiCalls}}
}
(async()=>{
 const {ctx,ids}=mock("ibadah");const S=ctx.Serambi;let d=S.today();
 ids.prayerTasks.children[0].children[0].checked=true;ids.prayerTasks.children[0].children[0].onchange();ids.qDone.onclick();assert.equal(ids.dailyProgress.textContent,"30%");
 const q=mock("quran");assert.equal(q.ids.qRead.value,20);q.ids.juzGrid.children[0].onclick();assert.match(q.ids.qtext.textContent,/1 dari 30/);
 const v=S.normalize({days:{[d]:{tasks:{Puasa:true},journal:"uji"}},juz:5,dz:2});assert.equal(v.juz.length,5);assert.throws(()=>S.normalize({days:{bad:{}},juz:0,dz:0}));assert.throws(()=>S.normalize({days:{},juz:[31],dz:0},true));
 const r=await S.schedule("2027-02");assert.equal(r.rows.length,1);const offline=mock("tentang",{offline:true});assert.equal((await offline.ctx.Serambi.schedule("2027-02")).rows.length,1);assert.equal((await offline.ctx.Serambi.schedule("2027-03")).rows.length,0);
 const zak=mock("zakat");zak.ids.goldPrice.value=1000000;zak.ids.income.value=10000000;zak.ids.otherIncome.value=0;zak.ids.zakatType.value="income";zak.ids.zakatForm.onsubmit({preventDefault(){}});assert.match(zak.ids.zakatAmount.textContent,/250.000/);
 zak.ids.zakatType.value="gold";zak.ids.goldGrams.value=100;zak.ids.haul.checked=true;zak.ids.zakatForm.onsubmit({preventDefault(){}});assert.match(zak.ids.zakatAmount.textContent,/2.500.000/);
 const home=mock("index",{dev:true});vm.runInContext(read("js/village.js"),home.ctx);await Promise.resolve();await Promise.resolve();
 home.ids.phases.children[5].onclick();assert.equal(home.ids.phaseName.textContent,"Maghrib");
 home.ids.testAdhan.onclick();home.ids.testAdhan.onclick();assert.equal(tracks.filter(a=>a.src.endsWith("/azan.mp3")).length,2);
 home.ids.eid.onclick();assert.match(home.ids.phaseName.textContent,/Idulfitri/);assert.equal(tracks.filter(a=>a.src.endsWith("/takbir.mp3")).length,1);
 // Render one actual canvas frame using native Canvas implementation.
 home.ids.eid.onclick();home.ids.phases.children[5].onclick();raf.shift()(1000);const img=home.ids.scene.toBuffer("image/png");assert.ok(img.length>10000);
 if(process.env.SERAMBI_RENDER)fs.writeFileSync(process.env.SERAMBI_RENDER,img);
 console.log("PASS: progress, persistence, Quran, backup normalization, mock API validation/cache, zakat, village phase/audio trigger mocks, actual Canvas frame");
})().catch(e=>{console.error(e);process.exitCode=1});
