"""Generate an offline file for each feature; project navigation is retained."""
import base64, mimetypes, re, sys
from pathlib import Path
root=Path(__file__).resolve().parents[1]
page=sys.argv[1]
assert page in ('jadwal','ibadah','dzikir','doa','quran','zakat','kalender','jurnal','tentang')
out=Path(sys.argv[2])
html=(root/(page+'.html')).read_text()
def data(p):
    p=Path(p);return 'data:'+(mimetypes.guess_type(p.name)[0] or 'application/octet-stream')+';base64,'+base64.b64encode(p.read_bytes()).decode()
def css(m):
    f=root/m[1]; text=f.read_text()
    def url(a):
        if a[1].startswith('data:'):return a[0]
        p=(f.parent/a[1]).resolve()
        return 'url("'+data(p)+'")' if p.is_file() else a[0]
    text=re.sub(r"url\(['\"]?([^)'\"]+)['\"]?\)",url,text)
    return '<style>'+text+'</style>'
html=re.sub(r'<link rel="stylesheet" href="([^"]+)">',css,html)
html=re.sub(r'((?:src|href)=")([^"]+\.(?:png|webp))"',lambda m:m[1]+data(root/m[2])+'"',html)
scripts=[(root/m[1]).read_text() for m in re.finditer(r'<script defer src="([^"]+)"></script>',html)]
html=re.sub(r'<script defer src="[^"]+"></script>','',html)
for i,s in enumerate(scripts):
    if 'function popup(e,key)' in s:
        for rel in ['assets/holiday/ketupat.webp','assets/holiday/domba.webp','assets/holiday/iftar.webp','assets/home/kalender.webp','assets/home/tilawah.webp','assets/home/jadwal-salat.webp']:
            s=s.replace('"'+rel+'"','"'+data(root/rel)+'"')
        scripts[i]=s
if page=='dzikir':
    import json
    embedded={}
    for mode,name in [('wood','Tasbih_Kayu_33'),('digital','Tasbih_Digital_Ungu')]:
        p=root/'assets'/'dzikir'
        embedded[mode]={'glb':base64.b64encode((p/(name+'.glb')).read_bytes()).decode(),'image':data(p/(name+'.webp'))}
    scripts.insert(0,'window.SerambiTasbihEmbedded='+json.dumps(embedded)+';')
html=html.replace('</body>','\n'.join('<script>'+s.replace('</script','<\\/script')+'</script>' for s in scripts)+'</body>')
out.write_text(html)
print(out, out.stat().st_size)
