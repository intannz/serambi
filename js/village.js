
"use strict";
const $=id=>document.getElementById(id), c=$("scene"), ctx=c.getContext("2d",{alpha:false});
if(!ctx){$("error").style.display="block";throw Error("Canvas unavailable")}
const clamp=(x,a,b)=>Math.max(a,Math.min(b,x)), mix=(a,b,t)=>a+(b-a)*t, smooth=x=>{x=clamp(x,0,1);return x*x*(3-2*x)}, rgb=(s)=>[parseInt(s.slice(1,3),16),parseInt(s.slice(3,5),16),parseInt(s.slice(5,7),16)], col=(v)=>"rgb("+v.map(n=>Math.round(clamp(n,0,255))).join(",")+")", blend=(a,b,t)=>a.map((n,i)=>mix(n,b[i],t));
let seed=12743;function rand(){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296}
const PH=[
{id:"sahur",name:"Sahur",title:"Sebelum fajar.",desc:"Dapur mulai hidup, jalan kampung masih tenang.",activity:"Warga menyiapkan sahur",sky:"#131c3c",horizon:"#66556c",light:"#8fa9d0",ambient:.53,warm:.95},
{id:"subuh",name:"Subuh",title:"Awali dengan tenang.",desc:"Warga berangkat menuju masjid saat langit mulai terang.",activity:"Warga menuju masjid",sky:"#536c9b",horizon:"#edbda0",light:"#c4b6b6",ambient:.77,warm:.67},
{id:"pagi",name:"Pagi",title:"Hari baru.",desc:"Anak-anak bermain, warung dibuka dan desa beraktivitas.",activity:"Warga beraktivitas di luar",sky:"#67add4",horizon:"#e1e4b8",light:"#fff0c7",ambient:1.05,warm:.05},
{id:"dzuhur",name:"Dzuhur",title:"Sejenak untuk kembali.",desc:"Hari terang, warga singgah ke masjid dan kembali beraktivitas.",activity:"Warga menuju masjid dan warung",sky:"#529ed2",horizon:"#d6e8d9",light:"#e5efff",ambient:1.08,warm:.0},
{id:"ashar",name:"Ashar",title:"Menjelang senja.",desc:"Lapak takjil mulai ramai. Warga berbelanja dan bersiap pulang.",activity:"Pasar takjil ramai",sky:"#7f9bb8",horizon:"#ffca85",light:"#ffd3a1",ambient:.95,warm:.2},
{id:"maghrib",name:"Maghrib",title:"Senja yang dinanti.",desc:"Lampu mulai menyala. Warga berkumpul untuk berbuka.",activity:"Warga berbuka bersama",sky:"#353152",horizon:"#f8a16c",light:"#c3b0ca",ambient:.78,warm:1},
{id:"isya",name:"Isya",title:"Malam yang hangat.",desc:"Keluarga berjalan bersama menuju masjid untuk Isya dan tarawih.",activity:"Warga ramai menuju masjid",sky:"#101d38",horizon:"#364d73",light:"#88a8d4",ambient:.54,warm:1},
{id:"malam",name:"Larut malam",title:"Desa beristirahat.",desc:"Warga pulang, warung tutup, hanya lentera dan bintang tersisa.",activity:"Warga kembali ke rumah",sky:"#10172d",horizon:"#394660",light:"#7b90c5",ambient:.43,warm:.35}
];
let schedule={subuh:285,dzuhur:720,ashar:915,maghrib:1080,isya:1155,zone:7};
try{let v=JSON.parse(localStorage.getItem("serambi-schedule-v1"));if(v&&["subuh","dzuhur","ashar","maghrib","isya"].every(k=>Number.isFinite(v[k]))&&[7,8,9].includes(v.zone))schedule=v}catch{}
function starts(){return [Math.max(0,schedule.subuh-90),schedule.subuh,Math.min(schedule.subuh+75,schedule.dzuhur-1),schedule.dzuhur,schedule.ashar,schedule.maghrib,schedule.isya,Math.min(1439,schedule.isya+120)]}
function phaseAt(m){let a=starts();for(let i=7;i>=0;i--)if(m>=a[i])return i;return 7}
const fmt=m=>String(Math.floor(m/60)).padStart(2,"0")+":"+String(Math.floor(m%60)).padStart(2,"0");
let minutes=schedule.maghrib+7, phase=phaseAt(minutes), mode="manual", auto=false, paused=false, view="cinema", density=640, speed=10, elapsed=0, last=0, lighting=null, fpsAvg=30, lastUI=0;
const faces=[], glows=[], ground=[], clouds=[], stars=[], shadowCasters=[], decorative=[];
function poly(v,color,opts={},dest=faces){const a=v[0],b=v[1],d=v[2],u=[b[0]-a[0],b[1]-a[1],b[2]-a[2]],w=[d[0]-a[0],d[1]-a[1],d[2]-a[2]],n=[u[1]*w[2]-u[2]*w[1],u[2]*w[0]-u[0]*w[2],u[0]*w[1]-u[1]*w[0]],l=Math.hypot(...n)||1;dest.push({v,c:typeof color==="string"?rgb(color):color,n:n.map(x=>x/l),...opts})}
const p=(x,y,z)=>[x,y,z];
function box(x,y,z,w,h,d,color,opts={},dest=faces){let a=x-w/2,b=x+w/2,f=z+d/2,k=z-d/2,t=y+h;let v=[p(a,y,k),p(b,y,k),p(b,y,f),p(a,y,f),p(a,t,k),p(b,t,k),p(b,t,f),p(a,t,f)];for(const ids of [[0,1,5,4],[1,2,6,5],[2,3,7,6],[3,0,4,7],[4,5,6,7]])poly(ids.map(i=>v[i]),color,opts,dest)}
function tint(c,k){let a=typeof c==="string"?rgb(c):c;return a.map(v=>clamp(v*k,0,255))}
function roof(x,y,z,w,d,h,color,dest=faces){
 let a=x-w/2,b=x+w/2,f=z+d/2,k=z-d/2;
 
 poly([p(a,y,k),p(a,y,f),p(a,y+h,z)],"#9d7a55",{},dest);
 poly([p(b,y,f),p(b,y,k),p(b,y+h,z)],"#9d7a55",{},dest);
 let rows=Math.max(3,Math.round(d/.65)),cols=Math.max(5,Math.round(w/.42));
 for(let side of [-1,1])for(let j=0;j<rows;j++){let z0=z+side*d/2*(1-j/rows),z1=z+side*d/2*(1-(j+1)/rows),y0=y+h*j/rows+.018,y1=y+h*(j+1)/rows+.018;
 for(let i=0;i<cols;i++){let x0=a+w*i/cols,x1=a+w*(i+1)/cols,g=-.007,shade=.78+rand()*.38;
 poly([p(x0+g,y0,z0),p(x1-g,y0,z0),p(x1-g,y1,z1),p(x0+g,y1,z1)],tint(color,shade),{surface:true},dest);
 if(j%2===0)poly([p(x0+g,y0+.024,z0),p(x1-g,y0+.024,z0),p(x1-g,y0+.035,z0-side*.047),p(x0+g,y0+.035,z0-side*.047)],tint(color,.72),{surface:true},dest);
 }}
 box(x,y-.10,f,w+.07,.13,.12,"#583b33",{},dest);box(x,y-.10,k,w+.07,.13,.12,"#583b33",{},dest);
 box(x,y+h-.03,z,w+.10,.13,.17,tint(color,1.12),{},dest);
}

function hip(x,y,z,w,d,h,color,dest=faces){let a=x-w/2,b=x+w/2,f=z+d/2,k=z-d/2,tw=w*.46,td=d*.46,t=y+h;let v=[p(a,y,k),p(b,y,k),p(b,y,f),p(a,y,f),p(x-tw/2,t,z-td/2),p(x+tw/2,t,z-td/2),p(x+tw/2,t,z+td/2),p(x-tw/2,t,z+td/2)];for(const ids of [[0,1,5,4],[1,2,6,5],[2,3,7,6],[3,0,4,7],[4,5,6,7]])poly(ids.map(i=>v[i]),color,{},dest)}
function hipTiles(x,y,z,w,d,h,color){let a=x-w/2,b=x+w/2,f=z+d/2,k=z-d/2,tw=w*.46,td=d*.46,t=y+h;poly([p(a,y,k),p(a,y,f),p(x-tw/2,t,z+td/2),p(x-tw/2,t,z-td/2)],color);poly([p(b,y,f),p(b,y,k),p(x+tw/2,t,z-td/2),p(x+tw/2,t,z+td/2)],color);poly([p(x-tw/2,t,z-td/2),p(x+tw/2,t,z-td/2),p(x+tw/2,t,z+td/2),p(x-tw/2,t,z+td/2)],color);let rows=5,cols=Math.max(6,Math.floor(w/.35));for(let side of [-1,1])for(let j=0;j<rows;j++){let t0=j/rows,t1=(j+1)/rows,ww0=w*(1-.54*t0),ww1=w*(1-.54*t1),zz0=z+side*d/2*(1-.54*t0),zz1=z+side*d/2*(1-.54*t1);for(let i=0;i<cols;i++){let u0=i/cols-.5,u1=(i+1)/cols-.5;poly([p(x+u0*ww0-.007,y+h*t0+.015,zz0),p(x+u1*ww0+.007,y+h*t0+.015,zz0),p(x+u1*ww1+.007,y+h*t1+.015,zz1),p(x+u0*ww1-.007,y+h*t1+.015,zz1)],tint(color,.79+rand()*.34),{surface:true})}}}
function planeRect(x,y,z,w,h,color,opts={}){poly([p(x-w/2,y,z),p(x+w/2,y,z),p(x+w/2,y+h,z),p(x-w/2,y+h,z)],color,opts)}
function arch(x,y,z,w,h,color,opts={}){let r=w/2,base=h-r,vs=[p(x-r,y,z),p(x+r,y,z),p(x+r,y+base,z)];for(let i=1;i<=8;i++){let a=i*Math.PI/8;vs.push(p(x+Math.cos(a)*r,y+base+Math.sin(a)*r,z))}vs.push(p(x-r,y,z));poly(vs,color,opts)}
function cylinder(x,y,z,r,h,color,seg=8,rt=r,dest=faces){for(let i=0;i<seg;i++){let a=i*2*Math.PI/seg,b=(i+1)*2*Math.PI/seg;poly([p(x+r*Math.cos(a),y,z+r*Math.sin(a)),p(x+r*Math.cos(b),y,z+r*Math.sin(b)),p(x+rt*Math.cos(b),y+h,z+rt*Math.sin(b)),p(x+rt*Math.cos(a),y+h,z+rt*Math.sin(a))],tint(color,.87+.18*(i%3)/2),{},dest)}}
function windowPane(x,y,z,w,h,dir=1){
 box(x,y-.07,z,w+.18,h+.14,.08,"#563d2b");planeRect(x,y,z+.055*dir,w,h,"#6d5840",{emit:true});
 for(let i=1;i<3;i++)planeRect(x-w/2+i*w/3,y,z+.075*dir,.035,h,"#563e2c");
 for(let i=1;i<3;i++)planeRect(x,y+i*h/3,z+.078*dir,w,.035,"#563e2c");
 box(x,y-.07,z+.10*dir,w+.25,.085,.13,"#866d45");
 glows.push({x,y:y+h*.5,z:z+.15*dir,r:1.1,power:.58});
}
function house(x,z,w,d,wall,roofColor){
 let h=2.55,fr=z+d/2;shadowCasters.push({x,z,w:w+.4,d:d+.4,h:3.3});
 box(x,.05,z,w,h,d,wall);box(x,.05,z,w+.2,.23,d+.2,"#716858");
 roof(x,h+.04,z,w+.72,d+.64,1.35,roofColor);
 for(let j=0;j<5;j++)for(let i=0;i<Math.floor(w/.6);i++){if(rand()<.32)planeRect(x-w/2+.32+i*.6,.11+j*.16,fr+.013,.55,.135,tint(wall,.78+rand()*.14))}
 let doorX=x-.15;box(doorX,.28,fr+.03,.88,1.94,.10,"#523a29");planeRect(doorX,.38,fr+.092,.68,1.79,"#85603a");
 for(let j=0;j<4;j++)planeRect(doorX-.25+j*.17,.38,fr+.102,.022,1.76,"#63422c");planeRect(doorX+.23,1.16,fr+.109,.07,.07,"#d9b472");
 for(let wx of [x-w*.29,x+w*.29]){windowPane(wx,1.02,fr+.02,.79,.88);box(wx,1.98,fr+.11,1.04,.10,.15,"#715136")}
 box(x,.08,fr+.63,w+.40,.20,1.30,"#8f8365");box(x,.28,fr+.63,w+.30,.065,1.27,"#b1a286");
 box(x,.05,fr+1.42,1.6,.14,.46,"#b4a48b");
 roof(x,2.30,fr+.55,w+.55,1.50,.43,"#82503c");
 for(let dx of [-w*.42,w*.42]){box(x+dx,.28,fr+1.10,.17,2.07,.17,"#68462d");box(x+dx,.29,fr+1.10,.28,.16,.28,"#806b4b")}
 for(let dx of [-w*.42,w*.42]){box(x+dx*.7,.73,fr+1.14,.96,.1,.1,"#885f38");for(let j=0;j<3;j++)box(x+dx*.7-.32+j*.32,.29,fr+1.14,.06,.48,.06,"#785535")}
 for(let side of [-1,1]){let edge=x+side*w/2;
   for(let dz of [-.93,.75]){box(edge+side*.05,1.00,z+dz,.10,.92,.88,"#5a3d2e");box(edge+side*.11,1.07,z+dz,.045,.77,.72,"#6d5741",{emit:true});for(let a of [-.17,.17])box(edge+side*.15,1.07,z+dz+a,.033,.77,.033,"#523b29");box(edge+side*.15,1.43,z+dz,.035,.035,.72,"#523b29");glows.push({x:edge+side*.15,y:1.43,z:z+dz,r:1.0,power:.49})}
   for(let dz of [-d*.45,d*.45])box(edge,.18,z+dz,.13,2.37,.14,"#73533b");
   for(let j=0;j<4;j++)box(edge+side*.013,.45+j*.45,z,.025,.026,d-.10,tint(wall,.73));
 }
 for(let dx of [-w*.40,w*.42]){cylinder(x+dx,.32,fr+1.02,.26,.29,"#a25f40",7,.34);for(let j=0;j<4;j++){let ax=rand()*.4-.2,az=rand()*.4-.2;hip(x+dx+ax,.62,fr+1.02+az,.3,.3,.35,"#5c794c")}}
 return {x:doorX,z:fr+1.65};
}

function tree(x,z,s=1,palm=false){shadowCasters.push({x,z,w:.9*s,d:.9*s,h:3.4*s});cylinder(x,0,z,.19*s,2.8*s,"#6d4c34",6,.12*s);if(palm){for(let i=0;i<7;i++){let a=i*Math.PI*2/7,dx=Math.cos(a),dz=Math.sin(a),px=-dz,pz=dx;
 for(let j=0;j<4;j++){let t=j/4,u=(j+1)/4,yy=2.85*s+Math.sin(t*Math.PI)*.38*s-.42*s*t*t,yy1=2.85*s+Math.sin(u*Math.PI)*.38*s-.42*s*u*u,ww=(1-t)*.36*s,ww1=(1-u)*.36*s;poly([p(x+dx*t*2*s+px*ww,yy,z+dz*t*2*s+pz*ww),p(x+dx*t*2*s-px*ww,yy,z+dz*t*2*s-pz*ww),p(x+dx*u*2*s-px*ww1,yy1,z+dz*u*2*s-pz*ww1),p(x+dx*u*2*s+px*ww1,yy1,z+dz*u*2*s+pz*ww1)],i%2?"#42704b":"#668249")}
 }}else for(let k=0;k<12;k++){let a=k*2.39,r=k?(.24+rand()*.9)*s:0;let xx=x+Math.cos(a)*r,zz=z+Math.sin(a)*r;hip(xx,(2.05+rand()*.74)*s,zz,(.8+rand()*.85)*s,(.75+rand()*.8)*s,(.48+rand()*.66)*s,["#385b37","#466c3e","#5d804b","#809453"][k%4]);}
}

function lamp(x,z){box(x,0,z,.14,3,.14,"#574635");box(x+.29,2.85,z,.65,.12,.12,"#574635");box(x+.55,2.35,z,.35,.46,.35,"#e9a84f",{emit:true});hip(x+.55,2.81,z,.48,.48,.17,"#643d2b");box(x+.55,2.29,z,.45,.08,.45,"#643d2b");glows.push({x:x+.55,y:2.6,z,r:2.2,power:1})}
function table(x,z){box(x,.98,z,1.9,.14,1.15,"#74523d");for(let dx of [-.78,.78])for(let dz of [-.43,.43])box(x+dx,0,z+dz,.13,1,.13,"#4e392b");for(let i=0;i<4;i++){let xx=x-.65+i*.42;box(xx,1.12,z,.29,.05,.26,"#dbd6aa");box(xx,1.17,z,.16,.07,.14,i%2?"#ae6d33":"#d39d42");box(xx,1.12,z+.33,.11,.24,.11,"#ad7541")}for(let dz of [-.95,.95]){box(x,.46,z+dz,1.7,.12,.35,"#79543a");for(let dx of [-.65,.65])box(x+dx,.02,z+dz,.12,.48,.12,"#594334")}}
function stall(x,z,i){box(x,0,z,1.7,.12,1.25,"#686650");box(x,.12,z,1.5,.69,.83,"#af8051");box(x,.81,z,1.8,.13,1.02,"#dab574");for(let dx of [-.79,.79])for(let dz of [-.50,.50])box(x+dx,.1,z+dz,.08,1.9,.08,"#574339");roof(x,1.98,z,1.95,1.4,.35,i%2?"#b46c4f":"#668052");for(let j=0;j<4;j++)box(x-.55+j*.34,.96,z+.07,.22,.12,.22,j%2?"#b15f3b":"#d3b857")}
function mosque(x,z){shadowCasters.push({x,z,w:7.3,d:6.4,h:6.5});
 box(x,.0,z,7.7,.23,6.65,"#8a8067");box(x,.23,z,7.3,.21,6.25,"#c0b497");box(x,.44,z,6.3,3.25,5.3,"#d6c9a7");
 let f=z+2.65;
 for(let k=-2;k<=2;k++){let xx=x+k*1.16;arch(xx,.58,f+.036,.98,2.8,"#755c3f");arch(xx,.70,f+.052,.80,2.54,"#c7954d",{emit:true});for(let j=0;j<3;j++)planeRect(xx-.24+j*.24,.73,f+.065,.035,1.82,"#80613b");for(let j=0;j<4;j++)planeRect(xx,1.00+j*.43,f+.07,.76,.034,"#80613b");
 glows.push({x:xx,y:1.65,z:f+.3,r:2.5,power:.95});cylinder(xx+.57,.46,f+.45,.12,2.95,"#e5d4af",6,.12);box(xx+.57,.46,f+.45,.28,.19,.28,"#b6a888");box(xx+.57,3.25,f+.45,.32,.15,.32,"#ad9d78");}
 for(let side of [-1,1])for(let zz of [-1.7,0,1.7]){let edge=x+side*3.16;box(edge+side*.025,.95,z+zz,.065,1.97,.88,"#806647");box(edge+side*.065,1.08,z+zz,.045,1.71,.73,"#c2a06b",{emit:true});for(let d of [-.21,0,.21])box(edge+side*.1,1.08,z+zz+d,.02,1.71,.04,"#765739")}
 box(x,3.43,z,6.8,.23,5.86,"#a99068");box(x,3.66,z,7.2,.15,6.2,"#e1c7a0");
 hipTiles(x,3.81,z,7.45,6.4,1.22,"#225a4f");
 let mid=5.03;box(x,mid,z,3.35,.56,2.96,"#c6b98d");for(let i=0;i<9;i++){planeRect(x-1.40+i*.35,mid+.10,z+1.493,.19,.33,"#ad8a4d",{emit:true})}glows.push({x,y:mid+.3,z:z+1.55,r:1.5,power:.7});
 box(x,mid+.56,z,3.68,.15,3.3,"#a78d65");hipTiles(x,mid+.71,z,4.05,3.6,.97,"#286452");box(x,6.71,z,.65,.16,.59,"#bca057");cylinder(x,6.86,z,.13,.57,"#d4aa52",8,.07);
 // ornamental crescent in vertical plane
 let cres=[];for(let i=0;i<=12;i++){let a= -.92*Math.PI+i*1.84*Math.PI/12;cres.push(p(x+Math.cos(a)*.27,7.58+Math.sin(a)*.27,z+.025))}for(let i=12;i>=0;i--){let a=-.92*Math.PI+i*1.84*Math.PI/12;cres.push(p(x+.10+Math.cos(a)*.225,7.58+Math.sin(a)*.225,z+.026))}poly(cres,"#f1c971");
 let tx=x+4.15,tz=z-.8;cylinder(tx,.06,tz,.73,5.5,"#c2b99c",8,.59);for(let yy of [.32,1.35,3.3,5.0])cylinder(tx,yy,tz,.82,.14,"#99906f",8,.82);cylinder(tx,5.5,tz,.95,.23,"#b6ab8e",8,.95);
 for(let i=0;i<8;i++){let a=i*Math.PI/4;cylinder(tx+Math.cos(a)*.72,5.72,tz+Math.sin(a)*.72,.085,.86,"#bdac84",5,.08)}
 cylinder(tx,5.77,tz,.62,.80,"#c3a05a",8,.62);glows.push({x:tx,y:6.12,z:tz,r:1.9,power:.9});cylinder(tx,6.57,tz,.94,.23,"#c0ac83",8,.94);cylinder(tx,6.80,tz,.96,1.06,"#23564d",8,.09);cylinder(tx,7.86,tz,.13,.52,"#dab85b",8,.07);
 for(let i=0;i<4;i++)box(x,.10*i,f+1.02-i*.21,6.8,.10,1.7-i*.36,"#baac8f");
 // low courtyard walls and gate
 for(let s of [-1,1]){box(x+s*3.5,.04,f+1.65,1.06,.57,.16,"#a29a7e");box(x+s*3.5,.60,f+1.65,1.18,.10,.22,"#a98e68")}
}

const homes=[];function build(){for(let x=-24;x<=24;x+=2)for(let z=-48;z<30;z+=2){let road=Math.abs(x)<4|| (z>-3&&z<1);let shade=road?["#9c9b8b","#918d7e","#aaa18d"]:["#61784b","#637a4a","#6e8250","#5b7349"];poly([p(x-1,-.025,z-1),p(x+1,-.025,z-1),p(x+1,-.025,z+1),p(x-1,-.025,z+1)],shade[Math.floor(rand()*shade.length)],{},ground)}
for(let z=-26;z<22;z+=.8){for(let x=-3.6;x<3.5;x+=.88){let xx=x+(Math.round(z/.8)%2)*.23;let cc=["#9a9383","#a59b89","#918d80","#a99f8e"][Math.floor(rand()*4)];poly([p(xx,.009,z),p(xx+.83,.009,z),p(xx+.83,.009,z+.74),p(xx,.009,z+.74)],cc,{},ground)}}
for(let z=-25;z<23;z+=1.5){for(let x of [-4.15,4.15]){box(x,0,z,.34,.12,1.46,"#c0ac87",{},ground);}}
for(let side of [-1,1])for(let k=0;k<4;k++){let z=9-k*8.4;if(side===1&&(k===0||k>=2))continue;let x=side*((side===1?12.5:8.4)+rand()*1);homes.push(house(x,z,4.6,3.6,["#baa385","#b9916c","#b8ad8d","#a6987c"][k%4],["#8e5140","#a45e43","#815144"][k%3]));tree(x+side*3.3,z-1.5,1.25,k%2===1);for(let j=0;j<5;j++)hip(x+side*2.4+rand(),.02,z+2+rand(),.45,.5,.45,"#547442")}
mosque(7.4,-10.8);for(let z of [12,3,-5,-13,-23]){lamp(-4.1,z);if(z!==-13)lamp(4,z-2)}
for(let i=0;i<5;i++)stall(-5.1,-3-i*1.8,i);
stall(-5.15,7.1,2);stall(-5.15,4.7,3);
for(let i=0;i<3;i++){let x=-11+i*7.3;house(x,-28-i%2*4,4.1,3.3,["#a9987a","#c1ac8e","#b39a78"][i],"#825845");tree(x+2.7,-29-i%2*4,1.0,true)}
tree(-7.7,13.8,1.37,true);tree(-12.4,11.3,1.38,false);
for(let i=0;i<5;i++){let z=15-i*.72;let x=10.7+Math.sin(i)*.35;tree(x,z, .56+i*.06,false)}

for(let i=0;i<5;i++)table(5.2+(i%2)*2.8,13.3-Math.floor(i/2)*3.1);
for(let side of [-1,1])for(let k=0;k<10;k++)tree(side*(13+rand()*9),-32+rand()*55,.9+rand()*.8,k%3===0);
for(let i=0;i<38;i++){let x=(rand()>.5?1:-1)*(4.3+rand()*1.2),z=-28+rand()*50;hip(x,.02,z,.5+rand()*.5,.55,.36,"#527c44")}
for(let zz of [8,-1,-7,-16]){for(let i=0;i<12;i++){let x=-4.1+i*.74,y=3.15-Math.sin(i/11*Math.PI)*.52;if(i<11){let y2=3.15-Math.sin((i+1)/11*Math.PI)*.52;poly([p(x,y,zz),p(x+.74,y2,zz),p(x+.74,y2+.018,zz),p(x,y+.018,zz)],"#473c35")}if(i%2===0){box(x,y-.19,zz,.13,.19,.13,"#e7b873",{emit:true});glows.push({x,y:y-.10,z:zz,r:.86,power:.62})}}}
for(let z=6;z<17;z+=.62){box(9.9,0,z,.13,.74,.13,"#77543c");box(9.9,.54,z,.08,.09,.68,"#8b6747")}
for(let z=4;z<16;z+=.65){box(-11.9,0,z,.13,.65,.13,"#70543c");box(-11.9,.47,z,.08,.08,.69,"#8b6747")}
for(let i=0;i<100;i++){let side=rand()<.5?-1:1;let x=side*(4.65+rand()*1.4),z=-24+rand()*43;if(x>0&&z>3)continue;let c=["#506d43","#71884d","#a39758"][i%3];poly([p(x,0,z-.10),p(x+.10,.22+rand()*.23,z),p(x+.24,0,z+.08)],c)}
for(let i=0;i<8;i++){let x=-4.9,z=8-i*4;box(x,0,z,.46,.37,.46,"#946645");hip(x,.36,z,.65,.66,.36,"#5b7a48")}

for(let i=0;i<100;i++)stars.push([rand(),rand()*.48,rand()]);for(let i=0;i<16;i++)clouds.push([rand(),rand()*.33+.04,.05+rand()*.14,rand()]);
}
build();
const people=[], shirts=["#e3d9bc","#c8c6b3","#b18d72","#d1bca4","#789587","#a87b77","#7991a3"], skirts=["#594b3f","#756443","#484c52","#807052","#4a665b"], skin=["#d8aa79","#be8b61","#a77352","#e2b889"];
for(let i=0;i<32;i++){let h=homes[i%homes.length],child=i%5===0;people.push({i,h,x:h.x,z:h.z,yaw:0,scale:child?.72:(.91+rand()*.14),shirt:shirts[i%shirts.length],bottom:skirts[i%skirts.length],skin:skin[i%skin.length],woman:i%3===1,speed:1.15+rand()*.6,route:[],target:null,hidden:false,walk:0,delay:0,seated:false,activity:""})}
function waypoint(a,x,z){a.push({x,z})}
function pathTo(n,x,z){let a=[],lane= n.x<0?-2.3:2.3; if(Math.abs(n.x)>3.2)waypoint(a,lane,n.z);waypoint(a,x<0?-2.3:2.3,z);waypoint(a,x,z);return a.filter(q=>Math.hypot(q.x-n.x,q.z-n.z)>.08)}
function destination(n,ph){let i=n.i,h=n.h;
if(ph===0)return i%4===0?{x:h.x,z:h.z,act:"sahur"}:{x:h.x,z:h.z-.6,inside:true,act:"rumah"};
if(ph===1||ph===6){if(ph===1&&i%3===0)return {x:h.x,z:h.z-.6,inside:true,act:"rumah"};return {x:5.4+(i%6)*.64,z:-5+Math.floor(i/6)*.58,act:"masjid"}}
if(ph===2)return i%4===0?{x:-5.1,z:-3-(i%5)*1.8,act:"warung"}:{x:(i%2?1:-1)*(1.2+(i%3)*.4),z:-17+(i*3.1)%31,act:"keliling"};
if(ph===3)return i%3===0?{x:5.5+i%5*.6,z:-5+i%3*.5,act:"masjid"}:{x:(i%2?1:-1)*2,z:-15+(i*2.2)%26,act:"keliling"};
if(ph===4)return i%5===0?{x:h.x,z:h.z,act:"pulang"}:{x:-3.9-(i%2)*.7,z:-2-(i%5)*1.8+(Math.floor(i/5)%3)*.4,act:"takjil"};
if(ph===5){if(i<20){let j=Math.floor(i/4),x=5.2+(j%2)*2.8,z=13.3-Math.floor(j/2)*3.1;return {x:x+(i%2?-.5:.5),z:z+(i%4<2?.95:-.95),seat:true,act:"buka"}}return {x:h.x+(i%2)*.4,z:h.z,act:"pulang"}}
return i%10===0?{x:(i%2?1:-1)*2,z:-12+(i%5)*2,act:"keliling"}:{x:h.x,z:h.z-.6,inside:true,act:"rumah"}}
function assign(ph,initial=false){people.forEach(n=>{let d=destination(n,ph);n.target=d;n.hidden=false;n.seated=false;n.delay=initial?0:(n.i%8)*.28+rand()*.7;n.route=pathTo(n,d.x,d.z);n.activity=d.act;if(initial){n.x=d.x;n.z=d.z;n.route=[];n.hidden=!!d.inside;n.seated=!!d.seat;n.yaw=d.seat?(d.z>13.3-Math.floor(Math.floor(n.i/4)/2)*3.1?Math.PI:0):rand()*6.28;if(!d.inside&&!d.seat&&n.i%2===0){n.x=clamp(n.x*.4,-2.5,2.5);n.z+=2.5;n.route=pathTo(n,d.x,d.z)}}})}
assign(phase,true);
function updateNPC(dt){if(paused)return;for(let n of people){if(n.delay>0){n.delay-=dt;continue}if(n.route.length){let q=n.route[0],dx=q.x-n.x,dz=q.z-n.z,len=Math.hypot(dx,dz),step=n.speed*dt;if(len<=step+.01){n.x=q.x;n.z=q.z;n.route.shift();if(!n.route.length){n.hidden=!!n.target.inside;n.seated=!!n.target.seat;if(n.seated)n.yaw=n.i%4<2?Math.PI:0}}else{n.x+=dx/len*step;n.z+=dz/len*step;{let aim=Math.atan2(dx,dz),diff=Math.atan2(Math.sin(aim-n.yaw),Math.cos(aim-n.yaw));n.yaw+=diff*Math.min(1,dt*8)}n.walk+=dt*8.2}}else if(!n.hidden&&!n.seated&&n.activity==="keliling"&&rand()<dt*.12){let d={x:(n.i%2?1:-1)*(1.1+rand()),z:-13+rand()*27,act:"keliling"};n.target=d;n.route=pathTo(n,d.x,d.z)} }}
function person(n,dest){if(n.hidden)return;
 let s=n.scale,x=n.x,z=n.z,lightSample=nearGlow({v:[[x,.8,z]]},true),yaw=n.yaw,cos=Math.cos(yaw),sin=Math.sin(yaw),walking=n.route.length>0&&n.delay<=0,t=n.walk,bob=walking?Math.abs(Math.sin(t))*.026:0,seat=n.seated;
 function mesh(tmp,rot=0,pivot=[0,0,0]){let co=Math.cos(rot),si=Math.sin(rot);for(let f of tmp){f.v=f.v.map(v=>{let a=v[1]-pivot[1],b=v[2]-pivot[2],yy=pivot[1]+a*co-b*si,zz=pivot[2]+a*si+b*co;return [x+(v[0]*cos+zz*sin)*s,yy*s,z+(-v[0]*sin+zz*cos)*s]});let a=f.n,ny=a[1]*co-a[2]*si,nz=a[1]*si+a[2]*co;f.n=[a[0]*cos+nz*sin,ny,-a[0]*sin+nz*cos];f.gl=lightSample;dest.push(f)}}
 function part(lx,ly,lz,w,h,d,c,rot=0,piv){let tmp=[];box(lx,ly,lz,w,h,d,c,{},tmp);mesh(tmp,rot,piv)}
 function head(lx,ly,lz,w,h,d,color){let tmp=[];let va=[],vb=[];for(let i=0;i<8;i++){let a=i*Math.PI/4+Math.PI/8;va.push(p(lx+Math.cos(a)*w*.55,ly,lz+Math.sin(a)*d*.55));vb.push(p(lx+Math.cos(a)*w*.55,ly+h,lz+Math.sin(a)*d*.55))}for(let i=0;i<8;i++)poly([va[i],va[(i+1)%8],vb[(i+1)%8],vb[i]],color,{},tmp);poly(vb,color,{},tmp);mesh(tmp)}
 let hipY=seat?.52:.57+bob,headY=seat?1.06:1.18+bob;
 if(Math.hypot(x-C[0],z-C[2])>19){
 let st=walking?Math.sin(t)*.12:0;part(-.13,.04,st,.21,.51,.24,n.bottom);part(.13,.04,-st,.21,.51,.24,n.bottom);part(0,hipY,0,.49,.58,.32,n.shirt);part(-.31,hipY+.08,-st,.14,.44,.18,n.shirt);part(.31,hipY+.08,st,.14,.44,.18,n.shirt);part(0,headY,0,.41,.39,.39,n.skin);part(0,headY+.30,0,.45,.16,.42,n.woman?"#a88776":"#373938");if(n.woman)part(0,headY-.04,-.15,.41,.37,.16,"#a88776");return;
 }

 if(seat){for(let side of [-1,1]){part(side*.135,.43,.18,.20,.18,.48,n.bottom);part(side*.135,.03,.37,.19,.43,.19,n.bottom);part(side*.135,.015,.42,.20,.08,.30,"#34332e")}}
 else for(let side of [-1,1]){let swing=walking?Math.sin(t)*.43*side:0,pivot=[0,hipY,0];part(side*.13,.07+bob,0,.21,.51,.25,n.bottom,swing,pivot);part(side*.13,.015+bob,.055,.22,.09,.33,"#44362c",swing,pivot)}
 part(0,hipY,0,.49,.57,.32,n.shirt);
 part(0,hipY+.055,.165,.43,.045,.024,tint(n.shirt,.68));
 if(!n.woman&&n.i%3===0){part(0,hipY+.06,.174,.34,.40,.019,tint(n.bottom,.92));for(let k=0;k<3;k++)part(-.11+k*.11,hipY+.06,.186,.024,.40,.01,tint(n.bottom,1.32));}
 for(let side of [-1,1]){let move=seat?(-.7-.22*Math.sin(elapsed*2+n.i*1.8)*side):walking?-Math.sin(t)*.46*side:Math.sin(elapsed*.4+n.i)*.07;let pv=[side*.32,hipY+.53,0];part(side*.31,hipY+.14,0,.16,.42,.18,n.shirt,move,pv);part(side*.31,hipY+.05,0,.14,.14,.17,n.skin,move,pv)}
 head(0,headY,0,.43,.39,.40,n.skin);part(0,headY+.14,.205,.072,.063,.040,tint(n.skin,.90));
 for(let side of [-1,1]){part(side*.10,headY+.23,.197,.044,.042,.019,"#43382d");part(side*.10,headY+.27,.199,.058,.025,.018,"#664938")};part(0,headY+.10,.205,.10,.019,.015,"#8b5d45");
 if(n.woman){let scarf=["#af7868","#657a72","#dbaf87","#846c85","#b2a98b"][n.i%5];head(0,headY+.29,-.015,.48,.19,.46,scarf);part(0,headY-.07,-.13,.43,.35,.24,scarf);for(let side of [-1,1])part(side*.22,headY-.03,0,.09,.39,.39,scarf);part(0,headY-.10,.12,.35,.12,.19,scarf)}
 else{let cap=n.i%4===0?"#efe4cf":"#35383a";head(0,headY+.32,0,.46,.18,.44,cap);part(0,headY+.385,.210,.31,.02,.02,tint(cap,1.22))}
 if(n.activity==="pulang"&&walking){part(.38,.45,.08,.24,.24,.28,"#b58c52");part(.38,.66,.08,.15,.07,.04,"#e1c58d")}
}

let W=640,H=360,F=450,C=[0,5,22],R=[1,0,0],U=[0,1,0],D=[0,0,-1];function norm(v){let l=Math.hypot(...v)||1;return v.map(x=>x/l)}function cross(a,b){return [a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]]}function dot(a,b){return a[0]*b[0]+a[1]*b[1]+a[2]*b[2]}
function camera(){let sw=view==="cinema"?Math.sin(elapsed*.075)*.85:0;C=view==="wide"?[-3,12,29]:[.55+sw,4.1,21.8];let target=view==="wide"?[0,0,-6]:[2.6,2.4,-9];D=norm(target.map((v,i)=>v-C[i]));R=norm(cross(D,[0,1,0]));U=cross(R,D);F=H*(view==="wide"?.94:1.20)}
function project(v){let q=v.map((x,i)=>x-C[i]),z=dot(q,D);return [W/2+dot(q,R)*F/Math.max(z,.15),H*.49-dot(q,U)*F/Math.max(z,.15),z]}
function resize(){let w=c.clientWidth,h=c.clientHeight;W=density;H=Math.round(W*h/w);if(H>density*1.1){H=Math.round(density*1.1);W=Math.round(H*w/h)}c.width=W;c.height=H;ctx.imageSmoothingEnabled=false}
function drawFace(f,light){let pts=f.v.map(project);if(pts.some(q=>q[2]<.18))return null;if(pts.every(q=>q[0]<-20)||pts.every(q=>q[0]>W+20)||pts.every(q=>q[1]<-20)||pts.every(q=>q[1]>H+20))return null;return {f,pts,z:pts.reduce((a,q)=>a+q[2],0)/pts.length}}
function nearGlow(f,dynamic=false){if(!dynamic&&f.gl!==undefined)return f.gl;let n=f.v.length,x=0,y=0,z=0;for(let v of f.v){x+=v[0];y+=v[1];z+=v[2]}x/=n;y/=n;z/=n;let a=0;for(let g of glows){let d2=(g.x-x)**2+(g.y-y)**2+(g.z-z)**2;let r=g.r*2.5;if(d2<r*r){let fall=1-Math.sqrt(d2)/r;a+=fall*fall*g.power}}return f.gl=clamp(a,0,1.4)}
function fillFace(q,L,out=ctx){let {f,pts}=q,normal=f.n,sx=L.sx,sy=L.sy,sz=.22;
 let sun=Math.abs(normal[0]*sx+normal[1]*sy+normal[2]*sz),shade=(.66+.38*sun)*L.ambient;
 let local=nearGlow(f)*L.warm*.62, color=f.c.map((v,i)=>v*shade*mix(1,L.light[i]/255,.55)+local*[82,47,17][i]*(.45+v/310));
 if(f.emit){let flicker=1-.035*Math.sin(elapsed*1.8+f.v[0][0]*1.4);color=blend(color,[255,194,94],clamp(L.warm*.94*flicker,0,1))}
 let fog=clamp((q.z-22)/67,0,.42);color=blend(color,L.horizon,fog*.53);
 out.fillStyle=col(color);out.beginPath();out.moveTo(Math.round(pts[0][0]),Math.round(pts[0][1]));for(let i=1;i<pts.length;i++)out.lineTo(Math.round(pts[i][0]),Math.round(pts[i][1]));out.closePath();out.fill()}

function targetLight(){let a=starts(),idx=phaseAt(minutes),p1=PH[idx],next=(idx+1)%8;let b=idx===7?(minutes<a[0]?a[0]:1440+a[0]):a[next],remain=b-minutes;if(remain<0)remain+=1440;let t=smooth(1-remain/23),p2=PH[next];return {sky:blend(rgb(p1.sky),rgb(p2.sky),t),horizon:blend(rgb(p1.horizon),rgb(p2.horizon),t),light:blend(rgb(p1.light),rgb(p2.light),t),ambient:mix(p1.ambient,p2.ambient,t),warm:mix(p1.warm,p2.warm,t)}}
function sky(L){let gr=ctx.createLinearGradient(0,0,0,H*.67);gr.addColorStop(0,col(L.sky));gr.addColorStop(1,col(L.horizon));ctx.fillStyle=gr;ctx.fillRect(0,0,W,H);let glow=ctx.createRadialGradient(W*.6,H*.45,0,W*.6,H*.45,W*.62);glow.addColorStop(0,"rgba(255,147,72,"+(L.warm*.26)+")");glow.addColorStop(1,"rgba(255,147,72,0)");ctx.fillStyle=glow;ctx.fillRect(0,0,W,H);let night=clamp((.79-L.ambient)*3,0,1);for(let [x,y,r] of stars){ctx.globalAlpha=night*(.35+r*.65);ctx.fillStyle="#ffe9c5";ctx.fillRect(Math.floor(x*W),Math.floor(y*H),r>.8?2:1,1)}ctx.globalAlpha=1;
let sunX=W*(.12+.76*clamp((minutes-340)/760,0,1)),sunY=H*(.51-.37*Math.sin(clamp((minutes-350)/730,0,1)*Math.PI));if(minutes>350&&minutes<1080){ctx.fillStyle=col(blend(L.horizon,[255,238,172],.8));ctx.beginPath();ctx.arc(sunX,sunY,H*.048,0,Math.PI*2);ctx.fill()}else if(phase===6||phase===7){ctx.fillStyle="#f2dcb6";ctx.beginPath();ctx.arc(W*.78,H*.14,H*.034,0,Math.PI*2);ctx.fill();ctx.fillStyle=col(L.sky);ctx.beginPath();ctx.arc(W*.78+H*.014,H*.14-H*.008,H*.031,0,Math.PI*2);ctx.fill()}
for(let [x,y,w,r] of clouds){let xx=((x+elapsed*.002*(r+.4))%1.4-.2)*W,yy=y*H;ctx.fillStyle=col(blend(L.horizon,L.sky,.4+r*.35));ctx.globalAlpha=.33;ctx.fillRect(Math.round(xx),Math.round(yy),w*W,3+r*5);ctx.fillRect(Math.round(xx+w*W*.14),Math.round(yy-3-r*4),w*W*.68,4+r*5)}ctx.globalAlpha=1;
for(let j=0;j<3;j++){ctx.fillStyle=col(blend(L.horizon,[41,64,59],.30+j*.19));ctx.beginPath();ctx.moveTo(0,H);for(let i=0;i<=W;i+=6){let y=H*(.45+j*.055)+Math.sin(i/W*12+j*2)*H*.045+Math.sin(i/W*29+j)*H*.021+Math.sin(i/W*47+j*3)*H*.009+Math.sin(i/W*71+j)*H*.004;ctx.lineTo(i,y)}ctx.lineTo(W,H);ctx.fill()}}
let cacheKey="",cacheTime=-100,cacheLighting=null,groundLayer=null,layers=[];
const DEPTH_SLICES=12,SLICE_SIZE=5.1;
function layerCanvas(){let ca=document.createElement("canvas");ca.width=W;ca.height=H;let out=ca.getContext("2d");out.imageSmoothingEnabled=false;return {ca,out}}
const bin=z=>clamp(Math.floor(z/SLICE_SIZE),0,DEPTH_SLICES-1);
function refreshScene(L){
 camera();if(!groundLayer||groundLayer.ca.width!==W||groundLayer.ca.height!==H){groundLayer=layerCanvas();layers=Array.from({length:DEPTH_SLICES},layerCanvas)}
 let out=groundLayer.out;out.clearRect(0,0,W,H);
 let gd=ground.map(f=>drawFace(f,L)).filter(Boolean).sort((a,b)=>b.z-a.z);for(let q of gd)fillFace(q,L,out);
 // low-cost perspective ground shadows and contact darkening
 let a=clamp((minutes-schedule.subuh)/(schedule.maghrib-schedule.subuh),0,1)*Math.PI,sl=Math.cos(a)*.65,sz=.18+(.8-Math.sin(a)*.75);
 out.fillStyle="#222838";
 for(let o of shadowCasters){let pts=[[o.x-o.w/2,.022,o.z-o.d/2],[o.x+o.w/2,.022,o.z-o.d/2],[o.x+o.w/2+sl*o.h,.022,o.z+o.d/2+sz*o.h],[o.x-o.w/2+sl*o.h,.022,o.z+o.d/2+sz*o.h]].map(project);if(pts.some(q=>q[2]<.2))continue;out.globalAlpha=.09+L.ambient*.11;out.beginPath();for(let i=0;i<pts.length;i++){let q=pts[i];if(i===0)out.moveTo(q[0],q[1]);else out.lineTo(q[0],q[1])}out.closePath();out.fill()}
 out.globalAlpha=1;
 if(L.warm>.12){out.globalCompositeOperation="screen";for(let g of glows.filter(a=>a.r>1.8)){let q=project([g.x,0.025,g.z]);if(q[2]<.3)continue;let rad=Math.min(95,1.7*F/q[2]);let yscale=.35;out.save();out.translate(q[0],q[1]);out.scale(1,yscale);let light=out.createRadialGradient(0,0,0,0,0,rad);light.addColorStop(0,"rgba(238,157,64,"+(L.warm*.23*g.power)+")");light.addColorStop(1,"rgba(238,157,64,0)");out.fillStyle=light;out.fillRect(-rad,-rad,rad*2,rad*2);out.restore()}out.globalCompositeOperation="source-over"}

 for(let l of layers)l.out.clearRect(0,0,W,H);
 let fx=faces.map(f=>drawFace(f,L)).filter(Boolean).sort((a,b)=>b.z-a.z);for(let q of fx)fillFace(q,L,layers[bin(q.z)].out);
}
function draw(dt){let T=targetLight();if(!lighting)lighting=T;let k=1-Math.exp(-dt*2.8);for(let key of ["sky","horizon","light"])lighting[key]=blend(lighting[key],T[key],k);for(let key of ["warm","ambient"])lighting[key]=mix(lighting[key],T[key],k);let L=lighting;
 let angle=clamp((minutes-schedule.subuh)/(schedule.maghrib-schedule.subuh),0,1)*Math.PI;L.sx=Math.cos(angle)*.85;L.sy=.40+Math.sin(angle)*.6;
 let key=view+":"+W+":"+H+":"+phase,delta=cacheLighting?Math.abs(L.warm-cacheLighting.warm)+Math.abs(L.ambient-cacheLighting.ambient)+Math.abs(L.sx-cacheLighting.sx):10;
 if(!groundLayer||cacheKey!==key||(elapsed-cacheTime>.25&&(delta>.035||view==="cinema"&&elapsed-cacheTime>1.5))){refreshScene(L);cacheKey=key;cacheTime=elapsed;cacheLighting={warm:L.warm,ambient:L.ambient,sx:L.sx};}
 sky(L);ctx.fillStyle=col(blend([96,117,73],L.light,.25).map(n=>n*L.ambient));ctx.fillRect(0,H*.58,W,H*.42);ctx.drawImage(groundLayer.ca,0,0);
for(let n of people){if(n.hidden)continue;let q=project([n.x,.022,n.z]);if(q[2]<.2)continue;let sz=F/q[2]*.39*n.scale;ctx.globalAlpha=.23+L.ambient*.13;ctx.fillStyle="#20282a";ctx.beginPath();ctx.ellipse(q[0]+sz*.3,q[1],sz*1.3,sz*.33,0,0,Math.PI*2);ctx.fill()}ctx.globalAlpha=1;

 let dynamic=[];for(let n of people)person(n,dynamic);let groups=Array.from({length:DEPTH_SLICES},()=>[]);for(let f of dynamic){let q=drawFace(f,L);if(q)groups[bin(q.z)].push(q)}for(let i=DEPTH_SLICES-1;i>=0;i--){ctx.drawImage(layers[i].ca,0,0);groups[i].sort((a,b)=>b.z-a.z);for(let q of groups[i])fillFace(q,L)}
if(L.warm>.04){ctx.globalCompositeOperation="screen";for(let a of glows){let q=project([a.x,a.y,a.z]);if(q[2]<.3||q[0]<-80||q[0]>W+80||q[1]<-80||q[1]>H+80)continue;let r=clamp(a.r*F/q[2],2,60);let g=ctx.createRadialGradient(q[0],q[1],0,q[0],q[1],r);g.addColorStop(0,"rgba(255,174,64,"+(L.warm*a.power*.27)+")");g.addColorStop(.32,"rgba(230,125,35,"+(L.warm*a.power*.13)+")");g.addColorStop(1,"rgba(255,90,10,0)");ctx.fillStyle=g;ctx.fillRect(q[0]-r,q[1]-r,r*2,r*2)}ctx.globalCompositeOperation="source-over"}
 let v=ctx.createRadialGradient(W*.52,H*.48,H*.11,W*.52,H*.48,Math.max(W,H)*.66);v.addColorStop(0,"rgba(11,17,33,0)");v.addColorStop(.68,"rgba(11,17,33,.06)");v.addColorStop(1,"rgba(11,17,33,.30)");ctx.fillStyle=v;ctx.fillRect(0,0,W,H);
}
const AUDIO_ASSETS=Object.fromEntries(["azan","takbir","pagi","pasar","malam"].map(n=>[n,"assets/"+n+".mp3"]));

const audioState={enabled:false,volume:.50,amb:null,ambName:null,outgoing:null,prayer:null,prayerName:null,lastKey:null,played:new Set(),cycle:0,manualEid:false,eidDate:"",eidKey:null,wasEid:false,token:0};
try{audioState.eidDate=Serambi.state.settings.eidDate||""}catch{}
$("eidDate").value=audioState.eidDate;
function zoneDate(){return new Date(Date.now()+schedule.zone*3600000)}
function dateKey(d){return d.toISOString().slice(0,10)}
function eidNight(){if(mode==="manual")return audioState.manualEid&&(phase>=5||minutes<schedule.subuh);if(!audioState.eidDate||!window.verifiedSchedule)return false;let d=zoneDate(),key=dateKey(d),prev=dateKey(new Date(d.getTime()-86400000));return (key===audioState.eidDate&&minutes>=schedule.maghrib)||(prev===audioState.eidDate&&minutes<schedule.subuh)}
function ambForPhase(){return phase===0||phase>=6?"malam":phase>=4?"pasar":"pagi"}
function newTrack(name,loop){let a=new Audio(AUDIO_ASSETS[name]);a.loop=loop;a.preload="auto";a.volume=0;return a}
function safePlay(a){try{let q=a.play();if(q&&q.catch)q.catch(()=>{if(audioState.enabled)$("audioStatus").textContent="Browser belum mengizinkan suara. Coba tombol Suara sekali lagi."})}catch(e){$("audioStatus").textContent="Gagal memutar audio pada browser ini."}}
function stopMedia(a){if(a){a.pause();try{a.currentTime=0}catch{}}}
function stopPrayer(){if(audioState.prayer){stopMedia(audioState.prayer);audioState.prayer=null;audioState.prayerName=null}$("audioStatus").textContent=audioState.enabled?"Suara lingkungan aktif.":"Suara dimatikan."}
function changeAmb(){if(!audioState.enabled)return;let name=ambForPhase();if(name===audioState.ambName&&audioState.amb)return;if(audioState.outgoing)stopMedia(audioState.outgoing);audioState.outgoing=audioState.amb;audioState.amb=newTrack(name,true);audioState.ambName=name;safePlay(audioState.amb)}
function prayer(name,key,force=false){if(!audioState.enabled)return false;if(name==="takbir"&&!eidNight())return false;if(name==="azan"&&phase!==5)return false;if(!force&&audioState.played.has(key))return false;
 stopPrayer();audioState.lastKey=key;if(!force)audioState.played.add(key);let a=newTrack(name,false);audioState.prayer=a;audioState.prayerName=name;a.volume=audioState.volume*.82;a.onended=()=>{if(audioState.prayer===a){audioState.prayer=null;audioState.prayerName=null;$("audioStatus").textContent="Suara lingkungan aktif."}};a.onerror=()=>{if(audioState.prayer===a){audioState.prayer=null;audioState.prayerName=null;$("audioStatus").textContent="Rekaman tidak dapat diputar pada browser ini."}};safePlay(a);$("audioStatus").textContent=name==="azan"?"Azan Maghrib sedang diputar.":"Takbir Idulfitri sedang diputar.";return true}
function audioTick(dt){let st=audioState;if(!st.enabled)return;
 let eid=eidNight();if(!eid&&st.prayerName==="takbir")stopPrayer();
 if(phase!==5&&st.prayerName==="azan")stopPrayer();
 if(eid&&!st.wasEid){let key="eid/"+(mode==="real"?st.eidDate:"sim/"+st.cycle);if(st.eidKey!==key){if(prayer("takbir",key)){st.eidKey=key}}}
 st.wasEid=eid;changeAmb();if(st.amb){let target=st.volume*(st.prayer?.055:.39);st.amb.volume=clamp(mix(st.amb.volume,target,1-Math.exp(-dt*2)),0,1)}if(st.outgoing){st.outgoing.volume=clamp(st.outgoing.volume*Math.exp(-dt*3.7),0,1);if(st.outgoing.volume<.006){stopMedia(st.outgoing);st.outgoing=null}}if(st.prayer)st.prayer.volume=st.volume*.82;
}
function audioTransition(oldM,oldPhase,source){let st=audioState;if(source==="auto"&&minutes<oldM){st.cycle++;st.lastKey=null;st.eidKey=null;for(let k of st.played)if(k.startsWith("azan/sim/")||k.startsWith("eid/sim/"))st.played.delete(k)}
 if(st.manualEid&&mode==="manual"&&phase<5&&minutes>=schedule.subuh){st.manualEid=false;$("eid").textContent="Simulasi malam Idulfitri";$("eid").classList.toggle("active",false)}
 if(!st.enabled)return;let before=oldM<schedule.maghrib,after=minutes>=schedule.maghrib,was=oldPhase!==5&&phase===5;
 if(source==="button"&&mode==="manual"&&phase===5&&!eidNight()){prayer("azan","test/"+Date.now(),true);return} if(was&&before&&after&&!eidNight()&&(mode!=="real"||window.verifiedSchedule===true)&&(source==="auto"||(source==="real"&&minutes-schedule.maghrib<=1)||(source==="button"&&mode==="manual"))){let key="azan/"+(mode==="real"?dateKey(zoneDate()):"sim/"+st.cycle);if(mode!=="real"||!read("serambi-played-"+key,false)){if(prayer("azan",key)&&mode==="real")write("serambi-played-"+key,true)}}
 audioTick(.05)
}
function toggleSound(){let st=audioState;st.enabled=!st.enabled;soundIcon();$("soundToggle").setAttribute("aria-pressed",st.enabled);$("soundToggle").classList.toggle("active",st.enabled);
 if(st.enabled){st.wasEid=false;changeAmb();audioTick(.1);if(!st.prayer)$("audioStatus").textContent="Suara lingkungan aktif."}else{stopMedia(st.amb);stopMedia(st.outgoing);st.amb=null;st.outgoing=null;st.ambName=null;stopPrayer()}}
$("soundToggle").onclick=toggleSound;
$("volume").oninput=e=>{audioState.volume=+e.target.value/100;$("volumeLabel").textContent=e.target.value+"%";if(audioState.prayer)audioState.prayer.volume=audioState.volume*.82};
$("testAdhan").onclick=()=>{if(!audioState.enabled)toggleSound();if(audioState.manualEid){audioState.manualEid=false;$("eid").classList.toggle("active",false)}setMode("manual");setTime(schedule.maghrib+1,"test");prayer("azan","test/"+Date.now(),true)};
$("stopPrayer").onclick=stopPrayer;
$("eid").onclick=()=>{let was=audioState.manualEid;setMode("manual");audioState.manualEid=!was;$("eid").textContent=audioState.manualEid?"Akhiri malam Idulfitri":"Simulasi malam Idulfitri";$("eid").classList.toggle("active",audioState.manualEid);if(audioState.manualEid){audioState.wasEid=false;audioState.eidKey=null;audioState.played.delete("eid/sim/"+audioState.cycle);stopPrayer();setTime(Math.min(1439,schedule.isya+12),"eid");if(!audioState.enabled)toggleSound();audioTick(.1)}else{if(audioState.prayerName==="takbir")stopPrayer();audioState.wasEid=false}updateUI()};
$("eidDate").onchange=e=>{audioState.eidDate=e.target.value;audioState.wasEid=false;audioState.eidKey=null;try{Serambi.state.settings.eidDate=audioState.eidDate;Serambi.save()}catch{}audioTick(.1);updateUI()};

function updateUI(){let p=PH[phase],eid=eidNight();if(!Serambi.ramadan().active&&mode==="real"){p={...p};if(phase===0){p.activity="Desa masih beristirahat";p.desc="Dapur dan lentera menemani awal hari."}if(phase===4){p.activity="Warga bersiap pulang";p.desc="Warung dan jalan desa menjelang sore."}if(phase===5){p.activity="Warga pulang untuk makan malam";p.desc="Lampu mulai menyala. Warga berkumpul di rumah."}if(phase===6){p.desc="Warga berjalan bersama menuju masjid untuk Isya."}}$("heading").textContent=eid?"Malam penuh syukur.":p.title;$("subtitle").textContent=eid?"Malam Idulfitri. Desa menyambut hari kemenangan.":p.desc;$("phaseName").textContent=eid?"Malam Idulfitri":p.name;$("activity").textContent=eid?"Suasana takbiran":p.activity;$("clock").textContent=fmt(minutes);$("sliderVal").textContent=fmt(minutes);$("time").value=Math.floor(minutes);$("npcCount").textContent=people.filter(n=>!n.hidden).length;$("npcDebug").textContent=people.filter(n=>n.route.length&&!n.hidden).length+" berjalan · "+people.filter(n=>n.seated).length+" duduk";$("fps").textContent=Math.round(fpsAvg)+" fps";document.querySelectorAll("#phases button").forEach((b,i)=>b.classList.toggle("active",i===phase));$("modeLabel").textContent=mode==="real"?"WAKTU NYATA":"SIMULASI"}
function setTime(m,source="slider"){let oldM=minutes,oldPhase=phase;minutes=(m+1440)%1440;let next=phaseAt(minutes);if(next!==phase){phase=next;assign(phase)}audioTransition(oldM,oldPhase,source);updateUI()}
PH.forEach((p,i)=>{let b=document.createElement("button");b.textContent=p.name;b.onclick=()=>{setMode("manual");auto=false;$("play").textContent="▶ Siklus otomatis";setTime(starts()[i]+Math.min(7,Math.max(0,((starts()[i+1]||1440)-starts()[i])-1)),"button")};$("phases").append(b)});
function setMode(m){mode=m;auto=false;if(m==="real"){audioState.manualEid=false;$("eid").textContent="Simulasi malam Idulfitri";$("eid").classList.toggle("active",false)}$("manual").classList.toggle("active",m==="manual");$("realtime").classList.toggle("active",m==="real");$("time").disabled=m==="real";$("play").disabled=m==="real";$("play").textContent="▶ Siklus otomatis";if(m==="real"){schedule.zone=Serambi.city().zone;let d=new Date(Date.now()+schedule.zone*3600000);setTime(d.getUTCHours()*60+d.getUTCMinutes(),"mode")}updateUI()}
$("manual").onclick=()=>setMode("manual");$("realtime").onclick=()=>{setMode("real");refreshVillage()};$("time").oninput=e=>setTime(+e.target.value);$("play").onclick=()=>{auto=!auto;$("play").textContent=auto?"⏸ Hentikan siklus":"▶ Siklus otomatis"};$("pause").onclick=()=>{paused=!paused;$("pause").textContent=paused?"Lanjutkan NPC":"Jeda NPC";$("pause").classList.toggle("active",paused)};$("speed").oninput=e=>{speed=+e.target.value;$("speedVal").textContent=speed+" menit/detik"};$("camera").onchange=e=>view=e.target.value;$("pixel").onchange=e=>{density=+e.target.value;resize()};function panel(open){$("panel").hidden=!open;$("panelToggle").textContent=open?"Tutup kontrol ×":"Buka kontrol ⚙";$("panelToggle").setAttribute("aria-expanded",open)}$("panelToggle").onclick=()=>panel($("panel").hidden);$("closePanel").onclick=()=>panel(false);
for(let k of ["subuh","dzuhur","ashar","maghrib","isya"]){let lab=document.createElement("label");lab.textContent=k[0].toUpperCase()+k.slice(1);let input=document.createElement("input");input.type="time";input.value=fmt(schedule[k]);input.setAttribute("aria-label",k);input.onchange=()=>{if(!input.value)return;let [h,m]=input.value.split(":").map(Number),v=h*60+m;let candidate={...schedule,[k]:v};let vals=["subuh","dzuhur","ashar","maghrib","isya"].map(x=>candidate[x]);if(vals.some((x,i)=>i&&x<=vals[i-1])){input.value=fmt(schedule[k]);alert("Urutan waktu salat harus meningkat dari Subuh hingga Isya.");return}schedule=candidate;save();setTime(minutes)};lab.append(input);$("times").append(lab)}
let zl=document.createElement("label");zl.textContent="Zona waktu";let sel=document.createElement("select");for(let [v,l] of [[7,"WIB (UTC+7)"],[8,"WITA (UTC+8)"],[9,"WIT (UTC+9)"]]){let o=document.createElement("option");o.value=v;o.textContent=l;sel.append(o)}sel.value=schedule.zone;sel.onchange=()=>{schedule.zone=+sel.value;save();if(mode==="real")setMode("real")};zl.append(sel);$("times").append(zl);function save(){window.verifiedSchedule=false;setMode("manual");try{localStorage.setItem("serambi-schedule-v1",JSON.stringify(schedule))}catch{}}
window.addEventListener("resize",resize);resize();updateUI();let prevDraw=0;function loop(now){requestAnimationFrame(loop);if(now-prevDraw<31||document.hidden)return;let dt=last?Math.min((now-last)/1000,.12):.033;last=now;prevDraw=now;elapsed+=dt;fpsAvg=mix(fpsAvg,1/dt,.055);
if(mode==="real"){let d=zoneDate(),m=d.getUTCHours()*60+d.getUTCMinutes();if(m!==minutes)setTime(m,"real")}else if(auto){let oldM=minutes,oldPhase=phase;minutes=(minutes+dt*speed)%1440;let next=phaseAt(minutes);if(next!==phase){phase=next;assign(phase);audioTransition(oldM,oldPhase,"auto")}else if(minutes<oldM)audioTransition(oldM,oldPhase,"auto")}
updateNPC(dt);audioTick(dt);draw(dt);if(now-lastUI>250){updateUI();lastUI=now}}requestAnimationFrame(loop);

function soundIcon(){let on=audioState.enabled,b=$("soundToggle");b.innerHTML='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M11 5 6 9H3v6h3l5 4z"/>'+ (on?'<path d="M15 9a4 4 0 0 1 0 6m3-9a8 8 0 0 1 0 12"/>':'<path d="m15 9 6 6m0-6-6 6"/>')+'</svg>';b.title=b.getAttribute("aria-label")||"Suara";b.setAttribute("aria-label",on?"Matikan suara":"Aktifkan suara");b.title=on?"Matikan suara":"Aktifkan suara"}soundIcon();
const read=(k,f)=>{try{return JSON.parse(localStorage.getItem(k))??f}catch{return f}},write=(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v));return true}catch{return false}};

const dev=location.protocol==="file:"||new URLSearchParams(location.search).get("dev")==="1";
document.body.classList.toggle("dev",dev);
if(!dev)document.getElementById("panel").hidden=true;
window.verifiedSchedule=false;
let loadedDay="";
async function refreshVillage(){
  const city=Serambi.city(),day=Serambi.today();loadedDay=day;
  schedule.zone=city.zone;window.verifiedSchedule=false;
  let r=await Serambi.schedule(day.slice(0,7));
  if(Serambi.city().id!==city.id||Serambi.today()!==day)return;
  const row=r.rows.find(x=>x.date===day);
  if(row){for(const k of Serambi.prayers)schedule[k]=Serambi.minutes(row[k]);window.verifiedSchedule=true;}
  else {Object.assign(schedule,{subuh:285,dzuhur:720,ashar:915,maghrib:1080,isya:1155});}
  if(mode==="real")setMode("real");
  document.getElementById("villageSource").textContent=row?(r.cached?"Jadwal tersimpan":"Jadwal MyQuran"):"Waktu suasana perkiraan · azan otomatis nonaktif";
}
setMode("real");refreshVillage();
setInterval(()=>{if(Serambi.today()!==loadedDay)refreshVillage()},15000);
window.addEventListener("serambi-city",refreshVillage);
