"""Standalone preview builder: all homepage artwork, fonts and world files inline.
Source index.html, feature-page hrefs and the renderer are not modified.
"""
from pathlib import Path
import re,base64,mimetypes,json,sys
root=Path(__file__).resolve().parents[1]
out=Path(sys.argv[1]) if len(sys.argv)>1 else root.parent/'Serambi_Homepage_Offline.html'
html=(root/'index.html').read_text()
def data(rel):
 p=root/rel
 return 'data:'+ (mimetypes.guess_type(p)[0] or 'application/octet-stream')+';base64,'+base64.b64encode(p.read_bytes()).decode()
def css(m):
 f=root/m[1]; s=f.read_text()
 def embed(a):
  loc=(f.parent/a[1]).resolve()
  if not loc.is_file(): return a[0]
  return 'url("'+data(loc.relative_to(root).as_posix())+'")'
 s=re.sub(r"url\(['\"]?([^)'\"]+)['\"]?\)",embed,s)
 return '<style>'+s+'</style>'
html=re.sub(r'<link rel="stylesheet" href="([^"]+)">',css,html)
html=re.sub(r'((?:src|href)=")([^"]+\.(?:png|webp))"',lambda m:m[1]+data(m[2])+'"',html)
scripts=[]
for m in re.finditer(r'<script defer src="([^"]+)"></script>',html):
 f=m[1]; code=(root/f).read_text()
 if f.endswith('header07.js'):
  for rel in ['assets/azan.mp3','assets/takbir.mp3','assets/pagi.mp3','assets/pasar.mp3','assets/malam.mp3','assets/header08/fallback.webp']:
   code=code.replace('"'+rel+'"',json.dumps(data(rel)))
  scripts.append((root/'js/header07-offline.js').read_text())
 if f.endswith("final.js"):
  for rel in ["assets/holiday/ketupat.webp","assets/holiday/domba.webp","assets/holiday/iftar.webp","assets/home/kalender.webp","assets/home/tilawah.webp","assets/home/jadwal-salat.webp"]:
   code=code.replace('"'+rel+'"',json.dumps(data(rel)))
 scripts.append(code)
html=re.sub(r'<script defer src="[^"]+"></script>','',html)
html=html.replace('</body>','\n'.join('<script>'+x.replace('</script','<\\/script')+'</script>' for x in scripts)+'</body>')
out.write_text(html)
print(out,len(html))
