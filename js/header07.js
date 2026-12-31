"use strict";
(()=>{
const DEV=window.SERAMBI_TEST===true||location.protocol==="file:"||new URLSearchParams(location.search).get("dev")==="1";
const T=window.THREE,$=id=>document.getElementById(id),root=$("render"),clamp=(x,a,b)=>Math.max(a,Math.min(b,x)),lerp=(a,b,t)=>a+(b-a)*t;
let seed=73;const sessionSeed=(window.SERAMBI_SEED??Math.floor(Math.random()*1000000))||1;let routineSeed=sessionSeed;const rnd=()=>{seed=seed*16807%2147483647;return seed/2147483647}, pick=a=>a[Math.floor(rnd()*a.length)],range=(a,b)=>lerp(a,b,rnd()),lin=c=>new T.Color(c).convertSRGBToLinear();
const PH=[
 {name:"Sahur",time:195,title:"Sebelum<br>fajar.",desc:"Di balik jendela yang hangat, kampung memulai hari dengan sahur.",normal:"Cahaya rumah menemani malam yang tenang.",activity:"Keluarga makan sahur di rumah.",sky:"#101a3b",horizon:"#555479",light:"#bac7ff",ambient:"#8799d5",sun:.29,hemi:.31,lit:1,angle:[-10,8,9],exp:1.08},
 {name:"Subuh",time:278,title:"Fajar yang<br>mendekat.",desc:"Langkah-langkah menuju masjid menyambut hari yang baru.",activity:"Sebagian warga berjalan ke masjid, mengaji dan berdzikir.",sky:"#4c658f",horizon:"#e6a8af",light:"#ffd2ca",ambient:"#9bafe5",sun:.72,hemi:.53,lit:.78,angle:[-17,5,8],exp:1.02},
 {name:"Pagi",time:485,title:"Hari mulai<br>bercerita.",desc:"Pintu-pintu terbuka, halaman disapu, dan kampung perlahan hidup.",activity:"Warga memulai kegiatan sehari-hari.",sky:"#73c5ec",horizon:"#f5e9b8",light:"#fff0d1",ambient:"#c2dfff",sun:1.25,hemi:.68,lit:0,angle:[-14,17,12],exp:.94},
 {name:"Dzuhur",time:737,title:"Di sela<br>kesibukan.",desc:"Anak-anak memenuhi halaman bermain; yang lain berhenti sejenak untuk beribadah.",activity:"Anak-anak bermain, warga beristirahat dan salat.",sky:"#258bc9",horizon:"#9ecfdf",light:"#fff4ce",ambient:"#c2dcff",sun:1.35,hemi:.69,lit:0,angle:[-1,25,8],exp:.90},
 {name:"Ashar",time:949,title:"Menjelang<br>petang.",desc:"Kios takjil mulai ramai. Warga berjalan pulang dengan makanan untuk berbuka.",normal:"Warung kembali ramai. Warga berjalan pulang menjelang petang.",activity:"Warga membeli takjil dan pedagang menyiapkan hidangan.",sky:"#87a4ca",horizon:"#f3b26e",light:"#ffcb8a",ambient:"#c1b6e2",sun:1.55,hemi:.68,lit:.15,angle:[-16,11,5],exp:.98},
 {name:"Maghrib",time:1095,title:"Senja yang<br>dinanti.",desc:"Di antara waktu dan doa, kampung menyambut waktu berbuka bersama.",normal:"Lentera menyala, warga kembali ke rumah untuk makan malam.",activity:"Warga berbuka, lampu rumah dan masjid menyala.",sky:"#49336f",horizon:"#f48b72",light:"#ff985b",ambient:"#ada7ec",sun:1.08,hemi:.55,lit:1,angle:[-19,5,8],exp:1.03},
 {name:"Isya",time:1167,title:"Malam penuh<br>kehangatan.",desc:"Dari rumah-rumah, warga berjalan bersama menuju masjid untuk Isya dan Tarawih.",normal:"Warga berjalan bersama menuju masjid untuk salat Isya.",activity:"Rombongan warga menuju masjid.",sky:"#14284d",horizon:"#5d6092",light:"#a9c8ff",ambient:"#97a9e7",sun:.32,hemi:.41,lit:1,angle:[-13,14,9],exp:1.13},
 {name:"Larut malam",time:1380,title:"Kampung<br>beristirahat.",desc:"Satu per satu pintu ditutup. Malam kembali tenang di bawah cahaya bulan.",activity:"Warga pulang dan lampu perlahan padam.",sky:"#10162e",horizon:"#3e4166",light:"#9daedf",ambient:"#7285c4",sun:.22,hemi:.29,lit:.23,angle:[-9,16,5],exp:1.04}
];
const W=window.SerambiWorld, obstacles=[], seats=[], tables=[], anchors=[], reservations=new Map();let navWorld;
function obstacle(id,x,z,w,d,yaw=0){obstacles.push({id,x,z,w,d,yaw});return id}
function circleObstacle(id,x,z,r){obstacles.push({id,x,z,r})}
const scene=new T.Scene(),staticRoot=new T.Group(),geo={},materials={},emissive=[],stars=[],clouds=[],sway=[],lodges=[],stalls=[],people=[],points=[],routeNodes={};
let simFestival=false,simFestivalNight=false;
let renderer,cam,RT,glowRT,blurRT,postScene,postCam,quad,brightMat,blurMat,postMat,sun,hemi,skyMat,solar,lunar,ball,ballShadow,instNPC={},bodyMesh=[],shadowEnabled=true,bloomEnabled=true,paused=false,visible=true,ready=false,elapsed=0,frame=0,currentPhase=5,previousPhase=5,simTime=PH[5].time,realMode=false,simRamadan=true,rate=0,eid=false,quality=1,adaptive=true,source="Simulasi Ramadan",verified=false,prayerRow=null,fetchToken=0,lastClock=0,phaseAge=0,lastMs=0,lastFPS=0,fpsCount=0,fpsAt=0,shadowDirty=true,ambientName="",audioOn=false;
const state=window.serambiHeader={ready:false,glb:false,phase:"Maghrib",active:0,activity:{},fps:0,frames:0,drawCalls:0,triangles:0,renderSize:[],msaa:0,schedule:"simulation",error:"",sound:false,azanCount:0};
function setError(s){$("error").textContent=s;state.error=s}
const get=(key,def=null)=>{try{return JSON.parse(localStorage.getItem(key))??def}catch{return def}},put=(key,v)=>{try{localStorage.setItem(key,JSON.stringify(v))}catch{}};
const settings=window.Serambi.state.settings,dateNow=()=>new Date(Date.now()+7*3600000),dateKey=()=>dateNow().toISOString().slice(0,10),fmt=m=>String(Math.floor(m/60)%24).padStart(2,"0")+":"+String(Math.floor(m)%60).padStart(2,"0"),mins=s=>/^([01]\d|2[0-3]):[0-5]\d$/.test(s||"")?Number(s.slice(0,2))*60+Number(s.slice(3)):NaN;
if(Array.from($("headerCity").options).some(x=>x.value===settings.city))$("headerCity").value=settings.city;
function inRamadan(){if(!realMode)return simRamadan&&!simFestival;const start=settings.ramadanStart||"2027-02-08",d=(Date.parse(dateKey())-Date.parse(start))/86400000;return d>=0&&d<(settings.ramadanDays===29?29:30)}
function isEid(){return !realMode?simFestival&&(simFestivalNight||simTime>=phaseBounds()[5]||simTime<phaseBounds()[1]):verified&&SerambiCalendar.isTakbir(settings,dateKey(),simTime,prayerRow)}
function M(name,col,rough=.85,extra={}){if(!materials[name])materials[name]=new T.MeshStandardMaterial({color:lin(col),roughness:rough,...extra});return materials[name]}
function E(name,col,em="#ffc267"){if(!materials[name]){materials[name]=new T.MeshStandardMaterial({color:lin(col),emissive:lin(em),emissiveIntensity:0,roughness:.6});emissive.push(materials[name])}return materials[name]}
function G(name,fn){return geo[name]||(geo[name]=fn())}
const cube=()=>G("box",()=>new T.BoxGeometry(1,1,1)),sphere=()=>G("sphere",()=>new T.SphereGeometry(1,12,9)),cyl=()=>G("cyl",()=>new T.CylinderGeometry(1,1,1,12)),cone=()=>G("cone",()=>new T.ConeGeometry(1,1,9));
function group(parent,x=0,y=0,z=0){let g=new T.Group();g.position.set(x,y,z);parent.add(g);return g}
function mesh(p,g,m,x=0,y=0,z=0,sx=1,sy=1,sz=1,cast=true,receive=true){let o=new T.Mesh(g,m);o.position.set(x,y,z);o.scale.set(sx,sy,sz);o.castShadow=cast;o.receiveShadow=receive;p.add(o);return o}
const box=(p,w,h,d,m,x=0,y=0,z=0,cast=true)=>mesh(p,cube(),m,x,y,z,w,h,d,cast,true);
const sph=(p,x,y,z,sx,sy,sz,m,cast=true)=>mesh(p,sphere(),m,x,y,z,sx,sy,sz,cast,true);
const cylinder=(p,x,y,z,r,h,m,cast=true)=>mesh(p,cyl(),m,x,y,z,r,h,r,cast,true);
function beam(p,a,b,width,m){let A=new T.Vector3(...a),B=new T.Vector3(...b),d=B.clone().sub(A),c=mesh(p,cyl(),m,...A.clone().add(B).multiplyScalar(.5).toArray(),width,d.length(),width);c.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),d.normalize());return c}
function tex(kind){const c=document.createElement("canvas");c.width=c.height=128;let ctx=c.getContext("2d"),im=ctx.createImageData(128,128);for(let i=0;i<16384;i++){let v=(kind==="wood"?195+Math.sin(i%128*.23+Math.sin(i/128*.04)*.8)*14:kind==="ground"?180:206)+rnd()*38;let j=i*4;im.data[j]=v;im.data[j+1]=v;im.data[j+2]=v;im.data[j+3]=255}ctx.putImageData(im,0,0);let tx=new T.CanvasTexture(c);tx.wrapS=tx.wrapT=T.RepeatWrapping;tx.repeat.set(kind==="ground"?22:2,kind==="ground"?22:2);tx.anisotropy=Math.min(renderer.capabilities.getMaxAnisotropy(),8);tx.minFilter=T.LinearMipmapLinearFilter;tx.magFilter=T.LinearFilter;return tx}
let wood,wood2,stone,plaster,teal,terra,metal,leaf,leaf2,cloth,windowMat,pathMat,groundMat;
function initMaterials(){wood=M("teak","#745039",.86,{map:tex("wood")});wood2=M("honey","#b6804c",.85,{map:tex("wood")});stone=M("andesite","#807c7a",.95);plaster=M("lime","#e9d2ab",.92);terra=M("tile","#b64c35");teal=M("teal","#39777e");metal=M("iron","#383d4e",.52);leaf=M("leaf","#608848");leaf2=M("leaf2","#a0ac4d");cloth=M("cloth","#e7c16e");windowMat=E("window","#c38b45");pathMat=M("path","#b29b80",1,{map:tex("stone")});groundMat=M("ground","#84955e",1,{map:tex("ground")});}
function batch(rootObj){rootObj.updateMatrixWorld(true);let map=new Map();rootObj.traverse(o=>{if(!o.isMesh)return;let key=o.geometry.uuid+"/"+o.material.uuid+"/"+o.castShadow+"/"+o.receiveShadow;if(!map.has(key))map.set(key,[]);map.get(key).push(o)});for(let objs of map.values()){let first=objs[0];if(objs.length===1){first.matrixAutoUpdate=false;first.matrix.copy(first.matrixWorld);if(first.parent)first.parent.remove(first);scene.add(first);continue}let inst=new T.InstancedMesh(first.geometry,first.material,objs.length);inst.castShadow=first.castShadow;inst.receiveShadow=first.receiveShadow;objs.forEach((o,i)=>{inst.setMatrixAt(i,o.matrixWorld);inst.setColorAt(i,o.userData.tint||new T.Color(0xffffff))});inst.instanceMatrix.needsUpdate=true;inst.frustumCulled=false;scene.add(inst)}}
function roadX(z){return .2+Math.sin(z*.105)*1.6}
function road(){let pts=[],idx=[],uv=[];for(let i=0;i<=70;i++){let z=-24+i*.7,x=roadX(z),w=2.1;pts.push(x-w,.021,z,x+w,.021,z);uv.push(0,i*.18,1,i*.18);if(i<70){let j=i*2;idx.push(j,j+2,j+1,j+1,j+2,j+3)}}let g=new T.BufferGeometry();g.setAttribute("position",new T.Float32BufferAttribute(pts,3));g.setAttribute("uv",new T.Float32BufferAttribute(uv,2));g.setIndex(idx);g.computeVertexNormals();mesh(staticRoot,g,pathMat,0,0,0,1,1,1,false,true);
const paving=["#cbba9c","#b7a388","#c8bbad","#a89884"].map((c,i)=>M("paving"+i,c));for(let j=0;j<64;j++)for(let k=0;k<6;k++){let z=-22+j*.70,x=roadX(z)-1.75+k*.69+((j%2)*.07);let o=box(staticRoot,.66,.045,.65,pick(paving),x,.035,z,false);o.rotation.y=range(-.045,.045)}for(let j=0;j<45;j++){let z=-23+j*1;for(let side of [-1,1])box(staticRoot,.23,.11,.93,stone,roadX(z)+side*2.2,.065,z,false)}
}
function patch(x,z,w,d,m){return box(staticRoot,w,.025,d,m,x,.012,z,false)}
// Broadleaf canopy: actual irregular branches and individual curved leaf surfaces.
function gardenTree(x,z,s=1){let g=group(staticRoot,x,0,z);g.scale.setScalar(s);
 const bark=M("bark","#79523c",.97,{map:tex("wood")}),barkLight=M("bark-ridge","#98714e",.95),leafMat=M("broadleaf","#ffffff",.88,{vertexColors:true,side:T.DoubleSide});
 let trunk=[[0,0,0],[.05,1.15,.04],[.16,2.1,-.03],[.11,2.9,.04],[.24,3.35,.12]];
 for(let i=1;i<trunk.length;i++)beam(g,trunk[i-1],trunk[i],.21-i*.032,bark);
 for(let i=0;i<6;i++){let a=i*Math.PI/3;beam(g,[Math.cos(a)*.39,.03,Math.sin(a)*.39],[.06+Math.cos(a)*.13,.48,Math.sin(a)*.13],.075,bark)}
 for(let i=0;i<10;i++){let a=i*.628;beam(g,[Math.cos(a)*.17,.18,Math.sin(a)*.17],[.10+Math.cos(a)*.12,1.6,Math.sin(a)*.12],.014,barkLight)}
 let positions=[],colors=[];let palette=["#456b38","#598446","#72984d","#8fa853","#b1b66a"].map(lin);
 function leafAt(cx,cy,cz,length,width){
  let yaw=range(0,Math.PI*2),pitch=range(-.85,.85),az=range(-.6,.6),q=new T.Quaternion().setFromEuler(new T.Euler(pitch,yaw,az));
  let a=[[-length*.5,0,0],[-length*.1,.025,-width*.5],[length*.25,.035,-width*.29],[length*.5,0,0],[length*.24,.035,width*.30],[-length*.10,.025,width*.5],[0,.065,0]].map(v=>new T.Vector3(...v).applyQuaternion(q).add(new T.Vector3(cx,cy,cz)));
  let c=pick(palette);for(let j=0;j<6;j++)for(let v of [a[6],a[j],a[(j+1)%6]]){positions.push(v.x,v.y,v.z);colors.push(c.r,c.g,c.b)}
 }
 for(let k=0;k<10;k++){let a=k*2.399+range(-.2,.2),y=2.07+range(.1,.65),r=range(.63,1.17),tip=[Math.cos(a)*r,range(2.85,3.66),Math.sin(a)*r],mid=[tip[0]*.52,y+.34,tip[2]*.52];beam(g,[.12,y,0],mid,.073,bark);beam(g,mid,tip,.043,bark);
  for(let j=0;j<3;j++){let a2=a+(j-1)*.8,center=[tip[0]+Math.cos(a2)*range(.10,.28),tip[1]+range(-.10,.35),tip[2]+Math.sin(a2)*range(.10,.28)];beam(g,mid,center,.018,bark);for(let k=0;k<22;k++){let theta=range(0,Math.PI*2),rad=Math.sqrt(rnd())*.48,yy=range(-.32,.32);leafAt(center[0]+Math.cos(theta)*rad,center[1]+yy,center[2]+Math.sin(theta)*rad,range(.27,.47),range(.15,.25))}}
 }
 let crown=new T.BufferGeometry();crown.setAttribute("position",new T.Float32BufferAttribute(positions,3));crown.setAttribute("color",new T.Float32BufferAttribute(colors,3));crown.computeVertexNormals();mesh(g,crown,leafMat);
 for(let j=0;j<4;j++)sph(g,range(-.5,.5),range(.07,.15),range(-.5,.5),.3,.12,.23,stone,false);
}
function palm(x,z,s=1){let g=group(staticRoot,x,0,z);g.scale.setScalar(s);let bark=M("palm-bark","#a78253"),dark=M("palm-ring","#80613f");let y=0;for(let i=0;i<9;i++){let next=(i+1)*.44;beam(g,[i*.055,y,0],[(i+1)*.055,next,0],.17-i*.008,bark);cylinder(g,(i+.5)*.055,next-.03,0,.19-i*.008,.055,dark);y=next}let pg=G("palm-leaf",()=>{let vs=[],inds=[],uv=[];for(let i=0;i<=14;i++){let q=i/14;for(let j=0;j<=4;j++){let v=j/2-1;vs.push(q*2.45,Math.sin(q*2.8)*.72-q*q*.92-Math.abs(v)*.14,Math.sin(Math.PI*q)*v*.4);uv.push(q,j/4)}if(i<14)for(let j=0;j<4;j++){let k=i*5+j;inds.push(k,k+5,k+1,k+1,k+5,k+6)}}let a=new T.BufferGeometry();a.setAttribute("position",new T.Float32BufferAttribute(vs,3));a.setAttribute("uv",new T.Float32BufferAttribute(uv,2));a.setIndex(inds);a.computeVertexNormals();return a});let pgm=M("palm-leaf","#598d49",.85,{side:T.DoubleSide});for(let i=0;i<9;i++){let p=mesh(g,pg,pgm,.5,4,0);p.rotation.y=i*2.4;p.rotation.x=range(-.2,.2);p.scale.setScalar(range(.85,1.12))} }
function bushes(x,z,s=1){if(Math.abs(x-10.7)<1.85+.7*s&&Math.abs(z-11.6)<1.65+.7*s)return;if(!W.free(x,z,obstacles,.65*s)||!treeClear(x,z,.7*s))return;circleObstacle("bush"+obstacles.length,x,z,.54*s);for(let i=0;i<5;i++)sph(staticRoot,x+range(-.5,.5)*s,.22*s,z+range(-.4,.4)*s,range(.23,.5)*s,range(.26,.45)*s,.35*s,i%2?leaf:leaf2,false);let flowers=[M("flower-red","#e9674e"),M("flower-violet","#986bb6"),M("flower-gold","#f0bb4d")];for(let i=0;i<6;i++){let xx=x+range(-.5,.5)*s,zz=z+range(-.5,.5)*s;beam(staticRoot,[xx,.02,zz],[xx,.32*s,zz],.018,leaf);sph(staticRoot,xx,.34*s,zz,.072*s,.055*s,.072*s,pick(flowers),false)}}
function lamp(x,z,h=2.4){circleObstacle("lamp"+points.length,x,z,.16);let g=group(staticRoot,x,0,z);cylinder(g,0,.08,0,.16,.16,metal);cylinder(g,0,(h-.5)/2,0,.07,h-.5,metal);box(g,.46,.09,.46,metal,0,h-.52,0);box(g,.34,.43,.34,windowMat,0,h-.29,0);for(let a of [-.21,.21])for(let b of [-.21,.21])box(g,.035,.48,.035,metal,a,h-.29,b);mesh(g,cone(),metal,0,h+.02,0,.38,.32,.38);sph(g,0,h+.18,0,.075,.075,.075,wood2);points.push([x,h-.25,z]);}
function table(x,z,mat=wood2,p=staticRoot,withSeats=true){
 const id="table"+tables.length;tables.push({id,x,z});obstacle(id,x,z,1.85,.82);box(p,1.8,.10,.8,mat,x,.70,z);for(let a of [-.74,.74])for(let b of [-.29,.29])box(p,.10,.65,.10,wood,x+a,.325,z+b);
 for(let side of [-1,1]){let zz=z+side*.94,bid=id+"bench"+side;obstacle(bid,x,zz,1.8,.34);box(p,1.7,.10,.34,wood2,x,.39,zz);for(let a of [-.65,.65])box(p,.1,.34,.1,wood,x+a,.17,zz);
 for(let i=0;i<2;i++){let xx=x+(i-.5)*.88;seats.push({id:id+":"+side+":"+i,x:xx,z:zz,yaw:side<0?0:Math.PI,approach:[xx,zz+side*.48],ignore:bid,seat:true});let foodz=z+side*.19;cylinder(p,xx,.77,foodz,.15,.025,M("plate","#f7dfb4"),false);sph(p,xx,.80,foodz,.08,.035,.07,pick([M("food","#bb6337"),M("cake","#9f593f"),M("fruit","#de962f")]),false);cylinder(p,xx+.20,.82,foodz,.048,.13,M("drink","#eac473"),false)}}
 // woven runner and individual place settings
 box(p,.45,.012,.78,M("woven-runner","#a14e43",.97,{map:tex("wood")}),x,.757,z,false);
}
function kiosk(x,z,rot,i){const id="kiosk"+stalls.length;obstacle(id,x,z,2.58,1.75,rot);let g=group(staticRoot,x,0,z);g.rotation.y=rot;let panels=[M("stall-coral","#b6443b"),M("stall-cyan","#367b92"),M("stall-purple","#77589c"),M("stall-gold","#d99d36")],col=panels[i%4];box(g,2.5,.18,1.65,stone,0,.09,0);box(g,2.35,.85,.52,col,0,.6,.42);box(g,2.45,.12,.7,wood2,0,1.07,.43);box(g,2.38,1.8,.12,wood,0,1.05,-.78);for(let a of [-1.12,1.12])for(let b of [-.73,.73])box(g,.12,2.22,.12,wood,a,1.18,b);let awning=M("awning-cream","#f5d9a0");for(let j=0;j<8;j++){let o=box(g,.31,.09,2.05,j%2?awning:col,-1.08+j*.31,2.33,.02);o.rotation.x=.12;box(g,.31,.19,.07,j%2?awning:col,-1.08+j*.31,2.12,1.03)}box(g,1.78,.26,.085,col,0,2.56,.6);for(let j=0;j<6;j++){let xx=-.94+j*.37;cylinder(g,xx,1.18,.35,.12,.065,M("plate","#f7dfb4"),false);for(let k=0;k<3;k++)sph(g,xx+range(-.09,.09),1.24,.35+range(-.08,.08),.065,.035,.06,pick([M("food","#bb6337"),M("fruit","#de962f"),M("cake","#7c503a")]),false);cylinder(g,xx,1.25,-.25,.08,.26,j%2?M("drink","#eac473"):teal,false)}stalls.push({id,x,z,rot,front:[x+Math.sin(rot)*1.62,z+Math.cos(rot)*1.62],vendor:[x-Math.cos(rot)*1.79+Math.sin(rot)*.45,z+Math.sin(rot)*1.79+Math.cos(rot)*.45],entry:[x-Math.cos(rot)*1.65-Math.sin(rot)*.32,z+Math.sin(rot)*1.65-Math.cos(rot)*.32]})}
function fence(x,z,w){obstacle("fence"+x+":"+z,x,z,w,.16);for(let i=0;i<=Math.floor(w/.85);i++){let a=x-w/2+i*.85;box(staticRoot,.1,.8,.1,wood,a,.4,z);mesh(staticRoot,cone(),wood2,a,.86,z,.11,.16,.11)}for(let h of [.2,.6])box(staticRoot,w,.08,.08,wood2,x,h,z)}
function mosque(x,z){let g=group(staticRoot,x,0,z);let wall=M("mosque-wall","#e7d3a5"),tile=M("mosque-roof","#47776d"),trim=M("mosque-trim","#b38343"),nightGlass=E("mosque-window","#e2a45c","#ffc982"),blue=M("mosque-blue","#466b8e");box(g,8.7,.23,6.7,stone,0,.115,0);box(g,7.2,3.55,5.4,wall,0,1.93,-.25);box(g,7.45,.18,5.65,trim,0,3.68,-.25);box(g,8,.18,6.1,blue,0,3.78,-.25);box(g,6.1,.18,2,stone,0,.25,3.1);for(let i=0;i<3;i++)box(g,4.2,.12,1.1,stone,0,.065+i*.12,4.1-i*.27);
 // Indian Ocean-style arches, layered traditional roof and turquoise cupola.
 const arch=G("archpanel",()=>{let s=new T.Shape();s.moveTo(-.5,0);s.lineTo(.5,0);s.lineTo(.5,.8);s.absarc(0,.8,.5,0,Math.PI,false);s.lineTo(-.5,0);return new T.ShapeGeometry(s,16)});for(let a of [-2.6,-1.33,0,1.33,2.6]){let big=a===0;mesh(g,arch,trim,a,.44,2.48,big?1.33:.85,big?2.05:1.65,1);mesh(g,arch,nightGlass,a,.53,2.50,big?1.05:.66,big?1.82:1.45,1);for(let k of [-.23,.23])box(g,.035,big?1.6:1.15,.055,blue,a+k,1.18,2.53)}
 for(let side of [-1,1])for(let j=0;j<3;j++){let o=mesh(g,arch,trim,side*3.62,.8,-1.8+j*1.8,.89,1.45,1);o.rotation.y=side*Math.PI/2;let q=mesh(g,arch,nightGlass,side*3.65,.88,-1.8+j*1.8,.69,1.24,1);q.rotation.y=side*Math.PI/2}
 for(let a of [-3,-1.5,1.5,3]){cylinder(g,a,1.89,3.52,.13,3.2,wall);cylinder(g,a,.38,3.52,.22,.23,trim);cylinder(g,a,3.4,3.52,.22,.20,trim)}
 // Roof slices and raised ridges, not a single flat pyramid.
 const tier=(y,baseW,baseD,h)=>{let shape=G("tier"+baseW,()=>new T.CylinderGeometry(.30,1,h,4,1,false));let o=mesh(g,shape,tile,0,y,-.15,baseW/Math.SQRT2,1,baseD/Math.SQRT2);o.rotation.y=Math.PI/4;for(let i=0;i<6;i++){let k=i/6;box(g,baseW*(1-k*.68),.045,.075,trim,0,y-h/2+k*h,-.15+baseD*(1-k*.68)/2);box(g,baseW*(1-k*.68),.045,.075,trim,0,y-h/2+k*h,-.15-baseD*(1-k*.68)/2)}};
 tier(4.45,8.35,6.6,1.55);tier(5.5,4.7,4.2,1.15);cylinder(g,0,6.12,-.15,1.02,.35,trim);sph(g,0,6.62,-.15,1.20,.85,1.20,tile);for(let i=0;i<8;i++){let a=i*Math.PI/4;let o=mesh(g,G("dome-rib",()=>new T.TorusGeometry(1,.035,5,28,Math.PI)),trim,0,6.52,-.15,1.14,.85,1.14);o.rotation.y=a}cylinder(g,0,7.45,-.15,.065,.55,trim);sph(g,0,7.76,-.15,.22,.22,.22,trim);
 let m=group(g,4.65,0,-1.4);box(m,1.45,.3,1.45,stone,0,.15,0);box(m,1,5.5,1,wall,0,2.95,0);for(let y of [1,2.65,4.3,5.75])box(m,1.12,.14,1.12,trim,0,y,0);box(m,1.55,.24,1.55,blue,0,5.75,0);for(let a of [-.47,.47])for(let b of [-.47,.47])box(m,.11,.8,.11,trim,a,6.27,b);cylinder(m,0,6.8,0,.70,.25,wall);sph(m,0,7.12,0,.68,.54,.68,tile);cylinder(m,0,7.7,0,.065,.5,trim);sph(m,0,7.98,0,.14,.14,.14,trim);points.push([x,2.7,z+3.8]);
}
const HOUSE_SPECS=[[10.9,5.0,-.10,1.1],[-12.6,-5.0,.2,.88],[-14.0,-13.5,.13,.92],[-6.7,-14.3,-.17,.83],[13.1,-7.4,-.2,.92],[13.1,-18.3,.08,.82],[-15.0,2.3,.15,.82]];
const treeClear=(x,z,r)=>HOUSE_SPECS.every(([hx,hz,a,s])=>{let dx=x-hx,dz=z-hz,c=Math.cos(a),q=Math.sin(a),u=dx*c-dz*q,v=dx*q+dz*c;return Math.abs(u)>3.3*s+r||Math.abs(v)>3.9*s+r})&&(Math.abs(x-3.3)>5+r||Math.abs(z+17.2)>5+r);
const treeSites=[];function safeTree(fn, x,z,s,r){const radius=r*s;for(let dist of [0,2,4,6,8,10,12])for(let i=0;i<(dist?12:1);i++){let a=i*Math.PI/6,px=x+Math.cos(a)*dist,pz=z+Math.sin(a)*dist;if(Math.abs(px)>25||pz<-30||pz>18||Math.abs(px-roadX(pz))<2.6+radius||!treeClear(px,pz,radius)||treeSites.some(t=>Math.hypot(t.x-px,t.z-pz)<(t.r+radius)*.8)||px>-12-radius&&px<-2+radius&&pz>1-radius&&pz<9+radius||px>2-radius&&px<8+radius&&pz>-8-radius&&pz<13.8+radius)continue;treeSites.push({x:px,z:pz,r:radius});circleObstacle("tree"+treeSites.length,px,pz,.30*s);fn(px,pz,s);return true}return false}
state.treeSites=treeSites;state.treeClear=treeClear;
// A continuous miniature landscape, flat throughout the navigable village.
// Ridges vary in both axes; the same textured surface runs beneath them.
function terrainHeight(x,z){
 const smooth=(a,b,v)=>{const t=clamp((v-a)/(b-a),0,1);return t*t*(3-2*t)};
 const back=smooth(27,39,-z),side=smooth(27,51,Math.abs(x)),edge=Math.max(back,side*.55);
 const ridge=(center,width)=>Math.exp(-Math.pow((z-center)/width,2));
 const near=(3.1+1.3*Math.sin(x*.081+.7)+.8*Math.sin(x*.193-1.3))*ridge(-46+5*Math.sin(x*.064),11);
 const mid=(5.6+1.9*Math.sin(x*.052-1.2)+1.3*Math.sin(x*.127+.8))*ridge(-70+7*Math.sin(x*.049+1),14);
 const far=(8.6+2.4*Math.sin(x*.043+2)+1.6*Math.sin(x*.104))*ridge(-99+8*Math.sin(x*.038-.9),20);
 const shoulder=side*(1.4+.9*Math.sin(z*.10+x*.043)+.65*Math.sin(z*.19-x*.13));
 const contour=.45*Math.sin(x*.32+z*.25)+.35*Math.cos(x*.21-z*.31);
 return -.03+edge*Math.max(0,near+mid+far+shoulder+contour);
}
function terrainGeometry(){
 const nx=128,nz=84,xMin=-160,zMin=-156,dx=2.5,dz=2.75;
 const positions=[],colors=[],uv=[],indices=[],grass=lin("#84955e"),meadow=lin("#8b9a6d"),foothill=lin("#718e80"),mountain=lin("#7793a3");
 for(let j=0;j<=nz;j++)for(let i=0;i<=nx;i++){
  const x=xMin+i*dx,z=zMin+j*dz,y=terrainHeight(x,z),distance=Math.max(0,-z-27,Math.abs(x)-27),t=clamp(distance/65,0,1);
  const tone=grass.clone().lerp(meadow,clamp(distance/16,0,1)*(1-t)).lerp(foothill,clamp((distance-10)/35,0,1)).lerp(mountain,clamp((distance-42)/42,0,1));
  const subtle=1+Math.min(1,distance/12)*(.045*Math.sin(x*.32+z*.21)+.035*Math.cos(x*.19-z*.27));tone.multiplyScalar(subtle);
  positions.push(x,y,z);colors.push(tone.r,tone.g,tone.b);uv.push(.5+x/94,.5-(z+6)/94);
  if(i<nx&&j<nz){const a=j*(nx+1)+i,b=a+nx+1;indices.push(a,b,a+1,a+1,b,b+1)}
 }
 const g=new T.BufferGeometry();g.setAttribute("position",new T.Float32BufferAttribute(positions,3));g.setAttribute("color",new T.Float32BufferAttribute(colors,3));g.setAttribute("uv",new T.Float32BufferAttribute(uv,2));g.setIndex(indices);g.computeVertexNormals();g.computeBoundingSphere();return g;
}
function landscape(){const terrainMat=groundMat.clone();terrainMat.color.setRGB(1,1,1);terrainMat.vertexColors=true;mesh(staticRoot,G("continuous-terrain",terrainGeometry),terrainMat,0,0,0,1,1,1,false,true);road();const dirt=M("court-dirt","#b7a882",.97,{map:tex("stone")});patch(-7,5,8.6,7.7,dirt);patch(5,7.5,6.5,5.4,M("court-warm","#c9ae89"));patch(4.4,-12.3,10,5,M("mosque-court","#b7b5ab"));
 // Keep the established seed stream so houses, trees, props and NPCs do not shift.
 for(let i=0;i<55;i++)rnd();
 // Court goalposts & stripes.
 const white=M("field-chalk","#f7e6c7");for(let a of [-10.8,-3.2])box(staticRoot,.045,.025,6.2,white,a,.038,5,false);for(let b of [2,8])box(staticRoot,7.6,.025,.045,white,-7,.038,b,false);box(staticRoot,.045,.025,6,white,-7,.038,5,false);let ring=mesh(staticRoot,G("courtRing",()=>new T.TorusGeometry(1,.025,6,40)),white,-7,.043,5);ring.rotation.x=-Math.PI/2;for(let x of [-10.95,-3.05]){for(let z of [4,6]){box(staticRoot,.11,1.3,.11,white,x,.65,z);circleObstacle("goal"+x+":"+z,x,z,.08)}box(staticRoot,.11,.11,2.1,white,x,1.3,5)}
 // A shaded bench, communal tables, market and lanes.
 for(let i=0;i<3;i++)table(5.15,5.15+i*3.45,wood2,staticRoot,true);for(let i=0;i<4;i++)kiosk(4.5+i*.18,.9-i*2.85,-Math.PI/2+.24,i);kiosk(-11.3,-.7,0,1);
 mosque(3.3,-17.2);obstacle("mosque",3.3,-17.2,8.7,7.0);obstacle("minaret",7.95,-18.6,1.7,1.7);
 obstacle("patrol",-5.6,-5.2,2.6,2.2);let patrol=group(staticRoot,-5.6,-.01,-5.2);box(patrol,2.5,.2,2.1,stone,0,.11,0);box(patrol,2.3,.12,1.9,wood2,0,.55,0);for(let a of [-1,1])for(let b of [-.83,.83])box(patrol,.13,2,.13,wood,a,1,b);mesh(patrol,G("postroof",()=>new T.ConeGeometry(1,1,4)),terra,0,2.4,0,2.0,1.25,1.65).rotation.y=Math.PI/4;
 for(let z of [-18,-11,-4,3,10,15])lamp(roadX(z)+2.47,z,2.6);
 lamp(8.1,8.9,2.45);lamp(-3.8,0,2.2);
 for(let v of [[-14,9,1.1],[-13,-4,1.1],[-16,-16,1.3],[14,11,.86],[17,-2,1.2],[13,-13,.8],[-5,-19,1.15],[8,-21,.9],[-14,-10,1.05]])safeTree(gardenTree,...v,2.15);
 for(let v of [[-14,13,1.03],[10,-3,1.05],[-5,-10,.92],[16,-17,1.2],[16.4,12.6,.97],[-16,1,.9],[-10,-22,1.1]])safeTree(palm,...v,3.25);
 for(let i=0;i<64;i++){let x=range(-19,19),z=range(-23,16);if(Math.abs(x-roadX(z))<3.2||x>-12&&x<-2&&z>1&&z<9||x>2.5&&x<8&&z>-8&&z<11)continue;bushes(x,z,range(.5,1.1))}
 for(let z of [1.3,8.9,12.3])for(let sign of [-1,1]){let x=roadX(z)+sign*3.0;bushes(x,z,.72)}
 for(let x of [-11.4,-10.3,-9.2,-8.1,-7.0])bushes(x,9.25,.62);
 for(let x of [7.2,8.2,9.2])bushes(x,10.5,.65);
 for(let i=0;i<32;i++){let z=range(10.4,17.5),x=range(-19,-4);let o=mesh(staticRoot,cone(),i%2?leaf:leaf2,x,.13,z,.055,.25,.055,false,true);o.rotation.z=range(-.4,.4)}
 for(let i=0;i<18;i++){let z=range(-19,16),s=i%2?-1:1,x=roadX(z)+s*range(2.65,3.15);sph(staticRoot,x,.08,z,.25,.12,.19,stone,false)}
 // Fences, hanging laundry and flower pots around homes.
 fence(-13.1,7.8,4);fence(13.1,-2.6,4);
 for(let x of [-13.7,-10.7]){cylinder(staticRoot,x,1,10.2,.055,2,wood);circleObstacle("clothesline"+x,x,10.2,.09)}beam(staticRoot,[-13.7,1.91,10.2],[-10.7,1.91,10.2],.015,wood);
}
function buildHouses(gltf){const coords=HOUSE_SPECS;let colors=["#ffffff","#c0b8e8","#dcd3aa","#b2cfdf","#e1b8a7","#c1ded0","#efd5a8"];
 for(let i=0;i<coords.length;i++){let [x,z,ry,s]=coords[i],house=gltf.scene.clone(true);house.position.set(x,0,z);house.rotation.y=ry;house.scale.setScalar(s);staticRoot.add(house);house.traverse(o=>{if(!o.isMesh)return;o.castShadow=true;o.receiveShadow=true;if(o.material.map){o.material.map.anisotropy=Math.min(12,renderer.capabilities.getMaxAnisotropy());o.material.map.minFilter=T.LinearMipmapLinearFilter;o.material.map.magFilter=T.LinearFilter;}let name=o.material.name.toLowerCase();if(name.includes("window")){o.material=windowMat}else if(name.includes("plaster"))o.userData.tint=lin(colors[i]);else if(name.includes("terracotta"))o.userData.tint=lin(i%3===1?"#d7c4f0":i%3===2?"#f8d2ae":"#ffffff");else if(name.includes("shutter"))o.userData.tint=lin(i%2?"#c9a2d6":"#ffffff")});obstacle("house"+i,x,z,6.6*s,7.8*s,ry);let door=[x+Math.sin(ry)*4.3*s,z+Math.cos(ry)*4.3*s];lodges.push({x,z,door,idx:i});let lane=roadX(door[1]);let w=Math.abs(door[0]-lane)-1.8;if(w>0)patch((door[0]+lane)/2+(door[0]>lane?.85:-.85),door[1],w,.65,pathMat);bushes(x-2.7*s,z+2.8*s,.7)}
 // Main house veranda: a family can be seen with plates and cups.
 table(10.7,11.6,wood2,staticRoot,true);
}
/* Selective foreground craft. Retains original seven houses and static camera. */
const livingProps=[],softContacts=[];
function detailVillage(){
 let pot=M("ceramic-terracotta","#a65340",.81),soil=M("soil","#624a37",1),flower=M("bougainvillea","#ad456f",.9),dark=M("wrought-iron","#404352",.65);
 function planter(x,z){if(!W.free(x,z,obstacles,.53)||!treeClear(x,z,.25))return;circleObstacle("pot"+livingProps.length+":"+x+":"+z,x,z,.27);let g=group(staticRoot,x,0,z);mesh(g,G("pot",()=>new T.CylinderGeometry(.29,.2,.38,14)),pot,0,.19,0);cylinder(g,0,.38,0,.30,.065,pot);cylinder(g,0,.417,0,.24,.02,soil,false);
 for(let i=0;i<7;i++){let a=i*2.399;beam(g,[0,.38,0],[Math.cos(a)*.24,.85+Math.sin(a)*.1,Math.sin(a)*.24],.022,leaf);let o=sph(g,Math.cos(a)*.24,.7+Math.sin(a)*.1,Math.sin(a)*.24,.16,.07,.11,leaf2);o.rotation.z=.55*Math.cos(a);sph(g,Math.cos(a)*.23,.88+Math.sin(a)*.1,Math.sin(a)*.23,.075,.055,.074,flower,false)}}
 for(let p of [[7.5,10.2],[8.0,12.5],[13.7,10.4],[-11.7,8.9],[-14.8,9.2],[6.8,-12],[-2,-12.5],[7.1,3.7]])planter(...p);
 // Raised curb stones, scattered blades and gravel outside the traffic/field areas.
 const pebble=M("pebble","#aa977e",.94),grass=M("blade","#638b48",1);
 for(let i=0;i<135;i++){let z=range(-23,17),x=roadX(z)+(i%2?1:-1)*range(2.18,2.48);if(!W.free(x,z,obstacles,.19))continue;sph(staticRoot,x,.054,z,range(.08,.16),.06,range(.10,.21),pebble,false)}
 for(let i=0;i<110;i++){let x=range(-20,20),z=range(-23,16);if(Math.abs(x-roadX(z))<3||x>-12&&x<-2&&z>1&&z<9||!W.free(x,z,obstacles,.35)||!treeClear(x,z,.25))continue;for(let a of [-1,1]){let o=mesh(staticRoot,cone(),grass,x+a*.045,.12,z,.035,.26,.035,false,true);o.rotation.z=a*.24}}
 // Real 3D bicycle parked at the perimeter, baskets, roof trim and ceramic jars.
 function bicycle(x,z){if(!W.free(x,z,obstacles,.8))return;obstacle("bike",x,z,1.55,.55);let g=group(staticRoot,x,0,z);const ring=G("bike-wheel",()=>new T.TorusGeometry(.38,.045,8,28));for(let a of [-.57,.57]){mesh(g,ring,dark,a,.41,0);for(let j=0;j<6;j++){let h=j*Math.PI/3;beam(g,[a,.41,0],[a+Math.cos(h)*.35,.41+Math.sin(h)*.35,0],.011,metal)}}let red=M("bike-red","#b75040",.58);for(let [a,b] of [[[ -.57,.41,0],[0,.39,0]],[[0,.39,0],[.38,.88,0]],[[.38,.88,0],[-.27,.86,0]],[[-.27,.86,0],[-.57,.41,0]],[[0,.39,0],[-.27,.86,0]],[[.38,.88,0],[.57,.41,0]]])beam(g,a,b,.035,red);box(g,.28,.065,.16,dark,-.28,.94,0);beam(g,[.38,.88,0],[.42,1.12,0],.025,metal);beam(g,[.42,1.12,-.18],[.42,1.12,.18],.03,metal)}
 bicycle(-13.1,11.8);
 // Cloth squares are independently animated, not re-batched.
 for(let i=0;i<4;i++){let m=M("cloth-detail"+i,["#bc5144","#e0ac43","#40778f","#875995"][i],.96),g=group(scene,-13.35+i*.53,1.91,10.235),o=box(g,.37,.55,.025,m,0,-.30,0,false);livingProps.push({g,kind:"cloth",i})}
 // Baked contact-shadow style AO approximation: no expensive screen-space pass.
 let cv=document.createElement("canvas");cv.width=cv.height=64;let c=cv.getContext("2d"),gr=c.createRadialGradient(32,32,7,32,32,32);gr.addColorStop(0,"rgba(20,23,25,.32)");gr.addColorStop(.65,"rgba(20,23,25,.13)");gr.addColorStop(1,"rgba(20,23,25,0)");c.fillStyle=gr;c.fillRect(0,0,64,64);let tx=new T.CanvasTexture(cv),mat=new T.MeshBasicMaterial({map:tx,transparent:true,depthWrite:false,opacity:.68,polygonOffset:true,polygonOffsetFactor:-1});for(let o of [...tables.map(t=>({x:t.x,z:t.z,w:2.6,d:2.65})),...HOUSE_SPECS.map(([x,z,a,s])=>({x,z,w:7.4*s,d:8.0*s})),...treeSites.map(t=>({x:t.x,z:t.z,w:.9,d:.9}))]){let q=mesh(scene,G("ao-plane",()=>new T.PlaneGeometry(1,1)),mat,o.x,.045,o.z,o.w,o.d,1,false,false);q.rotation.x=-Math.PI/2;softContacts.push(q)}
 // Original stylized cat and chickens: procedural geometry, limited safe local paths.
 function pet(x,z,kind){if(!W.free(x,z,obstacles,.5))return;let g=group(scene,x,0,z),m=M(kind,kind==="cat"?"#a86e42":"#e1bf85",.9);if(kind==="cat"){sph(g,0,.25,0,.19,.19,.32,m);sph(g,0,.35,.24,.165,.145,.145,m);for(let a of [-1,1]){let e=mesh(g,cone(),m,a*.1,.51,.25,.09,.16,.09);e.rotation.z=-a*.2}for(let a of [-1,1])for(let b of [-.17,.16])cylinder(g,a*.12,.10,b,.045,.20,m);beam(g,[0,.25,-.26],[.15,.52,-.47],.045,m)}else{sph(g,0,.23,0,.19,.21,.23,m);sph(g,0,.37,.18,.095,.10,.10,m);mesh(g,cone(),M("beak","#d9943e"),0,.35,.29,.065,.11,.065).rotation.x=Math.PI/2;for(let a of [-1,1])cylinder(g,a*.07,.075,0,.021,.15,pot)}livingProps.push({g,kind,x,z,i:livingProps.length})}
 pet(-11.8,10.4,"cat");pet(-10.4,10.6,"chicken");pet(-9.2,11.3,"chicken");
}
function animateDetails(){for(let o of livingProps){if(o.kind==="cloth"){o.g.rotation.x=Math.sin(elapsed*1.1+o.i)*.13;continue}o.g.visible=o.kind==="cat"||[2,3,4].includes(currentPhase);let a=elapsed*.32+o.i;let x=o.x+Math.sin(a)*.32,z=o.z+Math.cos(a)*.32;if(W.free(x,z,obstacles,.34)){o.g.position.x=x;o.g.position.z=z;o.g.rotation.y=Math.atan2(Math.cos(a),-Math.sin(a))}}for(let i=0;i<clouds.length;i++)clouds[i].position.x=-41+i*14+Math.sin(elapsed*.018+i)*2.0}
const tmp=new T.Object3D(),quat=new T.Quaternion(),up=new T.Vector3(0,1,0),vecA=new T.Vector3(),vecB=new T.Vector3(),angleQ=new T.Quaternion();
const SKIN=["#b97850","#d7a274","#98603e","#c98a63"].map(lin),CLOTH=["#c64d43","#dca636","#456eae","#775c9c","#367f86","#ccb790","#a66842","#5b8256","#dc7a5b","#ede0c9"].map(lin),HAIR=lin("#312c34"),PANTS=["#35445e","#745340","#305d59","#50425d"].map(lin),WHITE=lin("#f8e9d1"),SANDAL=lin("#594332"),BEAD=lin("#e4b259");
const actorMat=new T.MeshStandardMaterial({color:0xffffff,roughness:.88});const shadowMat=new T.MeshBasicMaterial({color:0x18212b,transparent:true,opacity:.26,depthWrite:false});
function dressGeometry(seated=false){
 let points=seated?[[.025,0],[.17,.025],[.235,.09],[.25,.27],[.22,.40],[.17,.56]]:[[.025,0],[.24,.025],[.25,.12],[.216,.43],[.165,.68],[.18,.81]];
 const g=new T.LatheGeometry(points.map(([r,y])=>new T.Vector2(r,y)),16,0,Math.PI*2);g.computeVertexNormals();return g;
}
function createPeople(){seed=sessionSeed;for(let [key,g] of [["sphere",G("actor-sphere",()=>new T.SphereGeometry(1,10,8))],["cyl",G("actor-limb",()=>new T.CylinderGeometry(1,1,1,8))],["box",cube()],["dress",dressGeometry()],["dressSit",dressGeometry(true)]]){let inst=new T.InstancedMesh(g,actorMat,key.startsWith("dress")?36:1400);inst.setColorAt(0,new T.Color(0xffffff));inst.count=0;inst.instanceMatrix.setUsage(T.DynamicDrawUsage);inst.frustumCulled=false;inst.castShadow=false;inst.receiveShadow=false;scene.add(inst);instNPC[key]=inst}let disc=new T.CircleGeometry(1,20);let ss=new T.InstancedMesh(disc,shadowMat,40);ss.setColorAt(0,new T.Color(0xffffff));ss.count=0;ss.frustumCulled=false;scene.add(ss);instNPC.shadow=ss;
 for(let i=0;i<30;i++){let kid=i<10,woman=(i>=10&&i<20)||i===8||i===9,vendor=i>=20&&i<24,elder=i>=27;
  let n={i,kid,woman,vendor,elder,home:lodges[i%lodges.length],s:kid?range(.73,.91):elder?.94:range(.94,1.06),skin:SKIN[i%SKIN.length],shirt:CLOTH[(i*3+Math.floor(i/3)+Math.floor(rnd()*6))%CLOTH.length],scarf:CLOTH[(i+3)%CLOTH.length],pants:PANTS[i%4],hijab:woman,hat:!kid&&!woman&&i%3===0,speed:kid?range(1.3,1.8):elder?.78:range(.86,1.24),offset:range(0,12),x:0,z:0,yaw:0,action:"inside",route:[],wait:0,goal:null,active:false,stroll:0,walkCycle:0,delay:0,retryAt:0,stalled:0};people.push(n)}
 ball=sph(scene,-7,.18,5,.17,.17,.17,M("ball","#f2e9d8"));let stripe=mesh(ball,G("ballring",()=>new T.TorusGeometry(.91,.07,6,20)),M("ballstripe","#3d5368"),0,0,0,1,1,1);stripe.rotation.y=.9;
 ballShadow=mesh(scene,new T.CircleGeometry(.2,20),shadowMat,-7,.055,5,1.2,.8,1);ballShadow.rotation.x=-Math.PI/2;
}
function putPart(key,x,y,z,sx,sy,sz,color,rot=null){let inst=instNPC[key],i=inst.count++;tmp.position.set(x,y,z);tmp.scale.set(sx,sy,sz);if(rot)tmp.quaternion.copy(rot);else tmp.quaternion.identity();tmp.updateMatrix();inst.setMatrixAt(i,tmp.matrix);inst.setColorAt(i,color)}
function actor(n,t){let s=n.s,walking=["walk","run","play"].includes(n.action),sitting=["eat","waitmeal","sit","read","dzikir","drink"].includes(n.action)||!!n.goal?.seat&&["prepare","chat"].includes(n.action),step=walking?Math.sin(n.walkCycle+n.offset):0,bob=walking?Math.abs(step)*.055:Math.sin(t*1.8+n.offset)*.007,base=sitting?(n.goal?.seat?.id?.length?(.44/s-.35):-.13):0;let cy=Math.cos(n.yaw),sy=Math.sin(n.yaw);function world(x,y,z){return [n.x+(x*cy+z*sy)*s,(y+base+bob)*s,n.z+(-x*sy+z*cy)*s]}
 function part(key,x,y,z,a,b,c,color,rx=0,rz=0){let p=world(x,y,z);angleQ.setFromEuler(new T.Euler(rx,n.yaw,rz,"YXZ"));putPart(key,...p,a*s,b*s,c*s,color,angleQ)}
 function limb(a,b,r,color){let A=world(...a),B=world(...b);vecA.set(...A);vecB.set(...B).sub(vecA);let len=vecB.length();if(len<.00001)return;quat.setFromUnitVectors(up,vecB.clone().normalize());putPart("cyl",A[0]+vecB.x*.5,A[1]+vecB.y*.5,A[2]+vecB.z*.5,r*s,len,r*s,color,quat)}
 const torso=sitting?.62:.95,head=torso+.53,hips=torso-.27;
 // Rounded figurine, not pixels. All visible body parts are real meshes.
 part("sphere",0,torso,0,.24,.33,.16,n.shirt);
 part("sphere",0,head,0,.19,.22,.18,n.skin);
 if(n.hijab){part("sphere",0,head+.043,-.055,.216,.233,.187,n.scarf);part("sphere",0,head-.16,-.09,.218,.24,.155,n.scarf);part("sphere",0,head-.27,.025,.212,.12,.16,n.scarf)}
 else {part("sphere",0,head+.13,-.021,.197,.115,.18,HAIR);if(n.hat)part("cyl",0,head+.19,0,.20,.13,.20,n.elder?WHITE:HAIR)}
 for(let a of [-1,1]){if(!n.hijab)part("sphere",a*.18,head-.013,0,.038,.053,.037,n.skin);part("sphere",a*.065,head+.014,.166,.024,.018,.014,WHITE);part("sphere",a*.065,head+.013,.177,.012,.013,.009,HAIR)}
 part("sphere",0,head-.044,.177,.032,.038,.026,n.skin);part("box",0,torso+.09,.151,.12,.075,.018,n.kid?WHITE:n.shirt);if(!n.kid&&n.i%4===0)part("box",0,torso-.12,.154,.13,.095,.02,WHITE);
 if(n.woman){
  // Seated garment is a separate pose. No trouser/leg geometry can poke through the gamis.
  if(sitting)part("dressSit",0,-base+.025,.09,1,1.13,1.20,n.shirt);
  else part("dress",0,.035,0,1,1,1,n.shirt,walking?.045*step:0);
 }
 for(let a of [-1,1]){
  let knee=sitting?[a*.105,hips-.01,.25]:[a*.105,hips-.25,step*.18*a],foot=sitting?[a*.105,.065-base,.26]:[a*.105,.06,-step*.19*a];if(!n.woman){limb([a*.11,hips,0],knee,.083,n.pants);limb(knee,foot,.065,n.kid?n.skin:n.pants);part("sphere",foot[0],foot[1]-.018,foot[2]+.06,.084,.042,.14,SANDAL)}else{part("sphere",a*.105,.047-base-bob,sitting?.24:step*.055*a,.072,.035,.10,SANDAL)}
  let az=walking?step*.17*-a:.05,ey=torso-.1,ez=az,hy=torso-.32,hz=az*1.6;
  if(n.action==="eat"||n.action==="drink"){let reach=(1+Math.cos(t*1.65+n.offset))/2;ey=torso-.04;ez=.19;hy=lerp(head-.13,.84/s-base,reach);hz=lerp(.20,.55/s,reach);if(a===-1){hy=torso-.03;hz=.32}}
  if(["read","dzikir","pray","shop","vendor","sweep","water","prepare","chat","waitmeal"].includes(n.action)){ey=torso-.12;ez=.16;hy=torso-.12+Math.sin(t*2.8+n.offset+a)*.04;hz=.23}
  limb([a*.22,torso+.14,0],[a*.27,ey,ez],.066,n.shirt);limb([a*.27,ey,ez],[a*.22,hy,hz],.055,n.skin);part("sphere",a*.22,hy,hz,.067,.065,.067,n.skin)
 }
 if(n.action==="read"||n.action==="dzikir"){part("box",0,torso-.12,.27,.25,.04,.17,n.action==="read"?lin("#dbd3a9"):BEAD,-.25)}
 if(n.action==="shop"){part("box",.31,torso-.39,.14,.19,.24,.13,lin("#b99060"))}
 if(n.action==="sweep"){limb([.22,torso-.14,.23],[.29,.06,.65],.025,lin("#9e7951"));part("box",.29,.05,.65,.26,.07,.13,lin("#b6a064"),-.15)}
 if(n.action==="water")part("sphere",.34,torso-.28,.21,.13,.11,.13,lin("#538f9d"));
 const sh=instNPC.shadow;tmp.position.set(n.x,.05,n.z);tmp.rotation.set(-Math.PI/2,0,0);tmp.scale.set(.34*s,.22*s,1);tmp.updateMatrix();sh.setMatrixAt(sh.count++,tmp.matrix)
}
// Individual routines. Only new tasks change a destination; animation uses elapsed movement.
const phaseBounds=()=>rangesFor(prayerRow);
const dayFestival=()=>!realMode?simFestival&&!isEid():!!settings.eidDate&&dateKey()===SerambiCalendar.next(settings.eidDate);
const eatingAllowed=()=>W.canEat({ramadan:inRamadan(),minute:simTime,subuh:phaseBounds()[1],maghrib:phaseBounds()[5],real:realMode,verified});
const noise=(i,k=0)=>W.hash(i*31.73+k*17.17+routineSeed);
const door=n=>{let d=n.home.door;return [d[0]+(Math.floor(n.i/7)-2)*.48,d[1]+.35+(n.i%2)*.45]};
function goal(x,z,action,yaw=0,extra={}){return {x,z,action,yaw,...extra}}
function seatGoal(seat,action){return goal(seat.x,seat.z,action,seat.yaw,{seat,id:seat.id,approach:seat.approach,ignore:seat.ignore})}
function intent(n,p){
 let i=n.i,home=door(n),ram=inRamadan(),festival=dayFestival(),b=phaseBounds(),m=simTime,offset=Math.floor(noise(i,5)*8),slot=Math.floor((m+offset)/27),variation=noise(i,slot);
 let inside=()=>goal(...home,"inside",0,{id:"home"+i}),at=(x,z,a,y=0,id=a)=>goal(x,z,a,y,{id});
 let field=()=>at(-10+(i%5)*1.45,3.2+Math.floor(i/5)*2.6,"play",0,"field"+i);
 let porch=(a="chat")=>at(home[0]+((i%3)-1)*.66,home[1]+.8+(i%2)*.47,a,.4,a+i);
 let mosque=()=>at(.1+(i%6)*1.15,-13.0+Math.floor(i/6)*.98,"pray",Math.PI,"mosque"+i);
 let meals=(a)=>seatGoal(seats[i%seats.length],a);
 let selling=()=>{let k=stalls[i-20];return at(...k.vendor,"vendor",k.rot,"vendor"+i)};
 let buying=()=>{let k=stalls[i%4],shift=((Math.floor(i/4)%3)-1)*.75;return at(k.front[0]+Math.cos(k.rot)*shift,k.front[1]-Math.sin(k.rot)*shift,"shop",k.rot+Math.PI,"shop"+i)};
 let walk=()=>{let z=-11+noise(i,slot+30)*24, lane=i%2?-1:1;return at(roadX(z)+lane*(.9+noise(i,slot)*.5),z,"stroll",0,"stroll"+i+":"+slot)};
 if(isEid())return i<21?mosque():i<27?walk():inside();
 if(festival&&p===2&&m<b[2]+50)return i<24?mosque():porch("chat");
 if(festival&&[2,3,4].includes(p)&&!n.kid)return i%4===0?meals("chat"):variation<.65?walk():porch("chat");
 if(p===0)return ram&&i<8&&eatingAllowed()?meals("eat"):inside();
 if(p===1)return i%3===0||i>=25?mosque():i%5===1?porch("dzikir"):inside();
 if(p===2||p===3){if(n.kid)return variation<.08?porch("chat"):field();if(n.vendor)return selling();if(!ram&&p===3&&i>=10&&i<16&&variation>.3)return meals("eat");if(p===3&&i>=24&&i<27)return at(2.05+(i%3)*.8,-11.6,"read",Math.PI,"read"+i);return variation<.23?porch("sweep"):variation<.40?porch("water"):variation<.57?porch("chat"):variation<.91?walk():inside()}
 if(p===4){if(ram&&m>=b[5]-20){if(i<16)return meals(i<4&&m<b[5]-6?"prepare":"waitmeal");if(n.vendor&&m<b[5]-4)return selling();return i%3===0?walk():porch("chat")}
  if(n.vendor)return selling();if(n.kid)return i<8&&m<b[5]-25?field():inside();if(i>=10&&i<20&&variation>.13)return buying();return variation<.57?walk():inside()}
 if(!ram&&!festival&&[4,5,6,7].includes(p)){
  // Ordinary dinners follow individual clock-based routines, not the Maghrib call.
  let dinnerStart=1080+Math.floor(noise(i,73)*105),dinnerEnd=dinnerStart+18+Math.floor(noise(i,74)*17);
  if(p===5&&i%3===0&&m<b[5]+18)return mosque();
  if(i<16&&!n.kid&&i%3!==1&&m>=dinnerStart&&m<dinnerEnd&&!(p===6&&i<14&&m<b[6]+35))return meals(i%4===0?"drink":"eat");
  if(p===5)return n.kid?inside():variation<.35?walk():variation<.55?porch("chat"):inside();
 }
 if(p===5){if(i<16){if(!eatingAllowed())return meals("waitmeal");let since=m-b[5];return since<2+offset*.5?meals("waitmeal"):since<27+offset?meals(i%4===0?"drink":"eat"):since<43+offset?meals("chat"):inside()}return i<24&&m<b[5]+20?walk():inside()}
 if(p===6){let since=m-b[6];if(i<(ram?24:14)&&since<100+offset){let start=3+Math.floor(noise(i,15)*24);if(since<start){let z=5-(i%12)*1.1,lane=i<12?-1:1;return at(roadX(z)+lane*1.1,z,"stroll",Math.PI,"gather"+i)}return mosque()}return i<28&&since<42?walk():inside()}
 if(p===7)return i%9===0&&m<b[7]+15?walk():inside();
 return inside();
}
function setupNavigation(){navWorld=W.navigator(obstacles,.25);state.obstacles=obstacles;state.seats=seats;state.nav=navWorld;state.sessionSeed=sessionSeed}
function release(n){if(n.reserved&&reservations.get(n.reserved)===n.i)reservations.delete(n.reserved);n.reserved=null}
const others=(n,p,r=.42)=>people.some(o=>o!==n&&o.active&&W.dist(p,[o.x,o.z])<r*(n.s+o.s)/2);
function safeGoal(n,d){
 if(d.approach){if(!navWorld.free(d.approach)||!navWorld.segment(d.approach,[d.x,d.z],d.ignore))return null;return d}
 const accept=q=>d.action==="inside"||!people.some(o=>o!==n&&o.active&&o.goal&&!o.goal.seat&&o.goal.action!=="inside"&&W.dist(q,[o.goal.x,o.goal.z])<.56);
 let q=navWorld.nearest([d.x,d.z],accept);return q?{...d,x:q[0],z:q[1]}:null
}
function street(n,k=0){let z=-10+noise(n.i,k+41)*24,x=roadX(z)+(n.i%2?1:-1)*(1+noise(n.i,k+9)*.55);return goal(x,z,"stroll",0,{id:"wander"+n.i+":"+k})}
function setRetry(n,d){n.retry=d;n.retryAt=elapsed+2.5+noise(n.i,17)*2;state.replans=(state.replans||0)+1}
function place(n,d){release(n);if(d.seat){reservations.set(d.id,n.i);n.reserved=d.id}n.goal=d;n.x=d.x;n.z=d.z;n.yaw=d.yaw;n.action=d.action;n.active=d.action!=="inside";n.route=[];n.wait=1+noise(n.i,35)*2;n.retry=null;n.exit=null;n.pending=null;n.delay=0;n.stalled=0;n.lastMove=elapsed}
function startRoute(n,d){
 let begin=n.active?[n.x,n.z]:navWorld.nearest(door(n),p=>!others(n,p,.52));if(!begin)return false;
 let route=navWorld.route(begin,d.approach||[d.x,d.z]);if(!route)return false;
 release(n);if(d.seat){reservations.set(d.id,n.i);n.reserved=d.id}
 n.goal=d;n.x=begin[0];n.z=begin[1];n.active=true;n.route=route;if(d.approach)n.route.push([d.x,d.z]);n.action=d.action==="play"?"run":"walk";n.retry=null;n.stalled=0;n.wait=0;n.delay=.12+noise(n.i,Math.floor(simTime))*1.1;return true
}
function plan(n,request,snap=false){
 // Preserve a completed seat or path if only the hand activity changes.
 if(!snap&&n.goal?.id===request.id&&!n.exit){
   n.goal.action=request.action;
   if(!n.route.length&&n.active&&W.dist([n.x,n.z],[n.goal.x,n.goal.z])<.14){n.action=request.action;n.retry=null}
   if(n.route.length||!n.active||W.dist([n.x,n.z],[n.goal.x,n.goal.z])<.14)return
 }
 let d=safeGoal(n,request);if(!d||d.seat&&reservations.has(d.id)&&reservations.get(d.id)!==n.i){if(snap){d=safeGoal(n,street(n,2));if(d){place(n,d);setRetry(n,request)}else n.active=false}else setRetry(n,request);return}
 if(snap){place(n,d);return}
 if(n.exit){n.pending=d;return}
 let old=n.goal;
 if(n.active&&old?.approach&&old.id!==d.id&&(!navWorld.free([n.x,n.z])||W.dist([n.x,n.z],[old.x,old.z])<.14)){
  n.exit=old.approach;n.exitIgnore=old.ignore;n.pending=d;n.route=[n.exit];n.action="walk";n.stalled=0;n.delay=0;return
 }
 if(!n.active&&d.action==="inside"){place(n,d);return}
 if(!startRoute(n,d))setRetry(n,request);
}
function arrange(p,snap=false){if(!navWorld)return;if(snap){reservations.clear();people.forEach(n=>{n.active=false;n.goal=null;n.reserved=null;n.exit=null;n.retry=null;n.local=false});}
 for(let n of people){let d=intent(n,p);if(!eatingAllowed()&&["eat","drink"].includes(n.action))n.action="waitmeal";plan(n,d,snap)}
 // Same old-prototype behavior: even at a frozen simulation time, some residents
 // start on a nearby lane and walk toward their destination, rather than posing.
 if(snap){for(let n of people){if(!n.active||n.goal?.seat||n.goal?.action==="inside"||n.goal?.action==="play")continue;if(noise(n.i,p+91)<.48&&["pray","stroll","shop","chat"].includes(n.action)){let end=n.goal,q=navWorld.nearest([roadX(end.z+4)+(n.i%2?1:-1)*1.15,clamp(end.z+4+noise(n.i,p)*4,-12,15)],v=>!others(n,v,.6));if(!q)continue;let path=navWorld.route(q,[end.x,end.z]);if(path&&W.dist(q,[end.x,end.z])>1){n.x=q[0];n.z=q[1];n.route=path;n.action="walk";n.delay=noise(n.i,p)*1.5}}}}
 phaseAge=0;lastRoutine="";
}
let playGoal=[-7,5],lastPlayKick=0,lastRoutine="",ballTarget=[-7,5],kickTime=0,playIndex=0;
function moveActor(n,dt){
 if(!n.route.length||!n.active||dt<=0)return;
 if(n.delay>0){n.delay-=dt;return}
 let [x,z]=n.route[0],dx=x-n.x,dz=z-n.z,d=Math.hypot(dx,dz),speed=n.speed*(n.goal?.action==="play"?1.7:1),move=Math.min(d,speed*dt),nx=d?n.x+dx/d*move:x,nz=d?n.z+dz/d*move:z;
 const ignore=n.exitIgnore||(n.route.length===1?n.goal?.ignore:null);
 let allowed=navWorld.segment([n.x,n.z],[nx,nz],ignore);
 const crowd=(q)=>people.some(o=>o!==n&&o.active&&W.dist(q,[o.x,o.z])<.41*(n.s+o.s)/2&&W.dist(q,[o.x,o.z])+.003<W.dist([n.x,n.z],[o.x,o.z]));
 if(allowed&&!crowd([nx,nz])){
  n.stalled=0;n.x=nx;n.z=nz;n.lastMove=elapsed;
  if(d>.015){let aim=Math.atan2(dx,dz),diff=Math.atan2(Math.sin(aim-n.yaw),Math.cos(aim-n.yaw));n.yaw+=diff*Math.min(1,dt*9);n.walkCycle+=move*8}
  if(d<=move+.0001){n.route.shift();if(!n.route.length){if(n.exit){let next=n.pending;n.exit=null;n.exitIgnore=null;n.pending=null;n.goal=null;release(n);if(next&&!startRoute(n,next))setRetry(n,next)}else if(n.goal){n.action=n.goal.action;n.yaw=n.goal.yaw;n.active=n.action!=="inside";n.wait=1+noise(n.i,Math.floor(elapsed))*2.6;n.local=false}}}
 }else{
  n.stalled+=dt;
  // Step around a fellow resident. Never force a position through static geometry.
  if(n.stalled>.40&&!ignore&&d>.05){
   for(let a of [(n.i%2?1:-1)*.9,(n.i%2?-1:1)*.9,1.55,-1.55,2.2,-2.2,Math.PI]){
    let c=Math.cos(a),s=Math.sin(a),q=[n.x+(dx*c-dz*s)/d*.64,n.z+(dx*s+dz*c)/d*.64];
    if(navWorld.segment([n.x,n.z],q)&&!crowd(q)&&!others(n,q,.45)&&navWorld.segment(q,[x,z])){n.route.unshift(q);n.stalled=0;return}
   }
  }
  if(n.stalled>3.5){
   let requested=n.pending||n.goal||intent(n,currentPhase);
   if(n.exit||ignore){n.stalled=0;return} // bench entry/exit uses its own reserved lane
   let alt=safeGoal(n,street(n,Math.floor(elapsed)+91));if(alt&&startRoute(n,alt)){setRetry(n,requested);n.retryAt=elapsed+5.5+noise(n.i,21)*3;state.detours=(state.detours||0)+1}
   else{n.stalled=0;n.retry=requested;n.retryAt=elapsed+2.5}
  }
 }
}
function animatePeople(dt){
 let t=elapsed;for(let k of Object.keys(instNPC))instNPC[k].count=0;let counts={},active=0;
 let key=[currentPhase,Math.floor(simTime/1),inRamadan(),isEid(),dayFestival(),verified].join(":");if(key!==lastRoutine){lastRoutine=key;for(let n of people)plan(n,intent(n,currentPhase))}
 for(let n of people){
  if(!eatingAllowed()&&["eat","drink"].includes(n.action))n.action="waitmeal";
  if(n.retry&&dt>0&&elapsed>=n.retryAt&&!n.exit){let d=intent(n,currentPhase);n.retry=null;plan(n,d)}
  moveActor(n,dt);
  if(n.active&&!n.route.length&&dt>0){
   n.wait-=dt;
   if(n.wait<=0&&(n.action==="play"||n.action==="stroll")){
    if(n.action==="play"){let a=t*.4+n.i*2.4,nearBall=n.i%3===playIndex%3;let q=[clamp((nearBall?playGoal[0]:-7)+Math.cos(a)*(nearBall?.9:2.7),-10,-4),clamp((nearBall?playGoal[1]:5)+Math.sin(a)*(nearBall?.8:1.9),2.9,7.3)];
     if(navWorld.segment([n.x,n.z],q)&&!others(n,q,.55)){n.goal={...n.goal,x:q[0],z:q[1]};n.route=[q];n.action="run";n.local=true;n.delay=0}
    }else{
     let dest=street(n,++n.stroll+Math.floor(t/3));let q=safeGoal(n,dest);if(q)startRoute(n,{...q,id:n.goal?.id||q.id})
    }
    n.wait=.4+noise(n.i,Math.floor(t))*2.0
   }
   if(n.action==="play")n.yaw=Math.atan2(ball.position.x-n.x,ball.position.z-n.z)
  }
  if(n.active&&["eat","drink","waitmeal","prepare"].includes(n.action)&&(!n.goal?.seat||W.dist([n.x,n.z],[n.goal.x,n.goal.z])>.12))n.action="idle";
  if(n.active){counts[n.action]=(counts[n.action]||0)+1;active++;actor(n,t)}else counts.inside=(counts.inside||0)+1
 }
 for(let k of Object.keys(instNPC)){let inst=instNPC[k];inst.instanceMatrix.needsUpdate=true;if(inst.instanceColor)inst.instanceColor.needsUpdate=true}
 state.active=active;state.activity=counts;state.npcs=people.map(n=>({i:n.i,x:n.x,z:n.z,action:n.action,active:n.active,goal:n.goal?.id,seat:n.reserved,route:n.route.length,gender:n.woman?"female":"male",stalled:n.stalled,lastMove:n.lastMove}));state.reservations=[...reservations];state.eatingAllowed=eatingAllowed();
 const players=people.filter(n=>n.active&&(n.action==="play"||n.goal?.action==="play"));let playing=players.length>0;
 if(playing&&dt>0){let close=players.filter(n=>W.dist([n.x,n.z],[ball.position.x,ball.position.z])<1.2);if(t-lastPlayKick>1.6&&close.length){lastPlayKick=t;kickTime=t;playIndex++;let mate=players[(Math.floor(t)+close[0].i+1)%players.length];ballTarget=[mate.x,mate.z];playGoal=ballTarget}
  if(t-lastPlayKick>7){playGoal=[ball.position.x,ball.position.z];}
  ball.position.x=lerp(ball.position.x,ballTarget[0],Math.min(1,dt*2.5));ball.position.z=lerp(ball.position.z,ballTarget[1],Math.min(1,dt*2.5));ball.position.y=.17+Math.max(0,Math.sin(Math.min(1,(t-kickTime)/.65)*Math.PI))*.23;ball.rotation.z+=dt*3}
 ball.visible=ballShadow.visible=playing;ballShadow.position.x=ball.position.x;ballShadow.position.z=ball.position.z;
 state.ball=[ball.position.x,ball.position.z];state.kicks=playIndex
}
const fullVS="varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}";
const screenFS="varying vec2 v;uniform sampler2D src,glow;uniform float strength,exp;vec3 film(vec3 x){return clamp((x*(2.51*x+.03))/(x*(2.43*x+.59)+.14),0.,1.);}void main(){vec3 c=texture2D(src,v).rgb+texture2D(glow,v).rgb*strength;c=film(c*exp);float l=dot(c,vec3(.299,.587,.114));c=mix(vec3(l),c,1.08);c*=1.-.10*dot(v-.5,v-.5);gl_FragColor=vec4(pow(max(c,vec3(0.)),vec3(1./2.2)),1.);}";
let skyTex,glowSprites=[],lights=[],lightValues=null,transition=1,shaderTime=0;
function setupSky(){skyMat=new T.ShaderMaterial({side:T.BackSide,depthWrite:false,uniforms:{top:{value:lin(PH[5].sky)},horizon:{value:lin(PH[5].horizon)},night:{value:0}},vertexShader:"varying vec3 p;void main(){p=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}",fragmentShader:"varying vec3 p;uniform vec3 top,horizon;uniform float night;void main(){vec3 d=normalize(p);float h=smoothstep(-.15,.45,d.y);vec3 c=mix(horizon,top,h);float u=sin(d.x*6.+d.z*3.);c+=vec3(.03,.005,.04)*(1.-h)*u;gl_FragColor=vec4(c,1.);}"});
 let sk=mesh(scene,new T.SphereGeometry(105,48,24),skyMat,0,0,0,1,1,1,false,false);sk.frustumCulled=false;sk.renderOrder=-100;
 const starpos=[];for(let i=0;i<170;i++){let x=range(-70,70),y=range(10,75),z=-60-range(0,15);starpos.push(x,y,z)}let sg=new T.BufferGeometry();sg.setAttribute("position",new T.Float32BufferAttribute(starpos,3));let sm=new T.PointsMaterial({size:.28,color:0xffe9cc,transparent:true,opacity:0,depthWrite:false,sizeAttenuation:true});let ps=new T.Points(sg,sm);scene.add(ps);stars.push(ps);
 let diskMat=new T.MeshBasicMaterial({color:lin("#ffd5a1"),fog:false}),moonMat=new T.MeshBasicMaterial({color:lin("#e3e9f4"),fog:false});solar=sph(scene,-24,15,-53,3,3,3,diskMat,false);lunar=sph(scene,23,12,-58,1.8,1.8,1.8,moonMat,false);
 // Sparse softly rounded clouds, not a photograph pasted over the sky.
 const cmat=new T.MeshBasicMaterial({color:lin("#f6bcbb"),transparent:true,opacity:.28,depthWrite:false,fog:false});for(let i=0;i<6;i++){let g=group(scene,-41+i*14,range(12,20),-47-range(0,12));for(let j=0;j<4;j++)sph(g,j*2.5,Math.sin(j)*.44,0,range(2.2,4.3),range(.4,.75),range(1.4,2.4),cmat,false);clouds.push(g)}
}
function setupGlow(){let c=document.createElement("canvas");c.width=c.height=64;let x=c.getContext("2d"),g=x.createRadialGradient(32,32,0,32,32,32);g.addColorStop(0,"rgba(255,202,101,.9)");g.addColorStop(.15,"rgba(255,167,70,.4)");g.addColorStop(.45,"rgba(255,134,47,.08)");g.addColorStop(1,"rgba(255,134,47,0)");x.fillStyle=g;x.fillRect(0,0,64,64);let tx=new T.CanvasTexture(c);
 for(let [xx,y,z] of points){let m=new T.SpriteMaterial({map:tx,color:0xffcc82,transparent:true,opacity:0,blending:T.AdditiveBlending,depthWrite:false});let sp=new T.Sprite(m);sp.position.set(xx,y,z);sp.scale.set(2.45,2.45,1);scene.add(sp);glowSprites.push(sp)}
 for(let [x,y,z] of [[2.8,2.2,6.7],[10.1,2.4,9.1],[3.3,2.8,-13.8]]){let p=new T.PointLight(lin("#ffb35c"),1.2,10,2);p.position.set(x,y,z);scene.add(p);lights.push(p)}
}
let smoke=[];function setupSmoke(){let smat=new T.MeshBasicMaterial({color:lin("#d9c8b2"),opacity:.15,transparent:true,depthWrite:false});for(let j=0;j<10;j++){let a=sph(scene,10.3,4.1,4.6,.16,.16,.16,smat,false);smoke.push(a)}}
function updateAtmosphere(dt){let p=PH[currentPhase],night=currentPhase===0||currentPhase===6||currentPhase===7,e=transition<1?Math.min(1,transition+dt*.85):1;transition=e;
 // Smooth changes; update shadow map once when the new direction settles.
 let k=dt<=0?1:Math.min(1,dt*2),lv=lightValues;lv.sky.lerp(lin(p.sky),k);lv.horizon.lerp(lin(p.horizon),k);lv.sun.lerp(lin(p.light),k);lv.ambient.lerp(lin(p.ambient),k);lv.pow=lerp(lv.pow,p.sun,k);lv.hemi=lerp(lv.hemi,p.hemi,k);lv.lit=lerp(lv.lit,p.lit,k);lv.exp=lerp(lv.exp,p.exp,k);
 animateDetails();skyMat.uniforms.top.value.copy(lv.sky);skyMat.uniforms.horizon.value.copy(lv.horizon);scene.fog.color.copy(lv.horizon).lerp(lv.sky,.32);hemi.color.copy(lv.ambient);hemi.intensity=lv.hemi;sun.color.copy(lv.sun);sun.intensity=lv.pow;sun.position.lerp(new T.Vector3(...p.angle),k);if(shadowDirty&&e>=.97){renderer.shadowMap.needsUpdate=true;shadowDirty=false}
 for(let m of emissive)m.emissiveIntensity=lv.lit*.88;for(let l of lights)l.intensity=lv.lit*1.8;for(let sp of glowSprites)sp.material.opacity=lv.lit*(bloomEnabled?.73:.25);
 postMat.uniforms.exp.value=lv.exp;let starOpacity=night?.78:currentPhase===1?.24:0;stars[0].material.opacity=lerp(stars[0].material.opacity,starOpacity,k);solar.visible=!night;solar.position.set(currentPhase===2?-27:currentPhase===3?-5:14,currentPhase===2?17:currentPhase===3?31:9,-54);solar.scale.setScalar(currentPhase===5?2.7:2.2);lunar.visible=night;
 clouds[0].children[0].material.color.copy(lv.horizon).lerp(lv.sky,.28);clouds[0].children[0].material.opacity=night?.12:.26;
 for(let i=0;i<smoke.length;i++){let s=smoke[i],v=(elapsed*.11+i*.097)%1;s.visible=currentPhase===0||currentPhase===2||currentPhase===5;s.position.set(10.3+v*1.5,4.2+v*3.0,4.6+Math.sin(v*6+i)*.24);s.scale.setScalar(.13+v*.28)}
}
function setupRenderer(){renderer=new T.WebGLRenderer({alpha:false,antialias:true,powerPreference:"high-performance"});renderer.setPixelRatio(1);renderer.outputEncoding=T.LinearEncoding;renderer.toneMapping=T.NoToneMapping;renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFSoftShadowMap;renderer.shadowMap.autoUpdate=false;renderer.shadowMap.needsUpdate=true;root.append(renderer.domElement);renderer.domElement.setAttribute("aria-label","Kampung Indonesia dalam 3D real-time");
 scene.fog=new T.Fog(lin(PH[5].horizon),44,105);cam=new T.PerspectiveCamera(41,1,.2,155);hemi=new T.HemisphereLight(lin(PH[5].ambient),lin("#8c745e"),PH[5].hemi);scene.add(hemi);sun=new T.DirectionalLight(lin(PH[5].light),PH[5].sun);sun.position.set(...PH[5].angle);scene.add(sun);sun.castShadow=true;sun.shadow.mapSize.set(innerWidth<800?1024:2048,innerWidth<800?1024:2048);Object.assign(sun.shadow.camera,{left:-26,right:26,top:26,bottom:-26,near:.5,far:85});sun.shadow.bias=-.0007;sun.shadow.normalBias=.05;
 setupSky();const opt={minFilter:T.LinearFilter,magFilter:T.LinearFilter,format:T.RGBAFormat,depthBuffer:true};
 // WebGL2 multisampling; single sample target on older devices.
 RT=renderer.capabilities.isWebGL2?new T.WebGLMultisampleRenderTarget(1,1,opt):new T.WebGLRenderTarget(1,1,opt);if(renderer.capabilities.isWebGL2)RT.samples=4;state.msaa=renderer.capabilities.isWebGL2?4:0;
 glowRT=new T.WebGLRenderTarget(1,1,{...opt,depthBuffer:false});blurRT=glowRT.clone();postScene=new T.Scene();postCam=new T.OrthographicCamera(-1,1,1,-1,0,1);
 brightMat=new T.ShaderMaterial({uniforms:{src:{value:RT.texture}},vertexShader:fullVS,fragmentShader:"varying vec2 v;uniform sampler2D src;void main(){vec3 c=texture2D(src,v).rgb;gl_FragColor=vec4(c*smoothstep(.73,.98,max(c.r,max(c.g,c.b)))*smoothstep(.08,.48,c.r-c.b),1.);}",depthTest:false});
 blurMat=new T.ShaderMaterial({uniforms:{src:{value:glowRT.texture},d:{value:new T.Vector2()}},vertexShader:fullVS,fragmentShader:"varying vec2 v;uniform sampler2D src;uniform vec2 d;void main(){vec3 c=texture2D(src,v).rgb*.227027;for(int i=1;i<=4;i++){float w=i==1?.1945946:i==2?.1216216:i==3?.054054:.016216;c+=(texture2D(src,v+d*float(i)).rgb+texture2D(src,v-d*float(i)).rgb)*w;}gl_FragColor=vec4(c,1.);}",depthTest:false});
 postMat=new T.ShaderMaterial({uniforms:{src:{value:RT.texture},glow:{value:glowRT.texture},strength:{value:.24},exp:{value:1}},vertexShader:fullVS,fragmentShader:screenFS,depthTest:false,depthWrite:false});quad=new T.Mesh(new T.PlaneGeometry(2,2),postMat);quad.frustumCulled=false;postScene.add(quad);
 renderer.domElement.addEventListener("webglcontextlost",e=>{e.preventDefault();setError("Konteks WebGL berhenti. Muat ulang atau gunakan mode grafis yang lebih ringan.");ready=false;showFallback("Browser kehilangan konteks 3D.")});renderer.domElement.addEventListener("webglcontextrestored",()=>{location.reload()});
}
function pass(mat,target){quad.material=mat;renderer.setRenderTarget(target);renderer.render(postScene,postCam)}
function resize(){if(!renderer)return;let w=root.clientWidth,h=root.clientHeight;if(!w||!h)return;let desiredSamples=quality<=.55?0:quality<=.8?2:4;if(renderer.capabilities.isWebGL2&&RT.samples!==desiredSamples){RT.samples=desiredSamples;RT.dispose();state.msaa=desiredSamples}let px=quality,wr=Math.max(1,Math.round(w*px)),hr=Math.max(1,Math.round(h*px));renderer.setSize(wr,hr,false);RT.setSize(wr,hr);glowRT.setSize(Math.max(1,wr>>2),Math.max(1,hr>>2));blurRT.setSize(Math.max(1,wr>>2),Math.max(1,hr>>2));cam.aspect=w/h;
 // Fixed camera; only framing adjusts to viewport geometry. Portrait shows a broader village, not a cropped desktop frame.
 if(cam.aspect<.8){scene.fog.near=68;scene.fog.far=125;cam.fov=51;cam.position.set(4.6,20.3,48);cam.lookAt(0,7.2,-3.4)}else{scene.fog.near=44;scene.fog.far=105;cam.fov=43;cam.position.set(7.8,17.1,32.5);cam.lookAt(-1.0,3.0,-3.1)}cam.updateProjectionMatrix();state.renderSize=[wr,hr];
}
function render(){renderer.shadowMap.enabled=shadowEnabled;sun.castShadow=shadowEnabled;renderer.info.reset();renderer.setRenderTarget(RT);renderer.render(scene,cam);state.drawCalls=renderer.info.render.calls;state.triangles=renderer.info.render.triangles;
 if(bloomEnabled&&quality>.55){pass(brightMat,glowRT);blurMat.uniforms.src.value=glowRT.texture;blurMat.uniforms.d.value.set(1.2/glowRT.width,0);pass(blurMat,blurRT);blurMat.uniforms.src.value=blurRT.texture;blurMat.uniforms.d.value.set(0,1.2/glowRT.height);pass(blurMat,glowRT)}postMat.uniforms.strength.value=bloomEnabled&&quality>.55?([2,3].includes(currentPhase)?.075:.23):0;pass(postMat,null);if(state.capture){state.capture=false;state.image=renderer.domElement.toDataURL("image/webp",.86)}
}
function showFallback(s){let label=$("loading");if(!label){label=document.createElement("div");label.id="loading";root.append(label)}label.textContent=s;root.style.background="linear-gradient(150deg,#4a326c,#cf746b 60%,#57484a)";if(renderer)renderer.domElement.style.display="none";if(ASSETS.fallback){root.style.backgroundImage="linear-gradient(90deg,#181a2b45,transparent),url("+ASSETS.fallback+")";root.style.backgroundSize="cover";root.style.backgroundPosition="center";label.textContent=s+" · Pratinjau diam Maghrib."}}
const ASSETS={azan:"assets/azan.mp3",takbir:"assets/takbir.mp3",pagi:"assets/pagi.mp3",pasar:"assets/pasar.mp3",malam:"assets/malam.mp3",fallback:"assets/header08/fallback.webp"};
const aud={amb:new Audio(),azan:new Audio(ASSETS.azan),takbir:new Audio(ASSETS.takbir)};aud.amb.loop=true;aud.amb.volume=.28;aud.azan.volume=.82;aud.takbir.volume=.64;
function stopPrayer(){eidPlaying=false;aud.azan.pause();aud.azan.currentTime=0;aud.takbir.pause();aud.takbir.currentTime=0}
function playAzan(){if(!audioOn)return;window.SerambiAudio?.pauseForPrayer?.();aud.takbir.pause();aud.azan.pause();aud.azan.currentTime=0;aud.azan.play().then(()=>{state.azanCount++}).catch(()=>setError("Browser belum mengizinkan pemutaran audio."))}
let eidPlaying=false;
function updateAudio(old){if(!audioOn)return;let name=[0,6,7].includes(currentPhase)?"malam":currentPhase===4?"pasar":"pagi";if(name!==ambientName){ambientName=name;aud.amb.src=ASSETS[name];aud.amb.play().catch(()=>{})}if(isEid()){if(!eidPlaying){eidPlaying=true;window.SerambiAudio?.pauseForPrayer?.();aud.azan.pause();aud.takbir.currentTime=0;aud.takbir.play().catch(()=>{eidPlaying=false})}}else{eidPlaying=false;if(!aud.takbir.paused){aud.takbir.pause();aud.takbir.currentTime=0}}}
function setAudio(on){audioOn=on;state.sound=on;$("audio").setAttribute("aria-pressed",on);$("audio").setAttribute("aria-label",on?"Matikan suara":"Nyalakan suara");$("waves").style.display=on?"":"none";$("mute").style.display=on?"none":"";if(on){ambientName="";updateAudio();}else{aud.amb.pause();stopPrayer();ambientName=""}}
function simSource(){return simFestival?"Simulasi Idulfitri":simRamadan?"Simulasi Ramadan":"Simulasi hari biasa"}
function textUI(){let p=PH[currentPhase],ram=inRamadan(),night=isEid(),festival=dayFestival();
 const phaseName=!ram&&currentPhase===0?"Dini hari":p.name==="Ashar"?"Asar":p.name;
 $("greeting").textContent=night?"Malam Idulfitri":festival?"Idulfitri · "+phaseName:phaseName+(ram?" | Ramadan":"");
 $("title").innerHTML=night?"Malam penuh<br>syukur.":festival&&currentPhase===2?"Hari<br>kemenangan.":p.title;
 $("description").textContent=night?"Kampung menyambut malam kemenangan dengan takbir.":festival&&currentPhase===2?"Warga menyambut pagi Idulfitri, salat Id dan bersilaturahmi.":!ram&&p.normal?p.normal:p.desc;
 $("clock").textContent=fmt(simTime);$("timeOut").textContent=fmt(simTime);$("time").value=Math.floor(simTime);$("phase").textContent=phaseName;
 $("sourceStatus").textContent=source;if($("villageSource"))$("villageSource").textContent=source;
 const date=realMode?dateNow():new Date((simFestival?(night&&simTime>=phaseBounds()[5]?"2027-03-08":"2027-03-09"):simRamadan?"2027-02-15":"2026-12-30")+"T12:00:00Z");
 if($("headerDate"))$("headerDate").textContent=new Intl.DateTimeFormat("id-ID",{weekday:"short",day:"numeric",month:"short",year:"numeric",timeZone:"UTC"}).format(date);
 $("next").textContent=night?"Warga berkumpul untuk menyambut Idulfitri.":!ram&&[0,4,5,6].includes(currentPhase)?(["Aktivitas dini hari.","","","","Warga pulang dari kesibukan.","Warga menikmati makan malam.","Warga menuju masjid untuk Isya."][currentPhase]):(ram&&currentPhase===4&&simTime>=phaseBounds()[5]-20?"Warga menata hidangan dan menunggu azan.":festival&&currentPhase===2?"Warga bersilaturahmi setelah salat Id.":p.activity);
 document.querySelectorAll("[data-phase]").forEach(b=>{let v=+b.dataset.phase===currentPhase;b.classList.toggle("active",v);b.setAttribute("aria-pressed",v)});state.phase=p.name;state.schedule=source;state.ramadan=ram;state.eid=night;state.verified=verified;state.minute=simTime;
}
function setPhase(p,snap=false,play=false){let old=currentPhase;previousPhase=old;currentPhase=p;if(ready){arrange(p,snap);transition=snap?1:0;shadowDirty=true;if(snap)updateAtmosphere(0);renderer.shadowMap.needsUpdate=true}if(old===5&&p!==5&&audioOn){aud.azan.pause();aud.azan.currentTime=0}textUI();updateAudio(old);if(play&&p===5&&!isEid())playAzan()}
function rangesFor(row){if(!row)return [175,275,395,720,930,1080,1150,1320];let sub=mins(row.subuh),dh=mins(row.dzuhur),ash=mins(row.ashar),mag=mins(row.maghrib),isy=mins(row.isya);return [Math.max(0,sub-85),sub,Math.min(dh-5,sub+90),dh,ash,mag,isy,Math.min(1439,isy+135)]}
function phaseOf(m){let a=rangesFor(prayerRow);let ix=7;for(let i=0;i<a.length;i++)if(m>=a[i])ix=i;return ix}
function updateTime(m,fromUser=false){let old=simTime;simTime=(m%1440+1440)%1440;let p=phaseOf(simTime);if(p!==currentPhase){setPhase(p,fromUser,false);if(realMode&&verified&&p===5&&old<mins(prayerRow.maghrib)&&simTime-mins(prayerRow.maghrib)<3&&audioOn&&!isEid()){const key="serambi-header-azan-"+$("headerCity").value+"-"+dateKey();if(!get(key,false)){put(key,true);playAzan()}}}else{textUI();updateAudio()}}
function simMode(){realMode=false;verified=false;prayerRow=null;fetchToken++;eid=false;source=simSource();$("realtime").textContent="Waktu nyata";$("timeSpeed").value=0;rate=0}
function selectPhase(i){simMode();simFestivalNight=false;simTime=PH[i].time;source=simSource();setPhase(i,true,true);if(!window.SERAMBI_TEST)window.scrollTo({top:0,behavior:"smooth"})}
function realClock(){let now=dateNow();return now.getUTCHours()*60+now.getUTCMinutes()+now.getUTCSeconds()/60}
let scheduleDay="";
async function fetchSchedule(){let token=++fetchToken,d=dateKey(),month=d.slice(0,7),city=$("headerCity").value,key="serambi-prayer-"+city+"-"+month;let rows=get(key,[]),valid=r=>r&&r.date===d&&["subuh","dzuhur","ashar","maghrib","isya"].every((n,i,a)=>Number.isFinite(mins(r[n]))&&(!i||mins(r[n])>mins(r[a[i-1]])));let cached=Array.isArray(rows)?rows.find(valid):null;verified=!!cached;prayerRow=cached||null;source=cached?"Jadwal cache MyQuran":"Jam aktual · jadwal belum terverifikasi";scheduleDay=d;updateTime(realClock());try{let resp=await fetch("https://api.myquran.com/v2/sholat/jadwal/"+city+"/"+month.replace("-","/"),{signal:AbortSignal.timeout(8000)});if(!resp.ok)throw Error("API tidak tersedia");let result=await resp.json();let rr=result.data?.jadwal;if(!Array.isArray(rr))throw Error("Format jadwal");let row=rr.find(valid);if(!row)throw Error("Jadwal hari ini belum ada");if(token!==fetchToken||!realMode)return;prayerRow=row;verified=true;source="Jadwal aktual · MyQuran";put(key,rr);updateTime(realClock());}catch(e){if(token===fetchToken&&realMode){source=cached?"Jadwal cache MyQuran":"Jam aktual · jadwal belum terverifikasi";textUI()}}}
function toggleReal(){if(realMode){selectPhase(currentPhase);return}realMode=true;rate=0;eid=false;$("realtime").textContent="Kembali ke simulasi";$("timeSpeed").value=0;$("ramadan").value=inRamadan()?"yes":"no";source="Memuat jadwal…";prayerRow=null;verified=false;simTime=realClock();setPhase(phaseOf(simTime),true);fetchSchedule()}
function loop(now){requestAnimationFrame(loop);if(!ready)return;if(state.freeze){lastMs=now;fpsAt=now;fpsCount=0;return}let raw=lastMs?(now-lastMs)/1000:0;lastMs=now;if(document.hidden||!visible){fpsAt=now;fpsCount=0;return}let dt=clamp(raw,0,1.1);frame++;phaseAge+=dt;if(!realMode&&rate){updateTime(simTime+raw*rate/60)}if(paused)animatePeople(0);else{let steps=Math.max(1,Math.ceil(dt/.13));for(let k=0;k<steps;k++){elapsed+=dt/steps;animatePeople(dt/steps)}}updateAtmosphere(paused?Math.min(dt,.05):Math.min(dt,.35));
 try{render()}catch(e){console.error(e.stack);setError("Render terhenti: "+e.message);ready=state.ready=false;showFallback("Renderer terhenti. Silakan muat ulang.");return}
 state.frames++;if(state.frames===1)$("metrics").textContent="3D siap · "+state.active+" warga terlihat";if(!fpsAt)fpsAt=now;fpsCount++;if(now-fpsAt>1800){state.fps=fpsCount*1000/(now-fpsAt);fpsCount=0;fpsAt=now;$("metrics").textContent="3D · "+state.active+"/30 warga terlihat · "+state.fps.toFixed(1)+" fps · "+state.renderSize.join(" × ")+" · "+state.drawCalls+" draw calls · "+state.triangles.toLocaleString("id-ID")+" segitiga";if(adaptive&&now-lastFPS>2500){lastFPS=now;let q=quality;if(state.fps<8&&q>.65)q=.65;else if(state.fps<18&&q>.5)q=q>.85?.85:q>.65?.65:.5;else if(state.fps>53&&q<1.5)q=Math.min(1.5,q+.15);if(q!==quality){quality=q;resize()}}}
}
let toastTimer;function toast(msg){$("toast").textContent=msg;$("toast").classList.add("show");clearTimeout(toastTimer);toastTimer=setTimeout(()=>$("toast").classList.remove("show"),2500)}
PH.forEach((p,i)=>{let b=document.createElement("button");b.textContent=p.name==="Ashar"?"Asar":p.name;b.dataset.phase=i;b.onclick=()=>selectPhase(i);$("phases").append(b)});
$("audio").onclick=()=>setAudio(!audioOn);$("realtime").onclick=toggleReal;
$("headerCity").onchange=()=>{if($("city")){$("city").value=$("headerCity").value;$("city").dispatchEvent(new Event("change"))}else{settings.city=$("headerCity").value;if(realMode)fetchSchedule()}};
window.addEventListener("serambi-city",()=>{$("headerCity").value=settings.city;if(realMode)fetchSchedule()});
$("ramadan").onchange=()=>{simFestival=$("ramadan").value==="eid";simRamadan=$("ramadan").value==="yes";simFestivalNight=false;simMode();setPhase(currentPhase,true);textUI()};
$("time").oninput=()=>{simMode();simFestivalNight=false;updateTime(+$("time").value,true);if(ready){arrange(currentPhase,true);if(!state.freeze)updateAtmosphere(0)}};
$("quality").onchange=()=>{adaptive=$("quality").value==="auto";quality=adaptive?Math.min(1.5,devicePixelRatio):+$("quality").value;resize()};
$("pause").onclick=()=>{paused=!paused;$("pause").textContent=paused?"Lanjutkan warga":"Jeda warga";$("pause").setAttribute("aria-pressed",paused)};
$("timeSpeed").onchange=()=>{let v=+$("timeSpeed").value;if(realMode){simMode();setPhase(phaseOf(simTime),true)}rate=v;$("timeSpeed").value=v};
$("shuffle").onclick=()=>{routineSeed=Math.floor(Math.random()*1000000)+1;state.routineSeed=routineSeed;arrange(currentPhase,true);toast("Rutinitas warga diacak")};
if($("collapseTest"))$("collapseTest").onclick=()=>{document.body.classList.toggle("test-collapsed");$("collapseTest").textContent=document.body.classList.contains("test-collapsed")?"Buka kontrol uji":"Perbesar kampung";requestAnimationFrame(resize)};
$("shadow").onclick=()=>{shadowEnabled=!shadowEnabled;$("shadow").setAttribute("aria-pressed",shadowEnabled);$("shadow").textContent="Bayangan "+(shadowEnabled?"aktif":"mati");if(renderer)renderer.shadowMap.needsUpdate=true};$("bloom").onclick=()=>{bloomEnabled=!bloomEnabled;$("bloom").setAttribute("aria-pressed",bloomEnabled);$("bloom").textContent="Bloom "+(bloomEnabled?"aktif":"mati")};
$("testAzan").onclick=()=>{if(simFestival){simFestival=false;simRamadan=true;$("ramadan").value="yes"}if(!audioOn)setAudio(true);selectPhase(5)};
$("testEid").onclick=()=>{simFestival=true;simRamadan=false;$("ramadan").value="eid";selectPhase(6);if(!audioOn)setAudio(true);textUI();updateAudio();toast("Simulasi malam Idulfitri")};
$("uji").hidden=!DEV;
$("menu").onclick=()=>{let a=$("menu").getAttribute("aria-expanded")==="true";$("menu").setAttribute("aria-expanded",!a);$("navMenu").classList.toggle("open",!a)};document.addEventListener("keydown",e=>{if(e.key==="Escape"){$("navMenu").classList.remove("open");$("menu").setAttribute("aria-expanded","false")}});
window.addEventListener("scroll",()=>{$("nav").classList.toggle("scrolled",scrollY>root.clientHeight-90)},{passive:true});window.addEventListener("resize",resize);
new IntersectionObserver(entries=>{visible=entries[0].isIntersecting},{threshold:.02}).observe($("dunia"));
if(matchMedia("(prefers-reduced-motion: reduce)").matches){paused=true;$("pause").textContent="Lanjutkan aktivitas"}
if(DEV)state.debug={snap(p,m,theme="yes"){simFestival=theme==="eid";simFestivalNight=false;simRamadan=theme==="yes";realMode=false;verified=false;prayerRow=null;eid=false;simTime=m;setPhase(p,true);if(ready){animatePeople(0);render()}},step(n=1,dt=.12){for(let i=0;i<n;i++){elapsed+=dt;animatePeople(dt)}},seed(s){routineSeed=s;arrange(currentPhase,true)},render(){animatePeople(0);updateAtmosphere(0);render()},move(m){updateTime(m,false)},getActors:()=>people.map(n=>({i:n.i,goal:n.goal,route:n.route,x:n.x,z:n.z,action:n.action,active:n.active,woman:n.woman,hijab:n.hijab,exit:n.exit,exitIgnore:n.exitIgnore,stalled:n.stalled,lastMove:n.lastMove,retry:n.retry?.id}))};
textUI();
async function start(){try{setupRenderer();initMaterials();landscape();let buffer;if(window.SERAMBI_GLB){buffer=Uint8Array.from(atob(window.SERAMBI_GLB),c=>c.charCodeAt(0)).buffer}else if(location.protocol==="file:"){await new Promise((ok,fail)=>{let script=document.createElement("script");script.src="js/header07-offline.js";script.onload=ok;script.onerror=fail;document.head.append(script)});buffer=Uint8Array.from(atob(window.SERAMBI_GLB),c=>c.charCodeAt(0)).buffer}else{let response=await fetch("preview/v0.7-header/assets/rumah-master.glb");if(!response.ok)throw Error("Model tidak tersedia");buffer=await response.arrayBuffer()}new T.GLTFLoader().parse(buffer,"",g=>{state.glb=true;buildHouses(g);detailVillage();setupNavigation();batch(staticRoot);createPeople();setupGlow();setupSmoke();let p=PH[currentPhase];lightValues={sky:lin(p.sky),horizon:lin(p.horizon),sun:lin(p.light),ambient:lin(p.ambient),pow:p.sun,hemi:p.hemi,lit:p.lit,exp:p.exp};quality=window.innerWidth<800?.9:Math.min(1.5,devicePixelRatio);if(window.SERAMBI_TEST)quality=Math.min(1.1,quality);resize();arrange(currentPhase,true);ready=state.ready=true;$("loading").remove();updateAtmosphere(0);animatePeople(0);renderer.shadowMap.needsUpdate=true;requestAnimationFrame(loop);if(!DEV&&!realMode)toggleReal()},e=>{setError("Model rumah gagal dimuat: "+e);showFallback("Model 3D tidak dapat dimuat.")})}catch(e){setError("WebGL tidak tersedia: "+e.message);showFallback("Model atau WebGL tidak tersedia. Silakan muat ulang halaman.")}}
if(!DEV)toggleReal();else {document.body.classList.add("developer-preview");if(window.SERAMBI_TEST){document.body.classList.add("header-test");$("ramadan").value="yes"}}start();
// Wall-clock updates continue even when canvas is paused/offscreen or WebGL fails.
setInterval(()=>{if(realMode){if(scheduleDay!==dateKey())fetchSchedule();updateTime(realClock())}},1000);
})();
