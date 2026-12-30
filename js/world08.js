/* Geometry-only navigation, independent from the Three.js renderer. */
(function(g){
const dist=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1]);
function local(p,o){const x=p[0]-o.x,z=p[1]-o.z,c=Math.cos(o.yaw||0),s=Math.sin(o.yaw||0);return [x*c-z*s,x*s+z*c]}
function boxHit(x,z,o,pad=0){const [u,v]=local([x,z],o);return Math.abs(u)<=o.w/2+pad&&Math.abs(v)<=o.d/2+pad}
function free(x,z,obs,pad=.25,ignore=null){return obs.every(o=>o.id===ignore||(o.r?Math.hypot(x-o.x,z-o.z)>o.r+pad:!boxHit(x,z,o,pad)))}
function segment(a,b,obs,pad=.25,ignore=null){
 for(const o of obs){if(o.id===ignore)continue;
  if(o.r){let dx=b[0]-a[0],dz=b[1]-a[1],v=dx*dx+dz*dz,k=v?Math.max(0,Math.min(1,((o.x-a[0])*dx+(o.z-a[1])*dz)/v)):0;
   if(Math.hypot(a[0]+k*dx-o.x,a[1]+k*dz-o.z)<=o.r+pad)return false;
  }else{let p=local(a,o),q=local(b,o),lo=0,hi=1;let limits=[o.w/2+pad,o.d/2+pad];for(let i=0;i<2;i++){let v=q[i]-p[i],l=limits[i];if(Math.abs(v)<1e-9){if(Math.abs(p[i])>l){lo=2;break}}else{let x=(-l-p[i])/v,y=(l-p[i])/v;lo=Math.max(lo,Math.min(x,y));hi=Math.min(hi,Math.max(x,y));if(lo>hi)break}}if(lo<=hi)return false;
  }
 }return true
}
function nearest(p,obs,pad=.25,max=3,accept=()=>true){if(free(...p,obs,pad)&&accept(p))return p;for(let r=.25;r<=max;r+=.25)for(let i=0;i<24;i++){let a=i*Math.PI/12,q=[p[0]+r*Math.cos(a),p[1]+r*Math.sin(a)];if(free(...q,obs,pad)&&accept(q))return q}return null}
function navigator(obs,pad=.25){
 const step=.5,x0=-25,z0=-29,W=101,H=99,grid=new Uint8Array(W*H),edges=Array.from({length:W*H},()=>[]),point=i=>[x0+(i%W)*step,z0+Math.floor(i/W)*step],index=p=>[Math.round((p[0]-x0)/step),Math.round((p[1]-z0)/step)];
 for(let i=0;i<grid.length;i++)grid[i]=free(...point(i),obs,pad)?1:0;
 for(let i=0;i<grid.length;i++){if(!grid[i])continue;let x=i%W,z=Math.floor(i/W);for(let dz=-1;dz<=1;dz++)for(let dx=-1;dx<=1;dx++){if(!dx&&!dz||x+dx<0||x+dx>=W||z+dz<0||z+dz>=H)continue;let j=i+dx+dz*W;if(j<=i||!grid[j]||!segment(point(i),point(j),obs,pad))continue;let w=step*Math.hypot(dx,dz);edges[i].push([j,w]);edges[j].push([i,w])}}
 function anchor(p){let [x,z]=index(p),best=null,bestD=Infinity;for(let dz=-4;dz<=4;dz++)for(let dx=-4;dx<=4;dx++){let xx=x+dx,zz=z+dz;if(xx<0||xx>=W||zz<0||zz>=H)continue;let i=xx+zz*W;if(!grid[i])continue;let q=point(i),d=dist(p,q);if(d<bestD&&segment(p,q,obs,pad)){best=i;bestD=d}}return best}
 function route(a,b){if(segment(a,b,obs,pad))return [b];let start=anchor(a),end=anchor(b);if(start===null||end===null)return null;let open=[],prev=new Int32Array(grid.length).fill(-1),cost=new Float32Array(grid.length).fill(Infinity),closed=new Uint8Array(grid.length),e=point(end);
  function push(i,f){let k=open.length;open.push([i,f]);while(k){let p=(k-1)>>1;if(open[p][1]<=f)break;open[k]=open[p];k=p;open[k]=[i,f]}}
  function pop(){let v=open[0],tail=open.pop();if(open.length){let k=0;open[0]=tail;while(2*k+1<open.length){let j=2*k+1;if(j+1<open.length&&open[j+1][1]<open[j][1])j++;if(open[k][1]<=open[j][1])break;[open[k],open[j]]=[open[j],open[k]];k=j}}return v[0]}
  cost[start]=0;push(start,dist(point(start),e));let found=false;
  while(open.length){let i=pop();if(closed[i])continue;if(i===end){found=true;break}closed[i]=1;for(let [j,w] of edges[i]){if(closed[j])continue;let c=cost[i]+w;if(c+1e-5<cost[j]){cost[j]=c;prev[j]=i;push(j,c+dist(point(j),e))}}}
  if(!found)return null;let raw=[b];for(let i=end;i!==-1;i=prev[i])raw.push(point(i));raw.reverse();let out=[],cur=a;while(raw.length){let j=raw.length-1;while(j>0&&!segment(cur,raw[j],obs,pad))j--;if(!segment(cur,raw[j],obs,pad))return null;cur=raw[j];out.push(cur);raw.splice(0,j+1)}return out;
 }
 return {route,nearest:(p,accept)=>nearest(p,obs,pad,3,accept),free:(p,ignore)=>free(...p,obs,pad,ignore),segment:(a,b,ignore)=>segment(a,b,obs,pad,ignore)}
}
function canEat({ramadan,minute,subuh,maghrib,verified,real}){if(!ramadan)return true;if(real&&!verified)return false;return minute<subuh||minute>=maghrib}
function hash(n){let x=Math.sin(n*127.1+311.7)*43758.5453;return x-Math.floor(x)}
g.SerambiWorld={dist,free,segment,nearest,navigator,canEat,hash};if(typeof module!=="undefined")module.exports=g.SerambiWorld;
})(typeof window==="undefined"?globalThis:window);
