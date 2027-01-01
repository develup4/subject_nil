# The square that waits at the end of a line takes the place of the last mark's own dot. These two small fonts hold that mark: the stroke of ? and !
# exactly as the text font draws it, without its dot, and the square that stands where the dot was (U+E001 . U+E002 ? U+E003 ! filled, U+E011.. hollow,
# U+E000 and U+E010 for a line that ends with no mark). Widths are those of the text font, so nothing moves when the line ends.
import base64,io
from fontTools.ttLib import TTFont
from fontTools.fontBuilder import FontBuilder
from fontTools.pens.recordingPen import DecomposingRecordingPen
from fontTools.pens.ttGlyphPen import TTGlyphPen
def dots(pkg,name,side=.215,low=-.085,rim=.046):
    t=TTFont(f'node_modules/@fontsource/{pkg}/files/{pkg}-latin-400-normal.woff2');U=t['head'].unitsPerEm;c=t.getBestCmap();gs=t.getGlyphSet();G={};W={}
    def box(p,x0,y0,x1,y1,rev=False):
        q=[(x0,y0),(x0,y1),(x1,y1),(x1,y0)];q=q[::-1] if rev else q
        p.moveTo(q[0]);[p.lineTo(a) for a in q[1:]];p.closePath()
    e=TTGlyphPen(None).glyph();G['.notdef']=G['wj']=e;W['.notdef']=W['wj']=(0,0);cm={0x2060:'wj'}
    S,L,R=round(side*U),round(low*U),round(rim*U);at={0:round(.10*U)}
    for i,ch in enumerate('.?!',1):
        g=c[ord(ch)];r=DecomposingRecordingPen(gs);gs[g].draw(r);parts=[[]]
        for op,a in r.value:
            parts[-1].append((op,a))
            if op in('closePath','endPath'):parts.append([])
        parts=[p for p in parts if p];ys=lambda p:[q[1] for _,a in p for q in a if q];xs=lambda p:[q[0] for _,a in p for q in a if q]
        dot=min(parts,key=lambda p:max(ys(p)));pen=TTGlyphPen(None)
        for p in parts:
            if p is not dot:
                for op,a in p:getattr(pen,op)(*a)
        n='m%d'%i;G[n]=pen.glyph();W[n]=(t['hmtx'][g][0],0);cm[ord(ch)]=n;at[i]=round((min(xs(dot))+max(xs(dot)))/2-S/2)
    for i,x in at.items():
        for k in(0,1):
            pen=TTGlyphPen(None);box(pen,x,L,x+S,L+S)
            if k:box(pen,x+R,L+R,x+S-R,L+S-R,True)
            n='s%d%d'%(k,i);G[n]=pen.glyph();W[n]=(x+S,0);cm[0xe000+16*k+i]=n
    b=FontBuilder(U,isTTF=True);b.setupGlyphOrder(list(G));b.setupCharacterMap(cm);b.setupGlyf(G);b.setupHorizontalMetrics({n:(w,G[n].xMin if G[n].numberOfContours else 0) for n,(w,_) in W.items()})
    a,d=t['hhea'].ascent,t['hhea'].descent;b.setupHorizontalHeader(ascent=a,descent=d,lineGap=0);b.setupOS2(sTypoAscender=a,sTypoDescender=d,sTypoLineGap=0,usWinAscent=a,usWinDescent=-d,fsSelection=0xC0,version=4);b.setupNameTable({'familyName':name,'styleName':'Regular'});b.setupPost();b.font['head'].created=b.font['head'].modified=0
    b.font.flavor='woff2';o=io.BytesIO();b.font.recalcTimestamp=False;b.font.save(o)
    return f"@font-face{{font-family:{name};src:url(data:font/woff2;base64,{base64.b64encode(o.getvalue()).decode()})}}\n"
