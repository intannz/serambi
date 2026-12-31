/* Three.js geometry + phase boundary + CSS contract tests; no browser needed. */
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const root=path.resolve(__dirname,'..'),read=f=>fs.readFileSync(path.join(root,f),'utf8');
const T=require('../preview/v0.7-header/vendor/three.min.js'),src=read('js/header07.js'),css=read('css/home-editorial.css');
const get=(start,end)=>{const a=src.indexOf(start),b=src.indexOf(end,a+1);assert.ok(a>=0&&b>a);return src.slice(a,b)};
const ctx={T,clamp:(v,a,b)=>Math.max(a,Math.min(b,v)),lin:c=>new T.Color(c).convertSRGBToLinear(),prayerRow:null};
vm.createContext(ctx);vm.runInContext(get('function terrainHeight','function landscape')+get('function rangesFor','function updateTime')+'\nconst mins='+src.match(/,mins=(.*);\n/)[1]+';\nthis.terrain=terrainGeometry();',ctx);
const g=ctx.terrain,p=g.attributes.position,n=g.attributes.normal,c=g.attributes.color,uv=g.attributes.uv;let heightMin=Infinity,heightMax=-Infinity;
assert.equal(p.count,n.count);assert.equal(p.count,c.count);assert.equal(p.count,uv.count);
for(let i=0;i<p.count;i++){
 const x=p.getX(i),y=p.getY(i),z=p.getZ(i);heightMin=Math.min(y,heightMin);heightMax=Math.max(y,heightMax);
 assert.ok([x,y,z,n.getX(i),n.getY(i),n.getZ(i),c.getX(i),c.getY(i),c.getZ(i)].every(Number.isFinite));assert.ok(n.getY(i)>.55);
 if(Math.abs(x)<=25&&z>=-26)assert.ok(Math.abs(y+.03)<1e-7,`ground height at ${x},${z}`);
}
assert.ok(heightMax>8&&heightMax<20);assert.ok(heightMin>=-.031);
const mesh=new T.Mesh(g,new T.MeshBasicMaterial());mesh.updateMatrixWorld();const ray=new T.Raycaster();
for(let x=-24;x<=24;x+=2)for(let z=-25;z<=25;z+=2){ray.set(new T.Vector3(x,30,z),new T.Vector3(0,-1,0));const hit=ray.intersectObject(mesh)[0];assert.ok(hit&&Math.abs(hit.point.y+.03)<.001,'village ground continuity');}
// Desktop and portrait camera geometry: the ground cannot end at either side of the visible village.
for(const [aspect,fov,pos,look] of [[16/9,43,[7.8,17.1,32.5],[-1,3,-3.1]],[390/844,51,[4.6,20.3,48],[0,7.2,-3.4]]]){
 const cam=new T.PerspectiveCamera(fov,aspect,.2,155);cam.position.set(...pos);cam.lookAt(...look);cam.updateMatrixWorld();
 for(let x=-.98;x<=.98;x+=.14)for(let y of [-.85,-.55,-.25]){ray.setFromCamera(new T.Vector2(x,y),cam);assert.ok(ray.intersectObject(mesh).length,'ground coverage '+[aspect,x,y]);}
}
assert.doesNotMatch(src,/new T\.SphereGeometry\(1,28,16\)/);assert.match(src,/for\(let i=0;i<55;i\+\+\)rnd\(\)/);
ctx.prayerRow={imsak:'04:08',subuh:'04:18',dzuhur:'11:59',ashar:'15:25',maghrib:'18:13',isya:'19:28'};
for(const [h,m,expected] of [[4,17,0],[4,18,1],[11,58,2],[11,59,3],[15,20,3],[15,23,3],[15,24,3],[15,25,4],[18,12,4],[18,13,5],[19,27,5],[19,28,6]])assert.equal(ctx.phaseOf(h*60+m),expected,`${h}:${m}`);
assert.match(css,/--serambi-seam:var\(--serambi-page-surface\)/);
assert.match(css,/--serambi-page-surface:#f9ecd7/);
assert.match(css,/--serambi-page-surface:#171e32/);
assert.match(css,/--serambi-clock-ink:#251e18/);
assert.match(css,/--serambi-clock-ink:#fff/);
assert.match(css,/--serambi-clock-rule:#302b2660/);
assert.match(css,/--serambi-clock-rule:#ffffff66/);
assert.match(css,/--serambi-clock-shadow:0 2px 5px/);
assert.match(css,/\.world-bottom\{\s*text-shadow:var\(--serambi-clock-shadow\);\s*color:var\(--serambi-clock-ink\);border-top-color:var\(--serambi-clock-rule\)/);
assert.match(css,/\.world-bottom \.scroll\{color:var\(--serambi-clock-ink\)/);
assert.match(css,/--serambi-fade-height:clamp\(78px,10svh,100px\)/);
assert.match(css,/--serambi-fade-height:76px/);
assert.match(css,/var\(--serambi-seam\) calc\(100% - 5px\),var\(--serambi-seam\) 100%/);
assert.match(css,/data-home-lighting=bright/);
assert.match(css,/padding-top:clamp\(42px,4.6vw,64px\)/);
assert.match(css,/home-wrap\{padding-top:32px/);
assert.match(css,/margin-top:-3px;padding-top:3px/);
assert.equal([...css.matchAll(/var\(--serambi-page-surface\) 0px 12px,transparent 100px/g)].length,2);
assert.doesNotMatch(css,/--serambi-seam:var\(--serambi-phase-seam/);
assert.match(css,/mask-image:linear-gradient\(to bottom,transparent 0px,#000 120px\)/);
console.log(`PASS: continuous terrain ${p.count} vertices, ${g.index.count/3} triangles, height ${heightMin.toFixed(2)}–${heightMax.toFixed(2)}; flat village, desktop/portrait ray coverage, phase boundaries, seam CSS.`);
