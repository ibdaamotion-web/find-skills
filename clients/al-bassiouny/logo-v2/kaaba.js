function kaaba(id,w){return `<svg viewBox="0 0 240 230" width="${w}" height="${w*230/240}">
<defs><linearGradient id="${id}L" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#26302c"/><stop offset="1" stop-color="#0d1311"/></linearGradient>
<linearGradient id="${id}R" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#0a0f0d"/><stop offset="1" stop-color="#18201d"/></linearGradient>
<linearGradient id="${id}T" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#46524c"/><stop offset="1" stop-color="#323d38"/></linearGradient>
<linearGradient id="${id}G" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#b8903c"/><stop offset=".55" stop-color="#ecd08a"/><stop offset="1" stop-color="#c49a45"/></linearGradient>
<linearGradient id="${id}G2" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#8f6d2a"/><stop offset="1" stop-color="#b68d3d"/></linearGradient>
<filter id="${id}b"><feGaussianBlur stdDeviation="5"/></filter></defs>
<path d="M8 184 A112 30 0 0 1 232 184" fill="none" stroke="#d9b45a" stroke-opacity=".55" stroke-width="1.6"/>
<ellipse cx="122" cy="186" rx="88" ry="12" fill="#000" opacity=".35" filter="url(#${id}b)"/>
<path d="M36 56 L132 80 L132 188 L36 164Z" fill="url(#${id}L)"/>
<path d="M132 80 L204 58 L204 166 L132 188Z" fill="url(#${id}R)"/>
<path d="M36 56 L108 34 L204 58 L132 80Z" fill="url(#${id}T)"/>
<path d="M132 80 V188" stroke="#5d6b65" stroke-width="1"/>
<path d="M36 76 L132 100 L132 114 L36 90Z" fill="url(#${id}G)"/>
<path d="M132 100 L204 78 L204 92 L132 114Z" fill="url(#${id}G2)"/>
<path d="M36 78.6 L132 102.6 M36 87.4 L132 111.4" stroke="#7a5a1e" stroke-width=".7"/>
<path d="M132 102.6 L204 80.6 M132 111.4 L204 89.4" stroke="#5e4514" stroke-width=".7"/>
<path d="M40 84 L128 106" stroke="#7a5a1e" stroke-width="2.4" stroke-dasharray="5 2 1.5 2"/>
<path d="M136 106 L200 86.4" stroke="#5e4514" stroke-width="2.4" stroke-dasharray="5 2 1.5 2"/>
<path d="M93 120.2 L119 126.7 L119 172.7 L93 166.2Z" fill="url(#${id}G)"/>
<path d="M97 125.2 L105 127.2 L105 167.2 L97 165.2Z M107 127.7 L115 129.7 L115 169.7 L107 167.7Z" fill="#a37f33"/>
<path d="M98 140.5 L104 142 M108 143 L114 144.5" stroke="#ecd08a" stroke-width="1.2"/>
<path d="M232 184 A112 30 0 0 1 8 184" fill="none" stroke="#d9b45a" stroke-width="3.2"/>
<circle cx="200" cy="208.3" r="5" fill="#ecd08a"/></svg>`}
