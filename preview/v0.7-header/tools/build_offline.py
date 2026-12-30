from pathlib import Path
import base64,json
root=Path(__file__).resolve().parents[1]
def data(p,m):return 'data:'+m+';base64,'+base64.b64encode(p.read_bytes()).decode()
assets={'glb':base64.b64encode((root/'assets/rumah-master.glb').read_bytes()).decode()}
for n in ['azan','takbir','pagi','pasar','malam']:assets[n]=data(root/('assets/'+n+'.mp3'),'audio/mpeg')
fallback=root/'assets/fallback.webp'
if fallback.exists():assets['fallback']=data(fallback,'image/webp')
(root/'asset-data.js').write_text('window.ASSETS='+json.dumps(assets,separators=(',',':'))+';\n')
html=(root/'index.html').read_text()
html=html.replace('<link rel="stylesheet" href="header.css">','<style>'+ (root/'header.css').read_text()+'</style>')
for n in ['favicon.png','logo-black.png','logo-white.png']:html=html.replace('assets/'+n,data(root/('assets/'+n),'image/png'))
for n in ['vendor/three.min.js','vendor/GLTFLoader.js','asset-data.js','village.js']:
 html=html.replace('<script src="'+n+'"></script>','<script>\n'+(root/n).read_text().replace('</script','<\\/script')+'\n</script>')
lic=(root/'vendor/LICENSE-three.txt').read_text()+'\n'+(root/'ATTRIBUTION-v06.md').read_text()
html=html.replace('</head>','<!--\n'+lic.replace('--','—')+'\n-->\n</head>',1)
(root.parent/'Serambi_v0.7_Header_Offline.html').write_text(html)
