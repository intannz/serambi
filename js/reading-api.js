/* EQuran.id public documented endpoint. All remote content is displayed as text. */
(()=>{'use strict';const key='serambi-readings-v1',url='https://equran.id/api/doa',local=window.SerambiReadingLocal||[];
const str=(v,max=12000)=>typeof v==='string'?v.trim().slice(0,max):'';
function normalize(rows){if(!Array.isArray(rows))return [];const seen=new Set();return rows.flatMap(r=>{if(!r||!Number.isSafeInteger(r.id)||r.id<1||seen.has(r.id))return [];const name=str(r.nama,200),ar=str(r.ar);if(!name||!ar)return [];seen.add(r.id);return [{id:'api-'+r.id,nama:name,ar,tr:str(r.tr),idn:str(r.idn),grup:str(r.grup,100)||'Lainnya',tag:Array.isArray(r.tag)?r.tag.filter(x=>typeof x==='string').map(x=>x.slice(0,100)).slice(0,30):[],tentang:str(r.tentang)}]})}
function cache(){try{const x=JSON.parse(localStorage.getItem(key)||'null');if(!x||!Array.isArray(x.rows))return [];return normalize(x.rows)}catch{return []}}
function isDz(r){return /dzikir|zikir|tasbih|tahmid|tahlil|takbir|istighfar/i.test([r.grup,r.nama,...r.tag].join(' '))}
let cached=cache();function merged(rows=cached){return [...local,...rows]}
async function refresh(){try{const res=await fetch(url,{signal:AbortSignal.timeout(8000),cache:'no-store'});if(!res.ok)throw Error();const j=await res.json();if(j.status!=='success')throw Error();const rows=normalize(j.data);if(!rows.length)throw Error();cached=rows;try{localStorage.setItem(key,JSON.stringify({rows:j.data}))}catch{}return {rows:merged(),status:'EQuran.id · diperbarui'}}catch{return {rows:merged(),status:cached.length?'Cache EQuran.id · koleksi lokal':'Koleksi lokal · API belum tersedia'}}}
window.SerambiReadings={normalize,cache,isDz,merged,refresh,initialStatus:cached.length?'Cache EQuran.id · koleksi lokal':'Koleksi lokal'};
})();
