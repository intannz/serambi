from pathlib import Path
import re,base64,mimetypes,json
root=Path(__file__).resolve().parents[1]
out=root.parent/'Serambi_Header_Test.html'
html=(root/'index.html').read_text()
def data(rel):
 p=root/rel
 return 'data:'+ (mimetypes.guess_type(p)[0] or 'application/octet-stream')+';base64,'+base64.b64encode(p.read_bytes()).decode()
# Header-only; no body/footer runtime or network data requests on initial preview.
html=re.sub(r'<main id="body".*?</main><footer.*?</footer>','',html,flags=re.S)
html=html.replace('<title>Beranda — Serambi</title>','<title>Serambi — Uji Header</title>').replace('<body data-page="index">','<body class="header-test" data-page="header-test">')
html=html.replace('href="index.html" aria-label="Serambi, beranda"','href="#dunia" aria-label="Serambi, beranda"')
html=re.sub(r'(<nav id="navMenu".*?</nav>)',lambda m:re.sub(r'href="[^"]+\.html"','aria-disabled="true"',m[1]),html,flags=re.S)
def css(m):
 f=root/m[1];s=f.read_text()
 s=re.sub(r"url\(['\"]?(\.\./assets/fonts/[^)'\"]+)['\"]?\)",lambda a:'url("'+data(a[1].replace('../',''))+'")',s)
 return '<style>'+s+'</style>'
html=re.sub(r'<link rel="stylesheet" href="([^"]+)">',css,html)
html=re.sub(r'((?:src|href)=")([^"]+\.(?:png|webp))"',lambda m:m[1]+data(m[2])+'"',html)
scripts=['window.SERAMBI_TEST=true;']
for m in re.finditer(r'<script defer src="([^"]+)"></script>',html):
 f=m[1]
 if f.endswith("props.js"):continue
 if f.endswith('app.js'):
  scripts.append('window.Serambi={state:{settings:{city:"1301",...SerambiCalendar.KHGT}}};')
  continue
 text=(root/f).read_text()
 if f.endswith('header07.js'):
  for rel in ['assets/azan.mp3','assets/takbir.mp3','assets/pagi.mp3','assets/pasar.mp3','assets/malam.mp3','assets/header08/fallback.webp']:
   text=text.replace('"'+rel+'"',json.dumps(data(rel)))
  scripts.append((root/'js/header07-offline.js').read_text())
 scripts.append(text)
html=re.sub(r'<script defer src="[^"]+"></script>','',html)
html=html.replace('</body>','\n'.join('<script>'+x.replace('</script','<\\/script')+'</script>' for x in scripts)+'</body>')
out.write_text(html)
print(out,len(html))
