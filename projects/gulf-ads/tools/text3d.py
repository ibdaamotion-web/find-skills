"""Shape Arabic with HarfBuzz and store the outlines as SVG path data, so three.js can extrude real 3D Arabic."""
import json,sys,uharfbuzz as hb
from fontTools.ttLib import TTFont
from fontTools.pens.svgPathPen import SVGPathPen
from fontTools.pens.transformPen import TransformPen
P=sys.argv[1]; words=[l.strip() for l in open(P+'/assets/words3d.txt',encoding='utf8') if l.strip()]
fp=P+'/assets/Alexandria-900.ttf'; tt=TTFont(fp); gs=tt.getGlyphSet(); order=tt.getGlyphOrder(); upm=tt['head'].unitsPerEm
font=hb.Font(hb.Face(hb.Blob.from_file_path(fp))); out={}
for w in words:
    b=hb.Buffer(); b.add_str(w); b.guess_segment_properties(); hb.shape(font,b)
    x=0; ds=[]
    for i,p in zip(b.glyph_infos,b.glyph_positions):
        pen=SVGPathPen(gs); gs[order[i.codepoint]].draw(TransformPen(pen,(1/upm*100,0,0,-1/upm*100,(x+p.x_offset)/upm*100,-p.y_offset/upm*100)))
        c=pen.getCommands(); 
        if c: ds.append(c)
        x+=p.x_advance
    out[w]={'w':x/upm*100,'d':ds}
json.dump(out,open(P+'/assets/text3d.json','w'),ensure_ascii=False)
