# Собирает пиксельный шрифт Izba из рисунков в lat.py и cyr.py: python3 build.py → Izba.ttf и Izba.woff2
# Сетка 16 px: заглавные — ряды 3..12, строчные — 5..12, выносные — до 15. Один пиксель = 64 единицы.
from fontTools.fontBuilder import FontBuilder
from fontTools.pens.ttGlyphPen import TTGlyphPen
from fontTools.ttLib import TTFont
from lat import LAT
from cyr import U as CU,L as CL,SAME
P=64
def place(first,rows):
    w=max(len(r) for r in rows);g=['.'*w]*16
    for i,r in enumerate(rows):g[first+i]=r.ljust(w,'.')
    return g,w+1
glyphs={}
for d in (LAT,CU,CL):
    for ch,(first,rows) in d.items():glyphs[ch]=place(first,rows)
for ch,src in SAME.items():glyphs[ch]=glyphs[src]
def with_dots(base,row):
    r,a=glyphs[base];r=list(r);w=a-1
    r[row]=('.'*((w-5)//2)+'##.##').ljust(w,'.');return r,a
glyphs['Ё']=with_dots('E',1);glyphs['ё']=with_dots('e',3)
def draw(rows):
    pen=TTGlyphPen(None)
    for y,row in enumerate(rows):
        x=0
        while x<len(row):
            if row[x]=='#':
                x2=x
                while x2<len(row) and row[x2]=='#':x2+=1
                top=(13-y)*P;bot=(12-y)*P
                pen.moveTo((x*P,bot));pen.lineTo((x*P,top));pen.lineTo((x2*P,top));pen.lineTo((x2*P,bot));pen.closePath()
                x=x2
            else:x+=1
    return pen.glyph()
name=lambda c:f'uni{ord(c):04X}'
fb=FontBuilder(1024,isTTF=True);fb.setupGlyphOrder(['.notdef','space']+[name(c) for c in glyphs])
fb.setupCharacterMap({32:'space',**{ord(c):name(c) for c in glyphs}})
gl={'.notdef':TTGlyphPen(None).glyph(),'space':TTGlyphPen(None).glyph()};mt={'.notdef':(512,0),'space':(384,0)}
for c,(r,a) in glyphs.items():gl[name(c)]=draw(r);mt[name(c)]=(a*P,0)
fb.setupGlyf(gl);fb.setupHorizontalMetrics(mt);fb.setupHorizontalHeader(ascent=832,descent=-192)
fb.setupNameTable({'familyName':'Izba','styleName':'Regular'});fb.setupOS2(sTypoAscender=832,sTypoDescender=-192,usWinAscent=832,usWinDescent=192);fb.setupPost()
fb.save('Izba.ttf');t=TTFont('Izba.ttf');t.flavor='woff2';t.save('Izba.woff2')
print(len(glyphs),'знаков')
