"""Draw the A4 calibration board in actual mm. SVG and PDF have equal geometry."""
from pathlib import Path
import json, math
from reportlab.pdfgen import canvas
from reportlab.lib.units import mm
from xml.sax.saxutils import escape
P=Path(__file__).resolve().parent
tags=json.loads((P/'board_tags.json').read_text())
W,H=210,297; cx,cy=105,137; R=73
svg=[]
c=canvas.Canvas(str(P/'Kalibrasi_Gnomon_A4.pdf'),pagesize=(W*mm,H*mm))
c.setTitle('SamawatLab Qibla Diagram Digital Optical V1 - A4 1:1')
def rect(x,y,w,h,fill='#ffffff',stroke=None,sw=.2):
 svg.append(f'<rect x="{x}" y="{y}" width="{w}" height="{h}" fill="{fill or "none"}" stroke="{stroke or "none"}" stroke-width="{sw}"/>')
 if fill:c.setFillColor(fill)
 if stroke:c.setStrokeColor(stroke);c.setLineWidth(sw*mm)
 c.rect(x*mm,(H-y-h)*mm,w*mm,h*mm,stroke=int(bool(stroke)),fill=int(bool(fill)))
def line(x1,y1,x2,y2,col='#17222a',sw=.3):
 svg.append(f'<line x1="{x1}" y1="{y1}" x2="{x2}" y2="{y2}" stroke="{col}" stroke-width="{sw}"/>')
 c.setStrokeColor(col);c.setLineWidth(sw*mm);c.line(x1*mm,(H-y1)*mm,x2*mm,(H-y2)*mm)
def text(x,y,t,size=3,col='#14262a',bold=False,anchor='start'):
 svg.append(f'<text x="{x}" y="{y}" fill="{col}" font-family="Arial,sans-serif" font-size="{size}" font-weight="{700 if bold else 400}" text-anchor="{anchor}">{escape(t)}</text>')
 c.setFont('Helvetica-Bold' if bold else 'Helvetica',size*mm);c.setFillColor(col)
 (c.drawCentredString if anchor=='middle' else c.drawString)(x*mm,(H-y)*mm,t)
def circ(x,y,r,stroke,sw=.18,fill=None):
 svg.append(f'<circle cx="{x}" cy="{y}" r="{r}" stroke="{stroke}" stroke-width="{sw}" fill="{fill or "none"}"/>')
 c.setStrokeColor(stroke);c.setLineWidth(sw*mm)
 if fill:c.setFillColor(fill)
 c.circle(x*mm,(H-y)*mm,r*mm,stroke=1,fill=int(bool(fill)))
rect(0,0,W,H)
text(12,12,'SAMAWATLAB',3,'#18806c',True)
text(12,20,'Qibla Diagram Digital Optical V1',5.2,bold=True)
text(12,26,'PAPAN KALIBRASI GNOMON  |  A4  |  SKALA 1:1',3.1)
text(12,32,'Cetak Actual Size / 100% - tanpa Fit to Page. Tempel ke alas datar.',2.8)
# Field from x15..195 and y47..227 (180 x 180)
rect(cx-90,cy-90,180,180,None,'#c7cfcd',.15)
for i,t in enumerate(tags):
 x,y=t['center'];X,Y=cx+x,cy+y;unit=18/8
 rect(X-11.25,Y-11.25,22.5,22.5,'#ffffff')
 rect(X-9,Y-9,18,18,'#000000')
 for j,b in enumerate(t['code']):
  if b=='1':rect(X-9+unit*(1+j%6),Y-9+unit*(1+j//6),unit,unit,'#ffffff')
 # labels outside of field, not quiet zone
 text(X, Y+15 if y>0 else Y-12.7, f"{'ABCD'[i]} / {t['id']}",2.4,'#314344',True,'middle')
# Blank active field; dashed guide outside ROI, in a pale gray.
circ(cx,cy,76,'#d6e0dd',.2)
# Angle ring outside the shadow-analysis region; auxiliary manual reading.
for a in range(0,360,5):
 if a==0:continue
 u=math.sin(math.radians(a));v=-math.cos(math.radians(a))
 ro=80 if a%30==0 else (79 if a%10==0 else 77.8)
 line(cx+76*u,cy+76*v,cx+ro*u,cy+ro*v,'#536964',.3 if a%10==0 else .18)
 if a%30==0 and a!=180:
  text(cx+84*u,cy+84*v+1,f'{a}°',2.4,'#314344',True,'middle')
# Gnomon center precisely marked, under gnomon foot.
circ(cx,cy,2,'#78908b',.17)
line(cx-4,cy,cx+4,cy,'#78908b',.18);line(cx,cy-4,cx,cy+4,'#78908b',.18)
# Arrow on top, not true north before calibration
line(cx,cy-83,cx,cy-91,'#152e35',.55)
line(cx,cy-91,cx-2,cy-87,'#152e35',.55);line(cx,cy-91,cx+2,cy-87,'#152e35',.55)
text(cx,41,'INDEKS 0° ALAT',3,'#152e35',True,'middle')
text(cx,cy+86,'180°',2.8,'#152e35',True,'middle')
# scale bars on left and underneath
line(8,87,8,187,'#0b1720',.3)
for y in (87,187):line(6,y,10,y,'#0b1720',.3)
# vertical bar label is outside field; avoid rotation in SVG
text(3,82,'Y',2.3,bold=True)
text(3,192,'100',2.3,bold=True);text(3,195,'mm',2.1)
line(55,238,155,238,'#0b1720',.32)
for x in (55,155):line(x,236,x,240,'#0b1720',.32)
text(105,245,'X = 100 mm  |  Y = 100 mm',2.8,bold=True,anchor='middle')
text(12,254,'1. Ukur garis X dan Y: masing-masing harus 100 mm.',2.9)
text(12,260,'2. Pasang gnomon tegak pada tanda pusat; ukur tinggi efektif.',2.9)
text(12,266,'3. Rata-kan alas dengan waterpass dua sumbu. Jangan tutupi penanda A-D.',2.9)
text(12,272,'4. Bidang bayangan harus bersih dan matte. Kamera menghadap ke papan,',2.9)
text(16,277,'bukan langsung ke Matahari. Hindari bayangan tangan/HP.',2.9)
text(12,287,'Area analisis r = 73 mm  |  Jarak pusat marker = 160 mm  |  Kontur hitam 18 mm',2.6,'#3d5354')
c.showPage();c.save()
(P/'Kalibrasi_Gnomon_A4.svg').write_text('<svg xmlns="http://www.w3.org/2000/svg" width="210mm" height="297mm" viewBox="0 0 210 297">\n'+'\n'.join(svg)+'\n</svg>',encoding='utf-8')
