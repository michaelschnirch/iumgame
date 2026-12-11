import cairosvg, os, sys
out = sys.argv[1]
C = dict(blau="#1F4E79", amber="#805600", rot="#8B1718", grau="#595959", violett="#5B2C83", gruen="#2E6B30")
W = 'fill="#fff"'
S = 'fill="none" stroke="#fff" stroke-linecap="round" stroke-linejoin="round"'
def person(x, y, s=1.0):
    return (f'<circle cx="{x}" cy="{y-14*s}" r="{8*s}" {W}/>'
            f'<path d="M{x-14*s},{y+18*s} v-6 a{14*s},{14*s} 0 0 1 {28*s},0 v6 z" {W}/>')
glyph = {
 "merke": ("blau", f'<rect x="44" y="20" width="12" height="40" rx="6" {W}/><circle cx="50" cy="75" r="7" {W}/>'),
 "tipp": ("amber", f'<path d="M50 18 a22 22 0 0 1 13 40 v7 h-26 v-7 a22 22 0 0 1 13 -40z" {W}/><rect x="39" y="69" width="22" height="6" rx="3" {W}/><rect x="42" y="78" width="16" height="6" rx="3" {W}/>'),
 "achtung": ("rot", f'<path d="M50 18 L84 78 H16 Z" {S} stroke-width="7"/><rect x="46.5" y="38" width="7" height="22" rx="3.5" {W}/><circle cx="50" cy="68" r="4.5" {W}/>'),
 "info": ("grau", f'<circle cx="50" cy="27" r="7" {W}/><rect x="43" y="41" width="14" height="38" rx="5" {W}/>'),
 "schnelle": ("violett", f'<path d="M50 16 L59.4 37.1 L82.3 39.5 L65.2 55 L70 77.5 L50 66 L30 77.5 L34.8 55 L17.7 39.5 L40.6 37.1 Z" {W}/>'),
 "loesung": ("gruen", f'<path d="M27 52 L43 68 L74 33" {S} stroke-width="10"/>'),
 "einzel": ("blau", person(50, 52, 1.25)),
 "partner": ("blau", person(36, 52, 1.0) + person(64, 52, 1.0)),
 "gruppe": ("blau", person(30, 56, 0.85) + person(70, 56, 0.85) + person(50, 46, 0.95)),
 "schreiben": ("blau", f'<path d="M28 72 L32 58 L64 26 L74 36 L42 68 Z" {W}/><path d="M24 80 H76" {S} stroke-width="5"/>'),
 "lesen": ("blau", f'<path d="M50 32 C42 26 30 26 20 28 V72 C30 70 42 70 50 76 C58 70 70 70 80 72 V28 C70 26 58 26 50 32 Z" {W}/><path d="M50 34 V74" stroke="#1F4E79" stroke-width="3"/>'),
 "computer": ("blau", f'<rect x="20" y="24" width="60" height="40" rx="4" {W}/><rect x="26" y="30" width="48" height="28" fill="#1F4E79"/><rect x="44" y="64" width="12" height="9" {W}/><rect x="34" y="73" width="32" height="6" rx="3" {W}/>'),
 "video": ("blau", f'<path d="M40 30 L72 50 L40 70 Z" {W}/>'),
 "hoeren": ("blau", f'<path d="M26 60 V50 a24 24 0 0 1 48 0 V60" {S} stroke-width="7"/><rect x="20" y="54" width="14" height="22" rx="5" {W}/><rect x="66" y="54" width="14" height="22" rx="5" {W}/>'),
 "hausaufgabe": ("blau", f'<path d="M50 20 L82 48 H72 V78 H28 V48 H18 Z" {W}/><rect x="44" y="58" width="12" height="20" fill="#1F4E79"/>'),
 "sprechen": ("blau", f'<path d="M22 30 h56 a6 6 0 0 1 6 6 v26 a6 6 0 0 1 -6 6 h-30 l-14 12 v-12 h-12 a6 6 0 0 1 -6 -6 v-26 a6 6 0 0 1 6 -6z" {W}/>'),
 "online": ("blau", f'<circle cx="50" cy="50" r="26" {S} stroke-width="5"/><ellipse cx="50" cy="50" rx="11" ry="26" {S} stroke-width="4"/><path d="M24 50 H76 M28 37 H72 M28 63 H72" {S} stroke-width="4"/>'),
}
os.makedirs(out, exist_ok=True)
for name, (col, g) in glyph.items():
    svg = f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100" width="100" height="100"><circle cx="50" cy="50" r="48" fill="{C[col]}"/>{g}</svg>'
    open(f"{out}/{name}.svg","w").write(svg)
    cairosvg.svg2png(bytestring=svg.encode(), write_to=f"{out}/{name}.png", output_width=256, output_height=256)
print(len(glyph))
