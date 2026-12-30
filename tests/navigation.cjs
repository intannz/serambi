const assert=require("node:assert/strict"),W=require("../js/world08.js");
const obs=[{id:"house",x:0,z:0,w:5,d:6,yaw:.25},{id:"tree",x:5,z:2,r:.4},{id:"table",x:-6,z:3,w:1.8,d:.8},{id:"bench",x:-6,z:3.94,w:1.8,d:.34}];
const nav=W.navigator(obs,.27);for(let a of [[-8,0],[-2,7],[6,-5]])for(let b of [[7,7],[0,-7],[-6,5]]){let r=nav.route(a,b);assert.ok(r);for(let q of r){assert.ok(nav.segment(a,q));a=q}}
assert.equal(nav.segment([-5,0],[5,0]),false);assert.equal(nav.segment([-6,5],[-6,3.94],"bench"),true);assert.equal(nav.segment([-6,5],[-6,3],"bench"),false);
for(let [m,w] of [[194,true],[275,false],[737,false],[1079,false],[1080,true]])assert.equal(W.canEat({ramadan:true,minute:m,subuh:275,maghrib:1080,real:false,verified:false}),w);
assert.equal(W.canEat({ramadan:true,minute:1100,subuh:275,maghrib:1080,real:true,verified:false}),false);assert.equal(W.canEat({ramadan:false,minute:737}),true);
console.log("PASS: OBB, circle, A* route segments, bench exception, table obstacle, Ramadan time gate");
