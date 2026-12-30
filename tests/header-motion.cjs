const {chromium}=require('playwright'),path=require('path'),fs=require('fs'),assert=require('node:assert/strict');
(async()=>{
const b=await chromium.launch({executablePath:process.env.CHROMIUM_PATH||'/tmp/serambi-browser/chromium',headless:true,args:['--no-sandbox','--disable-dev-shm-usage','--use-angle=swiftshader','--enable-unsafe-swiftshader','--single-process']});
let p=await b.newPage({viewport:{width:1280,height:800}}),errors=[],requests=[];
p.on('pageerror',e=>{errors.push(e.message);console.log('PAGEERROR',e.message)});
p.on('request',r=>{if(r.url().startsWith('http'))requests.push(r.url())});
await p.route('https://api.myquran.com/**',r=>r.abort());
await p.addInitScript(()=>window.SERAMBI_SEED=84125);
await p.goto('file://'+path.resolve(__dirname,'../../Serambi_Header_Test.html'));
await p.waitForFunction(()=>window.serambiHeader?.ready,{}, {timeout:90000});console.log('ready');
await p.evaluate(()=>{serambiHeader.freeze=true;document.querySelector('#quality').value='1';document.querySelector('#quality').dispatchEvent(new Event('change'));});
let result=await p.evaluate(()=>{
 let s=serambiHeader,checks=[];
 const assess=(name,fn)=>{
  fn();let start=s.debug.getActors(),bad=[],collisions=0,overlap=0,dist=Array(30).fill(0),ballStart=s.ball;
  for(let i=0;i<360;i++){let before=s.debug.getActors();s.debug.step(1,.1);let a=s.debug.getActors();for(let n of a){
   if(n.active&&!s.nav.free([n.x,n.z],n.exitIgnore||n.goal?.ignore))bad.push({i:n.i,name,goal:n.goal?.id});
   if(n.active&&before[n.i].active)dist[n.i]+=Math.hypot(n.x-before[n.i].x,n.z-before[n.i].z);
   for(let o of a){if(o.i>n.i&&o.active&&n.active&&Math.hypot(n.x-o.x,n.z-o.z)<.24)overlap++}
  }}
  let a=s.debug.getActors(),still=a.filter(n=>n.active&&n.route.length&&n.stalled>2).map(n=>n.i);
  checks.push({name,activity:s.activity,active:s.active,moving:dist.filter(x=>x>1).length,distance:Math.round(dist.reduce((a,b)=>a+b,0)),bad:bad.slice(0,4),badCount:bad.length,overlapSamples:overlap,stalled:still,retrying:a.filter(n=>n.retry).map(n=>n.i),seats:s.reservations.length,allowed:s.eatingAllowed,kicks:s.kicks,replans:s.replans||0,detours:s.detours||0});
 };
 assess("sahur",()=>s.debug.snap(0,195));
 assess("subuh",()=>s.debug.move(278));
 assess("pagi",()=>s.debug.snap(2,485));
 assess("dzuhur",()=>s.debug.move(737));
 assess("asar",()=>s.debug.move(949));
 assess("siap berbuka",()=>s.debug.move(1070));
 assess("berbuka",()=>s.debug.move(1095));
 assess("isya",()=>s.debug.move(1167));
 assess("larut",()=>s.debug.move(1380));
 assess("hari biasa",()=>s.debug.snap(3,737,"no"));
 assess("takbir",()=>s.debug.snap(6,1167,"eid"));
 assess("idulfitri pagi",()=>s.debug.snap(2,420,"eid"));
 let a=s.debug.getActors();return {checks,trees:s.treeSites.length,treeClear:s.treeSites.every(t=>s.treeClear(t.x,t.z,t.r)),women:a.filter(n=>n.woman).length,allWomenHijab:a.filter(n=>n.woman).every(n=>n.hijab),requests:0};
});console.log(JSON.stringify(result,null,2));
for(let [ph,m,name] of [[2,485,'pagi'],[4,1070,'asar'],[5,1095,'maghrib'],[6,1167,'isya']]){
 await p.evaluate(([ph,m])=>{serambiHeader.debug.snap(ph,m);serambiHeader.debug.step(38,.1);serambiHeader.debug.render()},[ph,m]);
 await p.screenshot({path:path.resolve(__dirname,'../qc/'+name+'.png'),timeout:90000});console.log('captured',name);
}
await p.setViewportSize({width:390,height:844});await p.evaluate(()=>{serambiHeader.debug.snap(2,485);serambiHeader.debug.render()});await p.screenshot({path:path.resolve(__dirname,'../qc/mobile.png'),fullPage:true,timeout:90000});console.log('captured mobile');
let ui=await p.evaluate(()=>({scrollWidth:document.documentElement.scrollWidth,width:innerWidth,body:!!document.querySelector('#body'),simulation:serambiHeader.schedule,controls:!document.querySelector('#uji').hidden,fonts:document.fonts.check('400 18px Lora'),drawCalls:serambiHeader.drawCalls,triangles:serambiHeader.triangles,renderSize:serambiHeader.renderSize}));
await p.locator('#ramadan').selectOption('no');await p.locator('[data-phase="3"]').click();let normal=await p.evaluate(()=>({ramadan:serambiHeader.ramadan,schedule:serambiHeader.schedule}));
await p.locator('#ramadan').selectOption('eid');await p.locator('[data-phase="6"]').click();let eid=await p.evaluate(()=>({eid:serambiHeader.eid,schedule:serambiHeader.schedule}));
console.log({ui,normal,eid,errors,requests});
fs.writeFileSync(path.resolve(__dirname,'../qc/motion.json'),JSON.stringify({result,ui,normal,eid,errors,requests},null,2));
await b.close();
assert.deepEqual(errors,[]);assert.equal(ui.body,false);assert.equal(ui.controls,true);assert.equal(ui.scrollWidth,ui.width);assert.equal(eid.eid,true);assert.equal(normal.ramadan,false);assert.equal(requests.length,0);assert.equal(result.treeClear,true);assert.ok(result.checks.every(c=>c.badCount===0&&c.overlapSamples===0&&c.stalled.length===0));assert.equal(result.checks.find(c=>c.name==="siap berbuka").allowed,false);assert.equal(result.checks.find(c=>c.name==="berbuka").seats,16);assert.equal(result.checks.find(c=>c.name==="isya").seats,0);
})().catch(e=>{console.error(e);process.exit(1)})
