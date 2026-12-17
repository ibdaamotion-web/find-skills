"""Build build/script.json (VO lines + the 20 reviews) and, with --estimate, a provisional
build/timeline.json until the real voice-over is aligned (tools/align.py).

python3 tools/script.py [--estimate]
"""
import json, re, sys, unicodedata
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
BUILD = ROOT / 'build'
HARAKAT = re.compile('[\u064B-\u0652\u0670]')

# VO script (our own words; the customers' comments appear on screen as cropped screenshots):
# (text, paragraph, mode, cards, kinetic rows, emphasis)
#   mode : hook | impact | hero | same (reuses the previous hero layout) | wheel | wall | notif | ring | end
#   cards: review ids shown big on that line; (id, line, word) = enters at that word of a later line
#   rows/emphasis use token indices of the line.
LINES = [
    ('فيه حاجات مالهاش تمن،', 0, 'hook', [], [[0, 1], [2, 3]], [3]),
    ('والثقة أولهم.', 0, 'impact', [], [[0], [1]], [0]),
    ('وثقتكم فينا هي أغلى حاجة عندنا.', 1, 'hero', [9], [[0, 1], [2, 3, 4, 5]], [0, 3]),
    ('كل تعليق، كل كلمة حلوة، وكل حد رشّحنا لحبايبه،', 1, 'wheel', [], [[0, 1], [2, 3, 4], [5, 6, 7, 8]], [1, 4, 7]),
    ('دي شهادة بنعتز بيها، ومسؤولية بنشيلها كل يوم.', 1, 'hero', [14], [[0, 1, 2, 3], [4, 5], [6, 7]], [1, 4]),
    ('في معمل امتياز بنشتغل بضمير،', 2, 'hero', [18], [[0, 1, 2], [3, 4]], [4]),
    ('عشان عارفين إن ورا كل عينة إنسان مستني يطمّن.', 2, 'hero', [4], [[0, 1, 2], [3, 4, 5], [6, 7, 8]], [5, 6]),
    ('دقة في كل نتيجة.', 2, 'hero', [1, (10, 8, 0)], [[0], [1, 2, 3]], [0]),
    ('أمانة في كل خطوة.', 2, 'same', [], [[0], [1, 2, 3]], [0]),
    ('ونضافة واحترام، من أول ما تدخل لحد ما تستلم نتيجتك.', 2, 'hero', [8, (11, 9, 2)], [[0, 1], [2, 3, 4, 5], [6, 7, 8, 9]], [0, 1]),
    ('ودعمكم لينا هو اللي بيكبّرنا.', 3, 'wall', [], [[0, 1], [2, 3, 4]], [0, 4]),
    ('وكل رسالة شكر بتوصلنا بتدّينا طاقة نكمّل ونبقى أحسن.', 3, 'notif', [3, 20, 19, 5, 13, 2], [[0, 1, 2, 3], [4, 5, 6], [7, 8]], [2, 8]),
    ('عندك رأي في معمل امتياز؟', 4, 'ask', [], [[0, 1], [2, 3, 4]], [1]),
    ('سجّل فيديو عشر ثواني، قول فيه تجربتك بصراحة، وابعتهولنا على واتساب المعمل.', 4, 'steps', [], [[0, 1, 2, 3], [4, 5, 6, 7], [8, 9, 10, 11]], [1, 6, 10]),
    ('رأيك بيفرق معانا، وهو اللي بيخلينا نبقى أحسن.', 4, 'cta', [], [[0, 1, 2], [3, 4, 5], [6, 7]], [1, 7]),
    ('شكرًا لثقتكم الغالية، وكونكم جزء من رحلتنا.', 5, 'ring', [], [[0], [1, 2], [3, 4, 5, 6]], [0]),
    ('معمل امتياز للتحاليل الطبية، في زفتى.', 5, 'end', [], [[0, 1], [2, 3], [4, 5]], []),
    ('تحاليلك بدقة، واطمئنانك يبدأ من هنا.', 5, 'end', [], [[0, 1], [2, 3, 4, 5]], [1]),
]
FEMALE_REC = {16, 17}          # "توصي" in the source; the other recommenders say "يوصي"


def clean(tok):
    return HARAKAT.sub('', tok).strip('.،,…!؟?').replace('...', '')


def parse_reviews():
    out = []
    for ln in (ROOT / 'brief.md').read_text(encoding='utf-8').splitlines():
        m = re.match(r'^(\d+)\.\s+(.+?)\s+—\s+(.+)$', ln.strip())
        if not m:
            continue
        rid, name, text = int(m[1]), m[2], m[3].strip()
        rec = None
        mm = re.match(r'^(.*?)\s*\((يوصي|توصي)[^)]*\)$', name)
        if mm:
            name, rec = mm[1].strip(), ('توصي بمعمل امتياز' if rid in FEMALE_REC else 'يوصي بمعمل امتياز')
        base = re.sub(r'^أ\.', '', name).strip()
        first = base[0]
        initial = first.upper() if first.isascii() else first
        out.append({'id': rid, 'name': name, 'rec': rec, 'text': text, 'initial': initial})
    assert [r['id'] for r in out] == list(range(1, 21)), [r['id'] for r in out]
    return out


def main():
    reviews = parse_reviews()
    byid = {r['id']: r for r in reviews}
    lines = []
    for i, (text, para, mode, cards, rows, em) in enumerate(LINES):
        toks = text.split()
        heroes = []
        for c in cards:
            rid, at = (c, None) if isinstance(c, int) else (c[0], [c[1], c[2]])
            assert rid in byid, (i, rid)
            if at:
                assert at[0] >= i and 0 <= at[1] < len(LINES[at[0]][0].split()), (i, c)
            heroes.append({'id': rid, 'at': at})
        for row in rows:
            for k in row:
                assert k == '•' or 0 <= k < len(toks), (i, row)
        lines.append({'i': i, 'text': text, 'para': para, 'mode': mode, 'tokens': toks, 'words': [clean(t) for t in toks],
                      'heroes': heroes, 'rows': rows, 'em': em})
    (BUILD / 'script.json').write_text(json.dumps({'lines': lines, 'reviews': reviews}, ensure_ascii=False, indent=1), encoding='utf-8')
    print(f'script.json: {len(lines)} lines, {len(reviews)} reviews')
    if '--estimate' in sys.argv:
        estimate(lines)


def estimate(lines, pre=1.1, hold=2.6, fps=30):
    """Rough Egyptian VO pace: word 0.12 s + 0.055 s/letter; '...' 0.45 s; line 0.6 s; paragraph 0.9 s."""
    t, out = pre, []
    for ln in lines:
        ws = []
        for tok, w in zip(ln['tokens'], ln['words']):
            d = 0.12 + 0.055 * len(re.sub(r'\W', '', w))
            ws.append([round(t, 3), round(t + d, 3), w]); t += d + 0.06
            if tok.endswith('...'):
                t += 0.45
        out.append({'i': ln['i'], 's': ws[0][0], 'e': ws[-1][1], 'w': ws})
        nxt = ln['i'] + 1
        t += 0.6 + (0.9 if nxt < len(lines) and lines[nxt]['para'] != ln['para'] else 0)
    vo_end = out[-1]['e']
    tl = {'source': 'estimate', 'fps': fps, 'pre': pre, 'vo_dur': round(vo_end - pre, 3), 'dur': round(vo_end + hold, 3), 'lines': out}
    (BUILD / 'timeline.json').write_text(json.dumps(tl, ensure_ascii=False, indent=1), encoding='utf-8')
    print(f"timeline.json (estimate): VO {tl['vo_dur']} s, film {tl['dur']} s")


if __name__ == '__main__':
    main()
