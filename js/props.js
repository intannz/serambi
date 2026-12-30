/* Small original 3D still-life meshes, projected onto the card canvases. */
"use strict";
document.querySelectorAll("canvas[data-prop]").forEach(c=>{
 const ctx=c.getContext("2d"),faces=[],W=c.width,H=c.height;
 const col=(hex,f)=>"#"+hex.slice(1).match(/../g).map(v=>Math.round(Math.min(255,parseInt(v,16)*f)).toString(16).padStart(2,"0")).join("");
 const proj=([x,y,z])=>[W/2+(x-z)*26,H*.70+(x+z)*12-y*30];
 function face(p,color){faces.push({p,color,d:p.reduce((s,v)=>s+v[0]+v[2]-.05*v[1],0)/p.length})}
 function box(x,y,z,w,h,d,color){let a=x-w/2,b=x+w/2,e=z-d/2,f=z+d/2,t=y+h;face([[a,t,e],[b,t,e],[b,t,f],[a,t,f]],col(color,1.20));face([[b,y,e],[b,y,f],[b,t,f],[b,t,e]],col(color,.76));face([[a,y,f],[b,y,f],[b,t,f],[a,t,f]],color)}
 function cyl(x,y,z,r,h,color,n=18){for(let i=0;i<n;i++){let a=i*2*Math.PI/n,b=(i+1)*2*Math.PI/n;const p=[x+Math.cos(a)*r,z+Math.sin(a)*r],q=[x+Math.cos(b)*r,z+Math.sin(b)*r];face([[p[0],y,p[1]],[q[0],y,q[1]],[q[0],y+h,q[1]],[p[0],y+h,p[1]]],col(color,.68+.35*(1+Math.cos(a-1))/2))}face(Array.from({length:n},(_,i)=>[x+Math.cos(i*2*Math.PI/n)*r,y+h,z+Math.sin(i*2*Math.PI/n)*r]),col(color,1.19))}
 function sphere(x,y,z,r,color){for(let j=0;j<6;j++){let a=-Math.PI/2+j*Math.PI/6,b=a+Math.PI/6;for(let i=0;i<10;i++){let p=i*Math.PI/5,q=p+Math.PI/5,v=(a,b)=>[x+r*Math.cos(a)*Math.cos(b),y+r*Math.sin(a),z+r*Math.cos(a)*Math.sin(b)];face([v(a,p),v(a,q),v(b,q),v(b,p)],col(color,.67+.52*(1+Math.sin(b)*.5+Math.cos(p)*.5)/2))}}}
 let t=c.dataset.prop;
 if(t==="rug"){box(0,.04,0,3.6,.13,4.2,"#3b7455");box(0,.19,0,3.15,.03,3.78,"#bbac72");box(0,.23,0,2.95,.03,3.57,"#416b50");for(let i=-1;i<=1;i++){box(i*.7,.27,-.65,.28,.025,1.55,"#d3c68d");box(i*.7,.27,.88,.28,.025,.46,"#d3c68d")}for(let i=0;i<12;i++)box(-1.65+i*.3,.02,2.18,.08,.06,.23,"#c4b788")}
 if(t==="book"){box(0,0,0,3.7,.2,2.9,"#855b3d");box(0,.2,0,3.35,.17,2.65,"#295741");box(0,.37,0,3.22,.39,2.5,"#dfcda2");box(0,.76,0,3.4,.11,2.66,"#295741");box(0,.88,0,2.65,.02,1.9,"#ad945a");box(0,.91,0,2.45,.025,1.72,"#3e6b4c");box(0,.95,0,.9,.035,.9,"#c6ac67");box(0,.98,0,.55,.025,.55,"#386443")}
 if(t==="lantern"){box(0,0,0,2.1,.14,2.1,"#796244");box(0,.14,0,1.6,.15,1.6,"#927448");for(let x of [-.72,.72])for(let z of [-.72,.72])box(x,.28,z,.12,2,.12,"#715737");box(0,.38,0,1.14,1.58,1.14,"#d6ac6b");box(0,2.3,0,1.85,.17,1.85,"#826638");cyl(0,2.47,0,.72,.25,"#a1814f",8);cyl(0,2.72,0,.37,.23,"#8c744b",8);cyl(0,2.95,0,.12,.26,"#6f5736",8)}
 if(t==="beads"){for(let i=0;i<24;i++){let a=i*Math.PI/12;sphere(Math.cos(a)*1.8,.29,Math.sin(a)*1.35,.25,i%6===0?"#9e8055":"#507c5d")}sphere(1.92,.3,.2,.35,"#ae9163");for(let i=0;i<7;i++)box(2.2+i*.10,.02,.22+i*.09,.12,.06,.65,"#a98a57")}
 if(t==="coins"){for(let i=0;i<6;i++)cyl(-.72,i*.15,-.5,.73,.14,"#c6a156");for(let i=0;i<4;i++)cyl(.72,i*.15,.7,.73,.14,"#c6a156");for(let i=0;i<2;i++)cyl(1.34,i*.15,-.8,.65,.14,"#d3aa62")}
 if(t==="calendar"){box(0,0,0,3.5,.18,2.8,"#b39665");box(0,.18,0,3.2,1.9,.23,"#e6d9b7");box(0,2.08,0,3.3,.22,.34,"#4e7857");for(let i=0;i<5;i++)for(let j=0;j<3;j++)box(-1.1+i*.55,.4+j*.45,.18,.34,.28,.06,(i+j)%4===0?"#648369":"#c3b690")}
 let bg=ctx.createLinearGradient(0,0,W,H);bg.addColorStop(0,"#eef0df");bg.addColorStop(1,"#c9d3bf");ctx.fillStyle=bg;ctx.fillRect(0,0,W,H);let shadow=ctx.createRadialGradient(W/2+13,H*.73,5,W/2+13,H*.73,102);shadow.addColorStop(0,"#31452c48");shadow.addColorStop(1,"#31452c00");ctx.save();ctx.translate(0,H*.73);ctx.scale(1,.45);ctx.translate(0,-H*.73);ctx.fillStyle=shadow;ctx.fillRect(0,0,W,H*2);ctx.restore();
 faces.sort((a,b)=>a.d-b.d).forEach(f=>{ctx.beginPath();f.p.map(proj).forEach(([x,y],i)=>i?ctx.lineTo(x,y):ctx.moveTo(x,y));ctx.closePath();ctx.fillStyle=f.color;ctx.fill();ctx.strokeStyle=f.color;ctx.lineWidth=.4;ctx.stroke()})
});
