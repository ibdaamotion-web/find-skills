# Simple sticker-style SVG icons (viewBox 0 0 200 200). Navy/red/white palette.
N = "#262A5C"; R = "#DD352A"; W = "#FFFFFF"; P = "#F3D2C1"; B = "#7FB7E6"; Y = "#F2B33D"

def svg(body, vb="0 0 200 200"):
    return f'<svg viewBox="{vb}" xmlns="http://www.w3.org/2000/svg">{body}</svg>'

ICONS = {
"hand_burn": svg(f'''
<path d="M60 190 L60 110 Q60 95 72 95 Q84 95 84 110 L84 70 Q84 56 96 56 Q108 56 108 70 L108 62 Q108 48 120 48 Q132 48 132 62 L132 74 Q132 62 144 62 Q156 62 156 76 L156 140 Q156 190 110 190 Z" fill="{P}" stroke="{N}" stroke-width="6"/>
<path d="M96 150 Q80 130 100 108 Q100 124 112 120 Q106 104 122 90 Q120 112 134 124 Q146 146 124 160 Q104 168 96 150Z" fill="{R}"/>
<path d="M108 150 Q102 138 112 128 Q114 138 122 140 Q126 152 116 156Z" fill="{Y}"/>'''),
"hand": svg(f'''
<path d="M60 190 L60 110 Q60 95 72 95 Q84 95 84 110 L84 70 Q84 56 96 56 Q108 56 108 70 L108 62 Q108 48 120 48 Q132 48 132 62 L132 74 Q132 62 144 62 Q156 62 156 76 L156 140 Q156 190 110 190 Z" fill="{P}" stroke="{N}" stroke-width="6"/>
<path d="M84 110 L84 140 M108 70 L108 130 M132 74 L132 130" stroke="{N}" stroke-width="4" opacity=".4"/>'''),
"toothpaste": svg(f'''
<rect x="40" y="70" width="110" height="60" rx="10" fill="{W}" stroke="{N}" stroke-width="6" transform="rotate(-20 100 100)"/>
<rect x="148" y="84" width="22" height="30" rx="4" fill="{R}" stroke="{N}" stroke-width="6" transform="rotate(-20 100 100)"/>
<path d="M60 92 L122 92" stroke="{B}" stroke-width="10" transform="rotate(-20 100 100)" stroke-linecap="round"/>
<path d="M36 128 L30 60" stroke="{N}" stroke-width="6" transform="rotate(-20 100 100)"/>'''),
"butter": svg(f'''
<path d="M30 120 L170 120 L160 150 L40 150Z" fill="{W}" stroke="{N}" stroke-width="6"/>
<rect x="55" y="80" width="90" height="42" rx="6" fill="{Y}" stroke="{N}" stroke-width="6"/>
<path d="M70 92 L110 92" stroke="{W}" stroke-width="6" stroke-linecap="round"/>'''),
"ice": svg(f'''
<rect x="40" y="60" width="70" height="70" rx="12" fill="#CFE8FA" stroke="{N}" stroke-width="6" transform="rotate(-10 75 95)"/>
<rect x="95" y="80" width="70" height="70" rx="12" fill="#CFE8FA" stroke="{N}" stroke-width="6" transform="rotate(12 130 115)"/>
<path d="M58 78 L72 72 M112 98 L126 100" stroke="{W}" stroke-width="7" stroke-linecap="round"/>'''),
"tap": svg(f'''
<path d="M30 60 L120 60 Q140 60 140 80 L140 92 L116 92 L116 84 L30 84Z" fill="#C9CED8" stroke="{N}" stroke-width="6"/>
<rect x="66" y="34" width="20" height="26" fill="{N}"/><rect x="50" y="26" width="52" height="12" rx="6" fill="{R}"/>
<path d="M122 96 Q118 140 124 186 L134 186 Q140 140 134 96Z" fill="{B}" opacity=".9"/>
<path d="M126 110 L126 170" stroke="{W}" stroke-width="4" stroke-linecap="round"/>'''),
"timer": svg(f'''
<circle cx="100" cy="112" r="68" fill="{W}" stroke="{N}" stroke-width="8"/>
<rect x="86" y="24" width="28" height="18" rx="4" fill="{R}"/>
<path d="M100 112 L100 112 L100 44 A68 68 0 0 1 159 146 Z" fill="{R}" opacity=".85"/>
<circle cx="100" cy="112" r="8" fill="{N}"/>'''),
"brain": svg(f'''
<path d="M100 40 Q70 30 56 54 Q30 58 34 88 Q20 110 42 128 Q44 156 74 156 Q88 172 100 158 Q112 172 126 156 Q156 156 158 128 Q180 110 166 88 Q170 58 144 54 Q130 30 100 40Z" fill="#F6B6C4" stroke="{N}" stroke-width="6"/>
<path d="M100 42 L100 158 M70 80 Q84 90 72 104 M130 80 Q116 90 128 104 M64 126 Q78 120 86 132 M136 126 Q122 120 114 132" stroke="{N}" stroke-width="5" fill="none" stroke-linecap="round"/>
<path d="M150 30 L140 52 L156 52 L144 76" stroke="{R}" stroke-width="7" fill="none" stroke-linejoin="round"/>'''),
"spoon": svg(f'''
<ellipse cx="66" cy="70" rx="30" ry="40" fill="#C9CED8" stroke="{N}" stroke-width="6" transform="rotate(-40 66 70)"/>
<path d="M86 94 L160 176" stroke="{N}" stroke-width="16" stroke-linecap="round"/>
<path d="M86 94 L160 176" stroke="#C9CED8" stroke-width="6" stroke-linecap="round"/>'''),
"side": svg(f'''
<rect x="10" y="150" width="180" height="14" rx="7" fill="{N}" opacity=".25"/>
<circle cx="44" cy="118" r="24" fill="{P}" stroke="{N}" stroke-width="6"/>
<path d="M68 118 Q100 100 140 110 Q170 118 176 146 L70 146 Q60 136 68 118Z" fill="{R}" stroke="{N}" stroke-width="6"/>
<path d="M120 112 Q118 80 150 86" stroke="{N}" stroke-width="6" fill="none" stroke-linecap="round"/>'''),
"phone123": svg(f'''
<circle cx="100" cy="100" r="80" fill="{R}"/>
<path d="M70 58 Q60 60 62 76 Q70 118 112 138 Q128 144 136 132 L140 122 Q142 114 134 110 L116 102 Q110 100 106 106 L100 114 Q84 106 82 90 L90 84 Q96 80 94 74 L86 58 Q80 52 70 58Z" fill="{W}"/>'''),
"pill": svg(f'''
<rect x="30" y="40" width="140" height="120" rx="14" fill="#D9DDE6" stroke="{N}" stroke-width="6"/>
<g fill="{W}" stroke="{N}" stroke-width="5">
<circle cx="66" cy="76" r="18"/><circle cx="134" cy="76" r="18"/><circle cx="66" cy="124" r="18"/><circle cx="134" cy="124" r="18"/></g>
<path d="M56 76 L76 76 M124 76 L144 76 M56 124 L76 124 M124 124 L144 124" stroke="{N}" stroke-width="4"/>'''),
"liver": svg(f'''
<path d="M24 92 Q30 50 90 48 Q150 44 176 62 Q186 72 170 90 Q140 120 100 150 Q80 162 70 150 Q50 126 30 118 Q20 108 24 92Z" fill="#9B3B37" stroke="{N}" stroke-width="6"/>
<path d="M96 50 Q104 90 96 140" stroke="{N}" stroke-width="5" fill="none"/>
<path d="M120 70 L110 90 L126 92 L114 118" stroke="{Y}" stroke-width="7" fill="none" stroke-linejoin="round"/>'''),
"cold_meds": svg(f'''
<rect x="20" y="70" width="60" height="100" rx="8" fill="{W}" stroke="{N}" stroke-width="6"/><rect x="20" y="96" width="60" height="22" fill="{R}"/>
<rect x="72" y="50" width="56" height="120" rx="10" fill="#FCE3A6" stroke="{N}" stroke-width="6"/><rect x="82" y="36" width="36" height="18" rx="4" fill="{N}"/>
<rect x="122" y="84" width="60" height="86" rx="8" fill="{W}" stroke="{N}" stroke-width="6"/><rect x="122" y="104" width="60" height="18" fill="{B}"/>'''),
"baby": svg(f'''
<circle cx="100" cy="104" r="62" fill="{P}" stroke="{N}" stroke-width="6"/>
<path d="M72 98 Q80 92 88 98 M112 98 Q120 92 128 98" stroke="{N}" stroke-width="6" fill="none" stroke-linecap="round"/>
<path d="M88 130 Q100 138 112 130" stroke="{N}" stroke-width="5" fill="none" stroke-linecap="round"/>
<path d="M96 42 Q100 28 112 34" stroke="{N}" stroke-width="5" fill="none"/>
<circle cx="70" cy="118" r="8" fill="#F29A9A" opacity=".7"/><circle cx="130" cy="118" r="8" fill="#F29A9A" opacity=".7"/>'''),
"kohl": svg(f'''
<path d="M50 70 Q44 40 70 34 L120 34 Q146 40 140 70 L140 150 Q140 176 95 176 Q50 176 50 150Z" fill="#B88A4A" stroke="{N}" stroke-width="6"/>
<rect x="84" y="10" width="22" height="30" rx="4" fill="{N}"/>
<path d="M150 40 L180 10" stroke="{N}" stroke-width="10" stroke-linecap="round"/>
<text x="95" y="122" font-size="46" font-weight="900" text-anchor="middle" fill="{W}" font-family="Cairo">Pb</text>'''),
"honey": svg(f'''
<path d="M50 70 L150 70 L156 170 Q100 184 44 170Z" fill="{Y}" stroke="{N}" stroke-width="6"/>
<rect x="44" y="50" width="112" height="24" rx="6" fill="#B88A4A" stroke="{N}" stroke-width="6"/>
<path d="M70 110 Q100 96 130 110" stroke="{W}" stroke-width="6" fill="none" stroke-linecap="round"/>'''),
"cup_herbs": svg(f'''
<path d="M40 80 L150 80 L140 170 Q95 182 50 170Z" fill="{W}" stroke="{N}" stroke-width="6"/>
<path d="M150 100 Q182 104 172 134 Q166 150 144 146" stroke="{N}" stroke-width="6" fill="none"/>
<ellipse cx="95" cy="86" rx="52" ry="10" fill="#C98E3B"/>
<path d="M76 60 Q66 44 80 30 M106 60 Q96 44 110 30" stroke="#9AA3B5" stroke-width="5" fill="none" stroke-linecap="round"/>'''),
"crib_back": svg(f'''
<rect x="16" y="120" width="168" height="18" rx="6" fill="{W}" stroke="{N}" stroke-width="6"/>
<circle cx="54" cy="100" r="22" fill="{P}" stroke="{N}" stroke-width="6"/>
<path d="M76 104 Q120 76 160 104 L160 118 L76 118Z" fill="{B}" stroke="{N}" stroke-width="6"/>
<path d="M10 70 L10 170 M190 70 L190 170 M10 170 L190 170" stroke="{N}" stroke-width="8" fill="none"/>'''),
"thermo": svg(f'''
<rect x="84" y="20" width="32" height="122" rx="16" fill="{W}" stroke="{N}" stroke-width="6"/>
<rect x="94" y="56" width="12" height="90" fill="{R}"/>
<circle cx="100" cy="152" r="28" fill="{R}" stroke="{N}" stroke-width="6"/>
<path d="M122 40 L138 40 M122 60 L138 60 M122 80 L138 80" stroke="{N}" stroke-width="5"/>'''),
"alcohol": svg(f'''
<rect x="60" y="56" width="80" height="124" rx="10" fill="#E5F0FA" stroke="{N}" stroke-width="6"/>
<rect x="80" y="26" width="40" height="32" rx="4" fill="{B}" stroke="{N}" stroke-width="6"/>
<rect x="60" y="94" width="80" height="44" fill="{W}" stroke="{N}" stroke-width="4"/>
<text x="100" y="128" font-size="30" font-weight="900" text-anchor="middle" fill="{R}" font-family="Cairo">70%</text>'''),
"blanket": svg(f'''
<path d="M20 70 Q100 40 180 70 L180 160 Q100 130 20 160Z" fill="#E9A23B" stroke="{N}" stroke-width="6"/>
<path d="M20 100 Q100 70 180 100 M20 130 Q100 100 180 130" stroke="{W}" stroke-width="5" fill="none" opacity=".7"/>
<circle cx="100" cy="46" r="24" fill="{P}" stroke="{N}" stroke-width="6"/>
<path d="M120 20 Q130 10 136 22 M70 20 Q60 10 54 22" stroke="{R}" stroke-width="5" fill="none"/>'''),
"shirt": svg(f'''
<path d="M64 30 L40 44 L20 80 L48 94 L56 80 L56 176 L144 176 L144 80 L152 94 L180 80 L160 44 L136 30 Q100 56 64 30Z" fill="{W}" stroke="{N}" stroke-width="6"/>
<path d="M76 110 Q100 120 124 110" stroke="{B}" stroke-width="6" fill="none"/>'''),
"glass_water": svg(f'''
<path d="M54 30 L146 30 L134 178 L66 178Z" fill="#E5F0FA" stroke="{N}" stroke-width="6"/>
<path d="M60 90 L140 90 L134 172 L66 172Z" fill="{B}" opacity=".8"/>'''),
"warning": svg(f'''
<path d="M100 20 L186 172 L14 172Z" fill="{R}" stroke="{N}" stroke-width="6" stroke-linejoin="round"/>
<rect x="92" y="70" width="16" height="56" rx="6" fill="{W}"/><circle cx="100" cy="148" r="10" fill="{W}"/>'''),
}
