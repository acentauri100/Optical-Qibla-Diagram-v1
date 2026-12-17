"""Build downloadable one-file HTML; PWA manifest/SW are only in GitHub package."""
from pathlib import Path
import re,base64
p=Path(__file__).resolve().parent
s=(p/'index.html').read_text()
s=s.replace('<link rel="stylesheet" href="style.css">','<style>\n'+(p/'style.css').read_text()+'\n</style>')
s=s.replace('<link rel="manifest" href="manifest.webmanifest">','').replace('<link rel="icon" href="icon-192.png">','<link rel="icon" href="data:image/png;base64,'+base64.b64encode((p/'icon-192.png').read_bytes()).decode()+'">')
s=re.sub(r'<script src="([^"]+)"></script>',lambda m:'<script>\n'+(p/m[1]).read_text().replace('</script','<\\/script')+'\n</script>',s)
out=p.parent/'Qibla_Diagram_Digital_Optical_V1.html';out.write_text(s);print(out,out.stat().st_size)
