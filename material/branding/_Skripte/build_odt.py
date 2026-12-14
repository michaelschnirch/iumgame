#!/usr/bin/env python3
"""Erzeugt die IuM-Vorlagen als Flat-ODT (.fodt). Aufruf: build_odt.py <iconsdir> <lenadir> <outdir>"""
import base64, sys, os
from xml.sax.saxutils import escape as esc
from PIL import Image

ICONS, LENA, OUT = sys.argv[1:4]
os.makedirs(OUT, exist_ok=True)

# ---------- Farben (verbindlich) ----------
BLAU, BLAU_HELL = "#1F4E79", "#DEEAF6"
TEXT, GRAU, GRAU_HELL, LINIE = "#1A1A1A", "#595959", "#F2F2F2", "#7F7F7F"
BOX = {  # name: (randfarbe, hintergrund, titel, icon)
    "Merke":    (BLAU,      BLAU_HELL, "Merke",        "merke"),
    "Tipp":     ("#805600", "#FFF2CC", "Tipp",         "tipp"),
    "Achtung":  ("#8B1718", "#FBE5E5", "Achtung",      "achtung"),
    "Info":     (GRAU,      GRAU_HELL, "Info",         "info"),
    "Schnelle": ("#5B2C83", "#EEE6F5", "Für Schnelle", "schnelle"),
    "Loesung":  ("#2E6B30", "#E2EFDA", "Lösung",       "loesung"),
}
GRUEN = "#2E6B30"
BREITE = 17.5  # Textbreite in cm (A4, links 2,0 / rechts 1,5)
SCHULE = "Grimmelshausen-Gymnasium Offenburg"
AUTOR = "Michael Schnirch"

_img_n = [0]
def img(path, h_cm=None, w_cm=None, anchor="as-char", extra=""):
    _img_n[0] += 1
    with Image.open(path) as im:
        w, h = im.size
    if h_cm and not w_cm: w_cm = h_cm * w / h
    if w_cm and not h_cm: h_cm = w_cm * h / w
    data = base64.b64encode(open(path, "rb").read()).decode()
    style = "frAsChar" if anchor == "as-char" else ("frRechts" if anchor == "rechts" else "frLinks")
    a = "as-char" if anchor == "as-char" else "paragraph"
    pos = ' text:anchor-type="%s"' % a + ('' if a == "as-char" else ' svg:x="0cm" svg:y="0cm"')
    return (f'<draw:frame draw:style-name="{style}" draw:name="Bild{_img_n[0]}"{pos} svg:width="{w_cm:.2f}cm" svg:height="{h_cm:.2f}cm" draw:z-index="{_img_n[0]}"{extra}>'
            f'<draw:image><office:binary-data>{data}</office:binary-data></draw:image></draw:frame>')

def icon(name, h=0.5): return img(f"{ICONS}/{name}.png", h_cm=h)
def lena(pose, h=3.2, anchor="rechts"): return img(f"{LENA}/Lena_{pose}.png", h_cm=h, anchor=anchor)

def P(style, inner=""): return f'<text:p text:style-name="{style}">{inner}</text:p>'
def S(style, t): return f'<text:span text:style-name="{style}">{t}</text:span>'
TAB = "<text:tab/>"

def box(kind, *lines, titel=None):
    """Kasten aus Absatzvorlagen: Titelzeile mit Icon + Inhaltszeilen."""
    col, bg, t, ic = BOX[kind]
    out = P(f"IuM_{kind}_Titel", icon(ic, 0.55) + " " + esc(titel or t))
    for l in lines:
        out += P(f"IuM_{kind}", l)
    return out

# ---------- Stile ----------
def box_styles():
    s = ""
    for k, (col, bg, t, ic) in BOX.items():
        common = (f'fo:background-color="{bg}" fo:border-left="0.15cm solid {col}" '
                  f'fo:border-right="0.03cm solid {col}" fo:border-top="0.03cm solid {col}" fo:border-bottom="0.03cm solid {col}" '
                  f'fo:padding-left="0.3cm" fo:padding-right="0.25cm" fo:padding-top="0.12cm" fo:padding-bottom="0.12cm" '
                  f'fo:margin-left="0cm" fo:margin-right="0cm" style:join-border="true"')
        s += (f'<style:style style:name="IuM_{k}_Titel" style:display-name="IuM {t} – Titel" style:family="paragraph" style:parent-style-name="Standard" style:next-style-name="IuM_{k}" style:class="text">'
              f'<style:paragraph-properties {common} fo:margin-top="0.3cm" fo:margin-bottom="0cm" fo:keep-with-next="always"/>'
              f'<style:text-properties fo:color="{col}" fo:font-weight="bold" style:font-weight-complex="bold"/></style:style>')
        s += (f'<style:style style:name="IuM_{k}" style:display-name="IuM {t}" style:family="paragraph" style:parent-style-name="Standard" style:class="text">'
              f'<style:paragraph-properties {common} fo:margin-top="0cm" fo:margin-bottom="0.2cm"/></style:style>')
    return s

ICONPOS = 'style:vertical-pos="bottom" style:vertical-rel="baseline"' if os.environ.get("IUM_DOCX") else 'style:vertical-pos="middle" style:vertical-rel="text"'
STYLES = f'''
<office:font-face-decls>
 <style:font-face style:name="Liberation Sans" svg:font-family="'Liberation Sans'" style:font-family-generic="swiss" style:font-pitch="variable"/>
 <style:font-face style:name="Liberation Mono" svg:font-family="'Liberation Mono'" style:font-family-generic="modern" style:font-pitch="fixed"/>
 <style:font-face style:name="DejaVu Sans" svg:font-family="'DejaVu Sans'" style:font-family-generic="swiss" style:font-pitch="variable"/>
</office:font-face-decls>
<office:styles>
 <style:default-style style:family="graphic"><style:graphic-properties style:wrap="none"/></style:default-style>
 <style:default-style style:family="paragraph">
  <style:paragraph-properties style:tab-stop-distance="1.25cm" style:writing-mode="lr-tb"/>
  <style:text-properties style:font-name="Liberation Sans" fo:font-size="12pt" fo:color="{TEXT}" fo:language="de" fo:country="DE" style:font-name-complex="Liberation Sans" fo:hyphenate="false"/>
 </style:default-style>
 <style:default-style style:family="table"/>
 <style:style style:name="Standard" style:family="paragraph" style:class="text">
  <style:paragraph-properties fo:line-height="120%" fo:margin-top="0cm" fo:margin-bottom="0.2cm" style:contextual-spacing="false" fo:orphans="2" fo:widows="2"/>
 </style:style>
 <style:style style:name="Text_20_body" style:display-name="Text body" style:family="paragraph" style:parent-style-name="Standard" style:class="text"/>
 <style:style style:name="Title" style:family="paragraph" style:parent-style-name="Standard" style:next-style-name="Standard" style:class="chapter">
  <style:paragraph-properties fo:margin-top="0.1cm" fo:margin-bottom="0.25cm" fo:line-height="110%" fo:keep-with-next="always"/>
  <style:text-properties fo:font-size="20pt" fo:font-weight="bold" fo:color="{BLAU}" style:font-weight-complex="bold"/>
 </style:style>
 <style:style style:name="Heading_20_1" style:display-name="Heading 1" style:family="paragraph" style:parent-style-name="Standard" style:next-style-name="Standard" style:default-outline-level="1" style:class="text">
  <style:paragraph-properties fo:margin-top="0.45cm" fo:margin-bottom="0.15cm" fo:keep-with-next="always">
   <style:tab-stops><style:tab-stop style:position="{BREITE}cm" style:type="right"/></style:tab-stops>
  </style:paragraph-properties>
  <style:text-properties fo:font-size="14pt" fo:font-weight="bold" fo:color="{BLAU}" style:font-weight-complex="bold"/>
 </style:style>
 <style:style style:name="Heading_20_2" style:display-name="Heading 2" style:family="paragraph" style:parent-style-name="Standard" style:next-style-name="Standard" style:default-outline-level="2" style:class="text">
  <style:paragraph-properties fo:margin-top="0.3cm" fo:margin-bottom="0.1cm" fo:keep-with-next="always"/>
  <style:text-properties fo:font-size="12pt" fo:font-weight="bold" fo:color="{BLAU}" style:font-weight-complex="bold"/>
 </style:style>
 <style:style style:name="IuM_Teilaufgabe" style:display-name="IuM Teilaufgabe a) b)" style:family="paragraph" style:parent-style-name="Standard" style:list-style-name="IuM_Liste_Teilaufgaben" style:class="list">
  <style:paragraph-properties fo:margin-top="0.15cm">
   <style:tab-stops><style:tab-stop style:position="{BREITE-0.7}cm" style:type="right"/></style:tab-stops>
  </style:paragraph-properties>
 </style:style>
 <style:style style:name="IuM_Aufzaehlung" style:display-name="IuM Aufzählung" style:family="paragraph" style:parent-style-name="Standard" style:list-style-name="IuM_Liste_Punkte" style:class="list">
  <style:paragraph-properties fo:margin-bottom="0.1cm"/>
 </style:style>
 <style:style style:name="IuM_Ankreuzen" style:display-name="IuM Ankreuzen" style:family="paragraph" style:parent-style-name="Standard" style:list-style-name="IuM_Liste_Kaestchen" style:class="list">
  <style:paragraph-properties fo:margin-bottom="0.1cm"/>
 </style:style>
 <style:style style:name="IuM_Schreiblinie" style:display-name="IuM Schreiblinie" style:family="paragraph" style:parent-style-name="Standard" style:class="text">
  <style:paragraph-properties fo:line-height="100%" fo:margin-top="0.4cm" fo:margin-bottom="0cm">
   <style:tab-stops><style:tab-stop style:position="{BREITE-0.05}cm" style:type="right" style:leader-style="solid" style:leader-text="_"/></style:tab-stops>
  </style:paragraph-properties>
  <style:text-properties fo:color="{LINIE}"/>
 </style:style>
 <style:style style:name="IuM_Tabellenkopf" style:display-name="IuM Tabellenkopf" style:family="paragraph" style:parent-style-name="Standard" style:class="extra">
  <style:paragraph-properties fo:margin-bottom="0cm" fo:line-height="115%"/>
  <style:text-properties fo:font-size="11pt" fo:font-weight="bold" fo:color="{BLAU}" style:font-weight-complex="bold"/>
 </style:style>
 <style:style style:name="IuM_Tabelleninhalt" style:display-name="IuM Tabelleninhalt" style:family="paragraph" style:parent-style-name="Standard" style:class="extra">
  <style:paragraph-properties fo:margin-bottom="0cm" fo:line-height="115%"/>
  <style:text-properties fo:font-size="11pt"/>
 </style:style>
 <style:style style:name="IuM_Karte_Titel" style:display-name="IuM Karte Titel" style:family="paragraph" style:parent-style-name="Standard" style:class="extra">
  <style:paragraph-properties fo:text-align="center" fo:margin-bottom="0.15cm"/>
  <style:text-properties fo:font-size="14pt" fo:font-weight="bold" fo:color="{BLAU}" style:font-weight-complex="bold"/>
 </style:style>
 <style:style style:name="IuM_Karte" style:display-name="IuM Karte" style:family="paragraph" style:parent-style-name="Standard" style:class="extra">
  <style:paragraph-properties fo:text-align="center" fo:margin-bottom="0.1cm"/>
 </style:style>
 <style:style style:name="IuM_Sprechblase" style:display-name="IuM Lena sagt" style:family="paragraph" style:parent-style-name="Standard" style:class="extra">
  <style:paragraph-properties fo:margin-bottom="0.1cm"/>
 </style:style>
 <style:style style:name="IuM_Klein" style:display-name="IuM Kleingedrucktes" style:family="paragraph" style:parent-style-name="Standard" style:class="extra">
  <style:text-properties fo:font-size="9pt" fo:color="{GRAU}"/>
 </style:style>
 <style:style style:name="Header" style:family="paragraph" style:parent-style-name="Standard" style:class="extra">
  <style:paragraph-properties fo:margin-bottom="0.05cm" fo:line-height="100%">
   <style:tab-stops><style:tab-stop style:position="{BREITE}cm" style:type="right"/></style:tab-stops>
  </style:paragraph-properties>
  <style:text-properties fo:font-size="9.5pt" fo:color="{BLAU}" fo:font-weight="bold" style:font-weight-complex="bold"/>
 </style:style>
 <style:style style:name="IuM_Namenszeile" style:display-name="IuM Namenszeile" style:family="paragraph" style:parent-style-name="Standard" style:class="extra">
  <style:paragraph-properties fo:margin-top="0.15cm" fo:margin-bottom="0cm" fo:line-height="100%" fo:padding-bottom="0.12cm" fo:border-bottom="0.05cm solid {BLAU}" fo:border-top="none" fo:border-left="none" fo:border-right="none">
   <style:tab-stops>
    <style:tab-stop style:position="9.3cm" style:type="right" style:leader-style="solid" style:leader-text="_"/>
    <style:tab-stop style:position="13.2cm" style:type="right" style:leader-style="solid" style:leader-text="_"/>
    <style:tab-stop style:position="{BREITE}cm" style:type="right" style:leader-style="solid" style:leader-text="_"/>
   </style:tab-stops>
  </style:paragraph-properties>
  <style:text-properties fo:font-size="10pt" fo:color="{TEXT}"/>
 </style:style>
 <style:style style:name="IuM_Kopflinie" style:display-name="IuM Kopfzeile Folgeseite" style:family="paragraph" style:parent-style-name="Header" style:class="extra">
  <style:paragraph-properties fo:padding-bottom="0.12cm" fo:border-bottom="0.05cm solid {BLAU}" fo:border-top="none" fo:border-left="none" fo:border-right="none"/>
 </style:style>
 <style:style style:name="Footer" style:family="paragraph" style:parent-style-name="Standard" style:class="extra">
  <style:paragraph-properties fo:margin-bottom="0.02cm" fo:line-height="100%" fo:padding-top="0.12cm" fo:border-top="0.02cm solid {LINIE}" fo:border-bottom="none" fo:border-left="none" fo:border-right="none">
   <style:tab-stops><style:tab-stop style:position="{BREITE}cm" style:type="right"/></style:tab-stops>
  </style:paragraph-properties>
  <style:text-properties fo:font-size="8.5pt" fo:color="{GRAU}"/>
 </style:style>
 <style:style style:name="IuM_Lizenzzeile" style:display-name="IuM Lizenzzeile" style:family="paragraph" style:parent-style-name="Standard" style:class="extra">
  <style:paragraph-properties fo:margin-bottom="0cm" fo:line-height="100%"/>
  <style:text-properties fo:font-size="7.5pt" fo:color="{GRAU}"/>
 </style:style>
 {box_styles()}
 <style:style style:name="IuM_Fachbegriff" style:display-name="IuM Fachbegriff" style:family="text"><style:text-properties fo:font-weight="bold" fo:color="{BLAU}" style:font-weight-complex="bold"/></style:style>
 <style:style style:name="IuM_Operator" style:display-name="IuM Operator" style:family="text"><style:text-properties fo:font-weight="bold" style:font-weight-complex="bold"/></style:style>
 <style:style style:name="IuM_Punkte" style:display-name="IuM Punkte" style:family="text"><style:text-properties fo:font-size="10pt" fo:font-weight="bold" fo:color="{GRAU}" style:font-weight-complex="bold"/></style:style>
 <style:style style:name="IuM_Loesungstext" style:display-name="IuM Lösungstext" style:family="text"><style:text-properties fo:color="{GRUEN}" fo:font-style="italic"/></style:style>
 <style:style style:name="IuM_Taste" style:display-name="IuM Taste/Menü" style:family="text"><style:text-properties style:font-name="Liberation Mono" fo:font-size="10.5pt" fo:background-color="#E7E6E6" fo:font-weight="bold"/></style:style>
 <style:style style:name="IuM_Stempel_Loesung" style:display-name="IuM Stempel Lösung" style:family="text"><style:text-properties fo:color="#FFFFFF" fo:background-color="{GRUEN}" fo:font-weight="bold" fo:font-size="10pt"/></style:style>
 <style:style style:name="IuM_Nummer" style:display-name="IuM Listennummer" style:family="text"><style:text-properties fo:font-weight="bold" fo:color="{BLAU}" style:font-weight-complex="bold"/></style:style>
 <style:style style:name="IuM_Kaestchen" style:family="text"><style:text-properties style:font-name="DejaVu Sans" fo:font-size="13pt" fo:color="{BLAU}"/></style:style>
 <text:list-style style:name="IuM_Liste_Teilaufgaben" style:display-name="IuM Liste a) b)">
  <text:list-level-style-number text:level="1" text:style-name="IuM_Nummer" style:num-suffix=")" style:num-format="a">
   <style:list-level-properties text:list-level-position-and-space-mode="label-alignment"><style:list-level-label-alignment text:label-followed-by="listtab" text:list-tab-stop-position="0.7cm" fo:text-indent="-0.7cm" fo:margin-left="0.7cm"/></style:list-level-properties>
  </text:list-level-style-number>
 </text:list-style>
 <text:list-style style:name="IuM_Liste_Punkte" style:display-name="IuM Liste Punkte">
  <text:list-level-style-bullet text:level="1" text:style-name="IuM_Nummer" text:bullet-char="•">
   <style:list-level-properties text:list-level-position-and-space-mode="label-alignment"><style:list-level-label-alignment text:label-followed-by="listtab" text:list-tab-stop-position="0.6cm" fo:text-indent="-0.5cm" fo:margin-left="0.6cm"/></style:list-level-properties>
   <style:text-properties style:font-name="Liberation Sans"/>
  </text:list-level-style-bullet>
 </text:list-style>
 <text:list-style style:name="IuM_Liste_Kaestchen" style:display-name="IuM Liste Ankreuzen">
  <text:list-level-style-bullet text:level="1" text:style-name="IuM_Kaestchen" text:bullet-char="☐">
   <style:list-level-properties text:list-level-position-and-space-mode="label-alignment"><style:list-level-label-alignment text:label-followed-by="listtab" text:list-tab-stop-position="0.8cm" fo:text-indent="-0.7cm" fo:margin-left="0.8cm"/></style:list-level-properties>
   <style:text-properties style:font-name="DejaVu Sans"/>
  </text:list-level-style-bullet>
 </text:list-style>
 <style:style style:name="frAsChar" style:family="graphic"><style:graphic-properties {ICONPOS} fo:margin-left="0cm" fo:margin-right="0.05cm"/></style:style>
</office:styles>
'''

AUTO = f'''
<office:automatic-styles>
 <style:page-layout style:name="pmA4">
  <style:page-layout-properties fo:page-width="21cm" fo:page-height="29.7cm" style:print-orientation="portrait" fo:margin-top="1.0cm" fo:margin-bottom="0.8cm" fo:margin-left="2cm" fo:margin-right="1.5cm"/>
  <style:header-style><style:header-footer-properties fo:min-height="0cm" fo:margin-bottom="0.45cm"/></style:header-style>
  <style:footer-style><style:header-footer-properties fo:min-height="0cm" fo:margin-top="0.4cm"/></style:footer-style>
 </style:page-layout>
 <style:style style:name="Tab" style:family="table"><style:table-properties style:width="{BREITE}cm" table:align="left" fo:margin-top="0.1cm" fo:margin-bottom="0.25cm"/></style:style>
 <style:style style:name="ZKopf" style:family="table-cell"><style:table-cell-properties fo:background-color="{BLAU_HELL}" fo:padding="0.12cm" fo:border="0.03cm solid {LINIE}"/></style:style>
 <style:style style:name="ZInhalt" style:family="table-cell"><style:table-cell-properties fo:padding="0.12cm" fo:border="0.03cm solid {LINIE}" style:vertical-align="top"/></style:style>
 <style:style style:name="ZHoch" style:family="table-row"><style:table-row-properties style:min-row-height="1.1cm"/></style:style>
 <style:style style:name="ZKarte" style:family="table-cell"><style:table-cell-properties fo:padding="0.35cm" fo:border="0.03cm dashed {LINIE}" style:vertical-align="middle"/></style:style>
 <style:style style:name="ZKarteRow" style:family="table-row"><style:table-row-properties style:min-row-height="5.5cm" fo:keep-together="always"/></style:style>
 <style:style style:name="ZLeer" style:family="table-cell"><style:table-cell-properties fo:padding="0.1cm" fo:border="none" style:vertical-align="middle"/></style:style>
 <style:style style:name="ZBlase" style:family="table-cell"><style:table-cell-properties fo:padding="0.25cm" fo:background-color="#FFF2CC" fo:border="0.03cm solid #805600" style:vertical-align="middle"/></style:style>
 <style:style style:name="ZSumme" style:family="table-cell"><style:table-cell-properties fo:background-color="{BLAU_HELL}" fo:padding="0.12cm" fo:border="0.05cm solid {BLAU}"/></style:style>
 <style:style style:name="frRechts" style:family="graphic"><style:graphic-properties style:wrap="parallel" style:number-wrapped-paragraphs="no-limit" style:horizontal-pos="right" style:horizontal-rel="paragraph" style:vertical-pos="top" style:vertical-rel="paragraph" fo:margin-left="0.3cm" fo:margin-right="0cm" fo:margin-top="0cm" fo:margin-bottom="0.1cm"/></style:style>
 <style:style style:name="frLinks" style:family="graphic"><style:graphic-properties style:wrap="parallel" style:horizontal-pos="left" style:horizontal-rel="paragraph" style:vertical-pos="top" style:vertical-rel="paragraph-content" fo:margin-left="0cm" fo:margin-right="0.3cm"/></style:style>
 COLSTYLES
</office:automatic-styles>
'''

def colstyles(widths_by_name):
    s = ""
    for name, w in widths_by_name.items():
        s += f'<style:style style:name="{name}" style:family="table-column"><style:table-column-properties style:column-width="{w}cm"/></style:style>'
    return s

COLS = {}
def table(name, widths, rows, head=True, rowstyle=None, cellstyle="ZInhalt", headstyle="ZKopf"):
    """rows: Liste von Listen mit Zellinhalt (bereits als XML-Absätze oder Text)."""
    out = f'<table:table table:name="{name}" table:style-name="Tab">'
    for i, w in enumerate(widths):
        cn = f"{name}.C{i}"
        COLS[cn] = w
        out += f'<table:table-column table:style-name="{cn}"/>'
    for r, row in enumerate(rows):
        rs = f' table:style-name="{rowstyle}"' if (rowstyle and not (head and r == 0)) else ""
        out += f'<table:table-row{rs}>'
        for c in row:
            st = headstyle if (head and r == 0) else cellstyle
            pst = "IuM_Tabellenkopf" if (head and r == 0) else "IuM_Tabelleninhalt"
            content = c if c.startswith("<") else P(pst, esc(c))
            out += f'<table:table-cell table:style-name="{st}" office:value-type="string">{content}</table:table-cell>'
        out += '</table:table-row>'
    return out + '</table:table>'

def lena_sagt(pose, *saetze):
    """Lena links, Sprechblase rechts (Tabelle ohne Rahmen)."""
    name = f"LenaSagt{_img_n[0]}"
    COLS[f"{name}.C0"] = 2.6; COLS[f"{name}.C1"] = BREITE - 2.6
    t = f'<table:table table:name="{name}" table:style-name="Tab"><table:table-column table:style-name="{name}.C0"/><table:table-column table:style-name="{name}.C1"/><table:table-row>'
    t += f'<table:table-cell table:style-name="ZLeer" office:value-type="string">{P("IuM_Tabelleninhalt", lena(pose, 3.0, "as-char"))}</table:table-cell>'
    t += f'<table:table-cell table:style-name="ZBlase" office:value-type="string">'
    t += P("IuM_Tipp_Titel".replace("IuM_Tipp_Titel", "IuM_Sprechblase"), S("IuM_Fachbegriff", "Lena sagt:"))
    for s in saetze: t += P("IuM_Sprechblase", s)
    return t + '</table:table-cell></table:table-row></table:table>'

# ---------- Kopf- und Fußzeilen ----------
def masters(kopf_links, kopf_rechts, fuss_mitte, lizenz, namenszeile=True, loesung=False):
    rechts = S("IuM_Stempel_Loesung", "  LÖSUNG  ") if loesung else esc(kopf_rechts)
    name = (P("IuM_Namenszeile", f"Name:{TAB}   Klasse:{TAB}   Datum:{TAB}") if namenszeile and not loesung
            else "")
    kopf1 = P("Header" if name else "IuM_Kopflinie", f"{esc(kopf_links)}{TAB}{rechts}") + name
    kopfN = P("IuM_Kopflinie", f"{esc(kopf_links)}{TAB}{rechts}")
    fuss = (P("Footer", f"{esc(fuss_mitte)}{TAB}Seite <text:page-number text:select-page=\"current\">1</text:page-number> von <text:page-count>1</text:page-count>")
            + P("IuM_Lizenzzeile", lizenz))
    return f'''<office:master-styles>
 <style:master-page style:name="Standard" style:page-layout-name="pmA4"><style:header>{kopfN}</style:header><style:footer>{fuss}</style:footer></style:master-page>
 <style:master-page style:name="First_20_Page" style:display-name="First Page" style:page-layout-name="pmA4" style:next-style-name="Standard"><style:header>{kopf1}</style:header><style:footer>{fuss}</style:footer></style:master-page>
</office:master-styles>'''

def document(path, title, body, **mkw):
    COLS_LOCAL = dict(COLS)
    auto = AUTO.replace("COLSTYLES", colstyles(COLS_LOCAL) +
        '<style:style style:name="PErst" style:family="paragraph" style:parent-style-name="Title" style:master-page-name="First_20_Page"/>')
    doc = f'''<?xml version="1.0" encoding="UTF-8"?>
<office:document xmlns:office="urn:oasis:names:tc:opendocument:xmlns:office:1.0" xmlns:style="urn:oasis:names:tc:opendocument:xmlns:style:1.0" xmlns:text="urn:oasis:names:tc:opendocument:xmlns:text:1.0" xmlns:table="urn:oasis:names:tc:opendocument:xmlns:table:1.0" xmlns:draw="urn:oasis:names:tc:opendocument:xmlns:drawing:1.0" xmlns:fo="urn:oasis:names:tc:opendocument:xmlns:xsl-fo-compatible:1.0" xmlns:xlink="http://www.w3.org/1999/xlink" xmlns:dc="http://purl.org/dc/elements/1.1/" xmlns:meta="urn:oasis:names:tc:opendocument:xmlns:meta:1.0" xmlns:svg="urn:oasis:names:tc:opendocument:xmlns:svg-compatible:1.0" xmlns:loext="urn:org:documentfoundation:names:experimental:office:xmlns:loext:1.0" office:version="1.3" office:mimetype="application/vnd.oasis.opendocument.text">
<office:meta><dc:title>{esc(title)}</dc:title><meta:initial-creator>{AUTOR}</meta:initial-creator><dc:language>de-DE</dc:language></office:meta>
{STYLES}{auto}{masters(**mkw)}
<office:body><office:text>{body}</office:text></office:body></office:document>'''
    open(path, "w", encoding="utf-8").write(doc)
    COLS.clear()

def titel(t, pose=None, h=3.0):
    """Erster Absatz: Titel + optional Lena rechts. Setzt Seitenvorlage 'First Page'."""
    return P("PErst", (lena(pose, h) if pose else "") + esc(t))

LIZ_EIGEN = f"Lizenz: CC BY-NC-SA 4.0 · {AUTOR} · Lena und Icons: eigene Gestaltung (KI-gestützt)"
def aufgabe(nr, t, sozial=None, punkte=None):
    ic = icon(sozial) + " " if sozial else ""
    pk = f"{TAB}{S('IuM_Punkte', f'___ / {punkte} P.')}" if punkte else ""
    return P("Heading_20_1", f"{ic}Aufgabe {nr}: {esc(t)}{pk}")
def linien(n): return "".join(P("IuM_Schreiblinie", TAB) for _ in range(n))
def ta(text, punkte=None):
    pk = f" {S('IuM_Punkte', f'({punkte} P.)')}" if punkte else ""
    return P("IuM_Teilaufgabe", text + pk)
def liste(stil, items):
    return f'<text:list text:style-name="{ {"IuM_Teilaufgabe":"IuM_Liste_Teilaufgaben","IuM_Aufzaehlung":"IuM_Liste_Punkte","IuM_Ankreuzen":"IuM_Liste_Kaestchen"}[stil] }">' + "".join(f'<text:list-item>{P(stil, i)}</text:list-item>' for i in items) + '</text:list>'

# ======================= 1) Arbeitsblatt =======================
OP = lambda w: S("IuM_Operator", w)
FB = lambda w: S("IuM_Fachbegriff", w)
body = (titel("Titel des Arbeitsblatts", "winkt", 3.0)
 + P("Standard", "Hier steht eine kurze Einleitung: worum es geht und was die Schülerinnen und Schüler am Ende können. Zwei bis drei Sätze reichen. "
     f"Wichtige {FB('Fachbegriffe')} werden blau und fett gesetzt (Zeichenvorlage „IuM Fachbegriff“).")
 + aufgabe(1, "Lies und markiere", "lesen")
 + P("Standard", f"Die Aufgabenüberschrift nutzt die Vorlage „Überschrift 1“. Davor steht ein Icon für die Arbeitsform. {OP('Lies')} den Text und {OP('markiere')} die Fachbegriffe. Operatoren sind fett.")
 + liste("IuM_Teilaufgabe", ["Teilaufgaben nutzen die Absatzvorlage „IuM Teilaufgabe a) b)“.", "Die Nummerierung läuft automatisch weiter."])
 + box("Merke", f"Ein Merkkasten enthält das, was ins Heft gehört: höchstens drei Sätze und eine klare Regel. Beispiel: Ein {FB('Algorithmus')} ist eine eindeutige Schritt-für-Schritt-Anleitung.")
 + aufgabe(2, "Partnerarbeit am Computer", "partner")
 + P("Standard", "Arbeite mit deinem Partner oder deiner Partnerin. Tragt eure Ergebnisse in die Tabelle ein.")
 + table("Tabelle1", [4.5, 6.5, 6.5], [["Frage", "Seite A", "Seite B"], ["WER steckt dahinter?", "", ""], ["WANN wurde es geschrieben?", "", ""]], rowstyle="ZHoch")
 + box("Tipp", f"Mit {S('IuM_Taste','Strg')} + {S('IuM_Taste','Z')} machst du den letzten Schritt rückgängig. Tasten und Menüpunkte bekommen die Zeichenvorlage „IuM Taste/Menü“.", titel="Tipp")
 + aufgabe(3, "Begründe deine Meinung", "schreiben")
 + P("Standard", f"{OP('Begründe')} in zwei Sätzen, welcher Seite du mehr vertraust.")
 + linien(3)
 + lena_sagt("denkt", "Lena begleitet die Blätter mit Fragen, Tipps oder einem Lob. Sie steht in einer Tabelle ohne Rahmen, damit das Layout in Word, LibreOffice und IServ Office gleich bleibt.")
 + aufgabe(4, "Kreuze an", "einzel")
 + liste("IuM_Ankreuzen", ["Ankreuz-Antworten nutzen die Absatzvorlage „IuM Ankreuzen“.", "Das Kästchen erscheint automatisch."])
 + box("Achtung", "Warnungen und typische Fehler kommen in den roten Kasten. Sparsam einsetzen: höchstens einmal pro Blatt.")
 + box("Info", "Material, Quellen oder Links zum Weiterlesen. Für Links lieber einen QR-Code und eine kurze Adresse angeben.", titel="Material")
 + box("Schnelle", "Eine Zusatzaufgabe für alle, die früher fertig sind.")
)
document(f"{OUT}/IuM_Vorlage_Arbeitsblatt.fodt", "IuM Vorlage Arbeitsblatt", body,
         kopf_links="IuM 5  |  E2 Suchen, finden, prüfen", kopf_rechts="AB E2-1",
         fuss_mitte=f"{SCHULE} · IuM Klasse 5 · AB E2-1 Titel", lizenz=LIZ_EIGEN)

# ======================= 2) Lösung =======================
L = lambda t: S("IuM_Loesungstext", t)
body = (titel("Titel des Arbeitsblatts – Lösung")
 + P("Standard", "Lösungsblätter haben dasselbe Layout wie das Arbeitsblatt. Im Kopf steht der grüne Stempel LÖSUNG, die Antworten sind grün und kursiv (Zeichenvorlage „IuM Lösungstext“).")
 + aufgabe(1, "Lies und markiere", "lesen")
 + liste("IuM_Teilaufgabe", [L("Erwartete Antwort zu a)"), L("Erwartete Antwort zu b)")])
 + aufgabe(2, "Partnerarbeit am Computer", "partner")
 + table("Tabelle1", [4.5, 6.5, 6.5], [["Frage", "Seite A", "Seite B"], ["WER steckt dahinter?", P("IuM_Tabelleninhalt", L("Name einer Ärztin, Impressum vorhanden")), P("IuM_Tabelleninhalt", L("kein Name, kein Impressum"))]], rowstyle="ZHoch")
 + aufgabe(3, "Begründe deine Meinung", "schreiben")
 + P("Standard", L("Musterlösung: Seite A, weil …"))
 + box("Loesung", "Hinweise für die Lehrkraft: Varianten, die auch richtig sind, und typische Fehler.", titel="Hinweise zur Korrektur")
)
document(f"{OUT}/IuM_Vorlage_Loesung.fodt", "IuM Vorlage Lösung", body,
         kopf_links="IuM 5  |  E2 Suchen, finden, prüfen", kopf_rechts="", loesung=True,
         fuss_mitte=f"{SCHULE} · IuM Klasse 5 · AB E2-1 Titel – Lösung", lizenz=LIZ_EIGEN)

# ======================= 3) Klassenarbeit =======================
body = (titel("Klassenarbeit – Informatik und Medienbildung")
 + table("Rahmen", [5.0, 5.0, 7.5], [[P("IuM_Tabelleninhalt", f"{FB('Bearbeitungszeit:')} 45 Min."), P("IuM_Tabelleninhalt", f"{FB('Hilfsmittel:')} keine"), P("IuM_Tabelleninhalt", f"{FB('Punkte:')} ___ / 40   {FB('Note:')} ____")]], head=False, cellstyle="ZSumme")
 + P("Standard", f"Lies jede Aufgabe genau. Achte auf die Aufgabenwörter: {OP('Nenne')} = kurz aufzählen · {OP('Erkläre')} = sagen, wie oder warum · {OP('Beurteile')} = deine Meinung mit Gründen.")
 + aufgabe(1, "Codes überall", punkte=8)
 + liste("IuM_Teilaufgabe", [f"{OP('Nenne')} zwei Codes, die ohne Computer funktionieren. {S('IuM_Punkte','(2 P.)')}", f"{OP('Erkläre')}, wozu ein Strichcode im Supermarkt dient. {S('IuM_Punkte','(3 P.)')}"])
 + linien(3)
 + aufgabe(2, "Programmieren", punkte=12)
 + P("Standard", "Aufgabentext …")
 + linien(4)
 + P("Heading_20_1", "Punkteübersicht")
 + table("Punkte", [3.5, 2.8, 2.8, 2.8, 2.8, 2.8], [["Aufgabe", "1", "2", "3", "4", "Summe"], ["möglich", "8", "12", "8", "12", "40"], ["erreicht", "", "", "", "", ""]], rowstyle="ZHoch")
 + P("Standard", lena("daumen", 2.6) + S("IuM_Fachbegriff", "Viel Erfolg!"))
)
document(f"{OUT}/IuM_Vorlage_Klassenarbeit.fodt", "IuM Vorlage Klassenarbeit", body,
         kopf_links="IuM 6  |  Klassenarbeit Nr. 1 (E6–E9)", kopf_rechts="",
         fuss_mitte=f"{SCHULE} · IuM Klasse 6 · Klassenarbeit E6–E9", lizenz=LIZ_EIGEN)

# ======================= 4) Bewertungsbogen =======================
krit = [["Bereich", "Kriterium", "max.", "erreicht"],
        ["A Inhalt", "Inhalt passt zur Aufgabe, ist richtig und vollständig.", "5", ""],
        ["B Wirkung", "Die Wirkungsabsicht ist erkennbar, die Gestaltung unterstützt sie.", "5", ""],
        ["C Quellen", "Bilder und Texte haben Quelle und Lizenz.", "4", ""],
        ["D Werkzeug", "Austauschbarer Block, z. B. Impress: Folienlayout, Bild, Text.", "4", ""],
        ["E Abgabe", "Datei sinnvoll benannt und richtig abgegeben.", "2", ""],
        [P("IuM_Tabellenkopf", "Summe"), "", P("IuM_Tabellenkopf", "20"), ""]]
body = (titel("Bewertungsbogen – Praktische Prüfung")
 + P("Standard", f"{FB('Thema:')} ______________________________    {FB('Medium:')} Präsentation")
 + table("Kriterien", [3.0, 10.5, 1.8, 2.2], krit, rowstyle="ZHoch")
 + P("Heading_20_2", "Das klappt schon gut:") + linien(2)
 + P("Heading_20_2", "Daran kannst du noch arbeiten:") + linien(2)
 + P("Standard", f"{FB('Note:')} ________     {FB('Datum, Unterschrift:')} ______________________")
)
document(f"{OUT}/IuM_Vorlage_Bewertungsbogen.fodt", "IuM Vorlage Bewertungsbogen", body,
         kopf_links="IuM 6  |  E10 Medienprodukte", kopf_rechts="BB E10-1",
         fuss_mitte=f"{SCHULE} · IuM Klasse 6 · Bewertungsbogen E10", lizenz=LIZ_EIGEN)

# ======================= 5) Kopiervorlage =======================
def karte(t, txt): return P("IuM_Karte_Titel", esc(t)) + P("IuM_Karte", esc(txt))
body = (titel("Kopiervorlage: Titel")
 + P("IuM_Klein", "✂ Entlang der gestrichelten Linien ausschneiden. Tipp: auf farbiges Papier kopieren, dann sind die Karten im Raum leicht zu unterscheiden.")
 + table("Karten", [BREITE/2, BREITE/2],
         [[karte("Karte 1", "Kurzer Text oder Rolle"), karte("Karte 2", "Kurzer Text oder Rolle")],
          [karte("Karte 3", "Kurzer Text oder Rolle"), karte("Karte 4", "Kurzer Text oder Rolle")],
          [karte("Karte 5", "Kurzer Text oder Rolle"), karte("Karte 6", "Kurzer Text oder Rolle")],
          [karte("Karte 7", "Kurzer Text oder Rolle"), karte("Karte 8", "Kurzer Text oder Rolle")]],
         head=False, rowstyle="ZKarteRow", cellstyle="ZKarte")
)
document(f"{OUT}/IuM_Vorlage_Kopiervorlage.fodt", "IuM Vorlage Kopiervorlage", body,
         kopf_links="IuM 6  |  E9 Internet und soziale Medien", kopf_rechts="KV E9-1", namenszeile=False,
         fuss_mitte=f"{SCHULE} · IuM Klasse 6 · KV E9-1 Titel", lizenz=LIZ_EIGEN)
print("fertig")
