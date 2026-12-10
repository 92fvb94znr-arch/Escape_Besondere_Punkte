"""Durchspieltest des Prototyps (Wachstube, R2) mit Playwright/Chromium.
Desktop 1920×1080 (Maus) und iPad-Größe 1180×820 (Touch-Emulation).
Aufruf: python3 tests/e2e/play.py   (startet selbst einen lokalen Server)
"""
import subprocess, sys, time, pathlib, json
from playwright.sync_api import sync_playwright

ROOT = pathlib.Path(__file__).resolve().parents[2]
OUT = ROOT / 'tests' / 'e2e' / 'shots'; OUT.mkdir(parents=True, exist_ok=True)
PORT = 8765
results = []

def check(name, cond):
    results.append((name, bool(cond)))
    print(('PASS ' if cond else 'FAIL ') + name)

def stage_click(page, x, y, touch):
    """Klick in Bühnenkoordinaten (1920×1080) – rechnet auf den Bildschirm um."""
    box = page.locator('#stage').bounding_box()
    k = box['width'] / 1920
    px, py = box['x'] + x * k, box['y'] + y * k
    if touch: page.touchscreen.tap(px, py)
    else: page.mouse.click(px, py)

def run(p, label, viewport, touch, url):
    b = p.chromium.launch()
    ctx = b.new_context(viewport=viewport, has_touch=touch, is_mobile=False, device_scale_factor=1)
    page = ctx.new_page()
    errors = []
    page.on('pageerror', lambda e: errors.append(str(e)))
    page.on('console', lambda m: errors.append(m.text) if m.type == 'error' else None)
    page.goto(url)
    page.wait_for_selector('#btn-new')
    page.screenshot(path=str(OUT / f'{label}-01-start.png'))
    tap = (lambda sel: page.tap(sel)) if touch else (lambda sel: page.click(sel))
    tap('#btn-new')
    # Prolog: Untertitel antippen bis zum Ende
    page.wait_for_selector('#subtitle:not([hidden])')
    page.screenshot(path=str(OUT / f'{label}-02-prolog.png'))
    for _ in range(6):
        if page.locator('#subtitle').is_hidden(): break
        tap('#subtitle'); page.wait_for_timeout(150)
    check(f'{label}: Prolog lässt sich durchtippen', page.locator('#subtitle').is_hidden())
    page.screenshot(path=str(OUT / f'{label}-03-wachstube.png'))

    # Barograph
    if touch:
        stage_click(page, 1020, 560, True); page.wait_for_timeout(100)
        check(f'{label}: erstes Antippen zeigt nur den Namen', page.locator('#label').is_visible() and page.locator('section#panel').is_hidden())
    stage_click(page, 1020, 560, touch)
    check(f'{label}: Barograph öffnet Info', page.locator('section#panel .info').is_visible())
    tap('section#panel .close')

    def use(x, y):
        if touch: stage_click(page, x, y, True)
        stage_click(page, x, y, touch)

    # Zeitschloss ohne Logbuch, Schublade zu
    use(1315, 470)
    check(f'{label}: Zeitschloss ohne Logbuch nicht bedienbar', 'Logbuch' in page.locator('#toast').inner_text() and page.locator('section#panel').is_hidden())
    use(540, 745)
    check(f'{label}: Schublade zunächst zu', 'Messingschlitze' in page.locator('#toast').inner_text())

    # R1: Streifen aufsammeln, Leuchttisch
    use(575, 888)
    check(f'{label}: Streifen aufgesammelt', 'Leuchttisch' in page.locator('#toast').inner_text())
    page.screenshot(path=str(OUT / f'{label}-03b-leuchttisch.png'))
    use(700, 620)
    page.wait_for_selector('.r1')
    def put(n, k):
        tap(f'.strip-card.tend[data-n="{n}"]'); tap(f'.slot[data-k="{k}"]')
    put('1', 'A'); put('3', 'B'); put('4', 'C'); put('2', 'D')
    page.screenshot(path=str(OUT / f'{label}-03c-r1-falsch.png'))
    tap('.r1 .check')
    check(f'{label}: R1 falsche Zuordnung abgelehnt', 'klemmt' in page.locator('.r1 .feedback').inner_text())
    # zwei Plätze leeren und richtig belegen
    tap('.slot[data-k="A"]'); tap('.slot[data-k="B"]')
    put('3', 'A'); put('1', 'B')
    tap('.r1 .check')
    check(f'{label}: R1 richtige Zuordnung', 'springt auf' in page.locator('.r1 .feedback').inner_text())
    page.wait_for_timeout(2600)
    check(f'{label}: Panel nach R1 geschlossen', page.locator('section#panel').is_hidden())
    use(540, 745)
    check(f'{label}: Logbuch aus der Schublade', page.locator('#hud-tray [data-id="W4"]').count() == 1)
    page.screenshot(path=str(OUT / f'{label}-03d-schublade.png'))

    # Zeitschloss
    use(1315, 470)
    page.wait_for_selector('.r2')
    page.screenshot(path=str(OUT / f'{label}-04-r2.png'))
    check(f'{label}: Uhr startet auf 10:00', page.locator('.digital').inner_text() == '10:00')

    def set_time(target_h, target_m):
        # über die Knöpfe stellen (zuverlässig, auch für Tastatur-/Touchnutzer)
        cur = page.locator('.digital').inner_text()
        h, m = map(int, cur.split(':')); h %= 12
        diff = ((target_h % 12) * 60 + target_m) - (h * 60 + m)
        diff %= 720
        while diff >= 60: tap('.clockbuttons [data-d="60"]'); diff -= 60
        while diff > 0: tap('.clockbuttons [data-d="15"]'); diff -= 15

    set_time(0, 0); tap('.check')
    fb = page.locator('.feedback').inner_text()
    check(f'{label}: 00:00 liefert Sattel-Rückmeldung', 'Mitternacht' in fb)
    page.screenshot(path=str(OUT / f'{label}-05-r2-sattel.png'))
    page.wait_for_timeout(900)
    check(f'{label}: Zeiger springt nach Sattel zurück', page.locator('.digital').inner_text() == '10:00')

    # Hinweis Stufe 1, dann Stufe 2 nach weiterem Fehlversuch
    tap('#hud-radio'); tap('#take-hint')
    check(f'{label}: Hinweis 1 erscheint', 'Tendenz still' in page.locator('#radio').inner_text())
    check(f'{label}: Hinweis 2 noch gesperrt', page.locator('#take-hint').count() == 0)
    tap('#radio-close')
    set_time(6, 0); tap('.check')
    check(f'{label}: 06:00 liefert Bezugs-Rückmeldung', '22 Uhr' in page.locator('.feedback').inner_text())
    page.wait_for_timeout(800)
    tap('#hud-radio')
    check(f'{label}: Hinweis 2 nach Fehlversuch frei', page.locator('#take-hint').count() == 1)
    tap('#take-hint')
    check(f'{label}: Hinweis 2 erscheint', 'Stationshandbuch' in page.locator('#radio').inner_text())
    page.screenshot(path=str(OUT / f'{label}-06-funk.png'))
    tap('#radio-close')
    set_time(2, 15); tap('.check')
    check(f'{label}: 02:15 wird abgelehnt', 'rastet nicht ein' in page.locator('.feedback').inner_text())
    set_time(4, 0); tap('.check')
    check(f'{label}: 04:00 ist richtig', 'viermal' in page.locator('.feedback').inner_text())
    page.wait_for_timeout(3600)
    check(f'{label}: Panel schließt nach Lösung', page.locator('section#panel').is_hidden())
    check(f'{label}: Stationsuhr auf 23:40', '23:40' in page.locator('#hud-clock').inner_text())
    page.wait_for_timeout(3000)
    page.screenshot(path=str(OUT / f'{label}-07-schrank-offen.png'))
    # Funkspruch V2 wegtippen
    for _ in range(5):
        if page.locator('#subtitle').is_hidden(): break
        tap('#subtitle'); page.wait_for_timeout(150)

    # Schlüssel nehmen, Tür öffnen
    if touch: stage_click(page, 1315, 560, True)
    stage_click(page, 1315, 560, touch)
    check(f'{label}: Schlüssel im Inventar', page.locator('#hud-tray [data-id="W7"]').count() == 1)
    if touch: stage_click(page, 1560, 600, True)
    stage_click(page, 1560, 600, touch)
    check(f'{label}: Tür ohne Auswahl bleibt zu', 'Abgeschlossen' in page.locator('#toast').inner_text())
    tap('#hud-tray [data-id="W7"]')
    stage_click(page, 1560, 600, touch)
    check(f'{label}: Tür öffnet mit Schlüssel', 'springt auf' in page.locator('#toast').inner_text())
    page.screenshot(path=str(OUT / f'{label}-08-tuer-offen.png'))

    # Merkkarte: erst falsch, dann richtig
    tap('#hud-notebook')
    page.wait_for_selector('.cardtext')
    page.screenshot(path=str(OUT / f'{label}-09-merkkarte.png'))
    wrong = ['Anstieg', '0', 'f′(x) = 0', 'Anwärter', 'positiv', 'notwendiges']
    right = ['Anstieg', '0', 'f′(x) = 0', 'Anwärter', 'negativ', 'notwendiges']
    for i, w in enumerate(wrong):
        page.locator(f'.word[data-w="{w}"]').first.click() if not touch else page.locator(f'.word[data-w="{w}"]').first.tap()
        tap(f'.gap[data-g="{i}"]')
    tap('#card-check')
    check(f'{label}: falsches Wort fällt zurück', page.locator('.gap[data-g="4"]').inner_text().strip() == '……')
    page.locator('.word[data-w="negativ"]').first.click() if not touch else page.locator('.word[data-w="negativ"]').first.tap()
    tap('.gap[data-g="4"]'); tap('#card-check')
    check(f'{label}: Merkkarte eingeheftet', page.locator('.cardtext.done').count() == 1)
    page.screenshot(path=str(OUT / f'{label}-10-merkkarte-fertig.png'))
    tap('.tab[data-t="einst"]')
    code = page.locator('.code').inner_text()
    check(f'{label}: Spielstand-Code angezeigt', code.startswith('SW-'))
    tap('section#panel .close')

    # Neu laden → Fortsetzen
    page.reload(); page.wait_for_selector('#btn-continue')
    check(f'{label}: Startbildschirm bietet Fortsetzen', 'Stationsuhr 23:40' in page.locator('.saveinfo').inner_text())
    tap('#btn-new')
    check(f'{label}: Neues Spiel fragt nach', page.locator('#dialog .dialog-card').is_visible())
    tap('#dlg-no')
    tap('#btn-code'); page.fill('#dlg-in', 'SW-XXX'); tap('#dlg-ok')
    check(f'{label}: falscher Code wird abgelehnt', 'ungültig' in page.locator('#dialog').inner_text())
    tap('#dlg-ok')
    tap('#btn-continue'); page.wait_for_timeout(300)
    check(f'{label}: Tür bleibt nach Neuladen offen', page.evaluate('window.__game.store.s.flags.doorW8 === true') and page.locator('#overlays svg').count() == 4)
    # Raumwechsel
    if touch: stage_click(page, 1560, 600, True)
    stage_click(page, 1560, 600, touch)
    page.wait_for_timeout(2200)
    check(f'{label}: in der Instrumentenkammer', page.evaluate("window.__game.store.s.room") == 'instrumentenkammer')
    page.screenshot(path=str(OUT / f'{label}-11-kammer.png'))

    def fill_card(words):
        for i, w in enumerate(words):
            page.locator(f'.word[data-w="{w}"]').first.click() if not touch else page.locator(f'.word[data-w="{w}"]').first.tap()
            tap(f'.gap[data-g="{i}"]')
        tap('#card-check')

    # --- A2: Instrumentenkammer ---
    use(410, 600)
    check(f'{label}: Stanzer vor R3 gesperrt', 'dritte Schreiber' in page.locator('#toast').inner_text())
    use(960, 560)
    check(f'{label}: Stahltür zu', 'verriegelt' in page.locator('#toast').inner_text())
    use(1420, 760)
    check(f'{label}: Steigungswerk genommen', page.locator('#hud-tray [data-id="I3"]').count() == 1)
    use(1420, 560)
    page.wait_for_selector('.r3')
    page.screenshot(path=str(OUT / f'{label}-12-r3.png'))
    tap('#hud-tray [data-id="I3"]'); tap('[data-slot="vor1"]')
    check(f'{label}: falscher Schlitz knirscht', 'knirscht' in page.locator('.r3 .feedback').inner_text())
    check(f'{label}: Steigungswerk bleibt im Inventar', page.locator('#hud-tray [data-id="I3"]').count() == 1)
    tap('#hud-tray [data-id="I3"]'); tap('[data-slot="zwischen23"]')
    check(f'{label}: Steigungswerk eingesetzt', page.locator('#hud-tray [data-id="I3"]').count() == 0)
    def mark(t):
        box = page.locator('.drum3 svg').bounding_box()
        x = box['x'] + (34 + t / 6 * (400 - 58)) / 400 * box['width']; y = box['y'] + box['height'] * 0.45
        page.touchscreen.tap(x, y) if touch else page.mouse.click(x, y)
    mark(2); tap('.pill[data-side="links"][data-v="ueber"]'); tap('.pill[data-side="rechts"][data-v="unter"]'); tap('#r3-marks')
    check(f'{label}: Marke bei Nullstelle von f\' erkannt', 'Nullstellen der roten' in page.locator('.r3 .feedback').inner_text())
    mark(3); tap('#r3-marks')
    check(f'{label}: Marken richtig', page.locator('#r3-term').count() == 1)
    page.screenshot(path=str(OUT / f'{label}-13-r3-term.png'))
    page.fill('#r3-term', 't-3'); tap('#r3-check')
    check(f'{label}: Vorzeichenfehler erkannt', 'spiegelverkehrt' in page.locator('.r3 .feedback').inner_text())
    page.fill('#r3-term', '3 − t'); tap('#r3-check')
    check(f'{label}: R3 gelöst', page.evaluate('window.__game.store.s.solved.R3 === true'))
    page.screenshot(path=str(OUT / f'{label}-14-r3-fertig.png'))
    tap('section#panel .close')
    tap('#hud-notebook')
    fill_card(['1. Ableitung', '2. Ableitung f″', 'Anstieg', '0'])
    check(f'{label}: Merkkarte 2 eingeheftet', page.evaluate('window.__game.store.s.cards.K2 === true'))
    tap('section#panel .close')
    # R4
    use(410, 600)
    page.wait_for_selector('.r4')
    page.screenshot(path=str(OUT / f'{label}-15-r4-entdecken.png'))
    tap('.pill[data-q="tp"][data-v="unter"]'); tap('.pill[data-q="hp"][data-v="unter"]'); tap('#r4-s1')
    check(f'{label}: R4 Schritt 1 falsch abgelehnt', 'genau auf die grüne' in page.locator('.r4 .feedback').inner_text())
    tap('.pill[data-q="tp"][data-v="ueber"]'); tap('#r4-s1')
    check(f'{label}: R4 verlangt Merkkarte 3', page.locator('#r4-nb').count() == 1)
    tap('#r4-nb')
    fill_card(['Notwendiges', 'Hinreichendes', 'f″', '< 0', '> 0', 'entscheidet'])
    check(f'{label}: Merkkarte 3 eingeheftet', page.evaluate('window.__game.store.s.cards.K3 === true'))
    tap('section#panel .close')
    use(410, 600)
    page.wait_for_selector('.punchcard')
    for i, c in enumerate(['TIEF', 'OFFEN', 'HOCH', 'TIEF', 'TIEF', 'HOCH']):
        tap(f'.hole[data-row="{i}"][data-col="{c}"]')
    page.screenshot(path=str(OUT / f'{label}-16-lochkarte.png'))
    tap('#r4-read')
    check(f'{label}: Zeile 5 bekommt eigene Rückmeldung', 'Du weißt mehr' in page.locator('.r4 .feedback').inner_text())
    tap('.hole[data-row="4"][data-col="OFFEN"]'); tap('#r4-read')
    check(f'{label}: R4 gelöst', page.evaluate('window.__game.store.s.solved.R4 === true'))
    page.wait_for_timeout(3000)
    check(f'{label}: Stationsuhr auf 01:15', '01:15' in page.locator('#hud-clock').inner_text())
    for _ in range(5):
        if page.locator('#subtitle').is_hidden(): break
        tap('#subtitle'); page.wait_for_timeout(150)
    page.screenshot(path=str(OUT / f'{label}-17-kammer-fertig.png'))
    use(960, 560)
    page.wait_for_timeout(2000)
    check(f'{label}: im Funkraum', page.evaluate("window.__game.store.s.room") == 'funkraum')
    check(f'{label}: Funkspruch beim Betreten', 'Funkraum' in page.locator('#subtitle').inner_text())
    for _ in range(5):
        if page.locator('#subtitle').is_hidden(): break
        tap('#subtitle'); page.wait_for_timeout(150)
    page.screenshot(path=str(OUT / f'{label}-18-funkraum.png'))

    # --- A3: Funkraum ---
    use(935, 480)
    check(f'{label}: Oszilloskop vor R5 gesperrt', 'Antenne' in page.locator('#toast').inner_text())
    use(1365, 460)
    page.wait_for_selector('.r5')
    def r5rows(vals):
        for i, (x, a) in enumerate(vals):
            page.fill(f'.ax[data-i="{i}"]', x); tap(f'.anw .pill[data-i="{i}"][data-a="{a}"]')
        tap('#r5-s1')
    r5rows([('60', 'HOCH'), ('180', 'OFFEN'), ('300', 'TIEF')])
    check(f'{label}: Gradmaß erkannt', 'Bogenmaß' in page.locator('.r5 .feedback').inner_text())
    page.screenshot(path=str(OUT / f'{label}-19-r5-grad.png'))
    r5rows([('pi/3', 'HOCH'), ('pi', 'HOCH'), ('5pi/3', 'TIEF')])
    check(f'{label}: falsche Einordnung erkannt', 'Einordnung' in page.locator('.r5 .feedback').inner_text())
    r5rows([('1,05', 'HOCH'), ('3,14', 'OFFEN'), ('5,24', 'TIEF')])
    check(f'{label}: R5 Messblatt richtig', page.locator('#r5-angle').count() == 1)
    # Handrad ziehen (ändert das Feld)
    wb = page.locator('.wheel').bounding_box()
    cx, cy = wb['x'] + wb['width'] / 2, wb['y'] + wb['height'] / 2
    if not touch:
        page.mouse.move(cx, cy - wb['height'] * 0.35); page.mouse.down(); page.mouse.move(cx + wb['width'] * 0.35, cy, steps=5); page.mouse.up()
        check(f'{label}: Handrad dreht (≈ π/2)', page.locator('#r5-angle').input_value().startswith('1,5'))
    page.fill('#r5-angle', 'pi'); tap('#r5-check')
    check(f'{label}: Peilung auf Sattelstelle abgelehnt', 'zittert' in page.locator('.r5 .feedback').inner_text())
    page.fill('#r5-angle', 'pi/3'); tap('#r5-check')
    check(f'{label}: R5 gelöst', page.evaluate('window.__game.store.s.solved.R5 === true'))
    page.screenshot(path=str(OUT / f'{label}-20-r5-fertig.png'))
    page.wait_for_timeout(3300)
    check(f'{label}: Angabe 3 als Lampe', page.locator('#hud-clock .lamp.on').count() == 1)
    # R6
    use(460, 815)
    check(f'{label}: blaues Steigungswerk genommen', page.locator('#hud-tray [data-id="I9"]').count() == 1)
    use(935, 480)
    page.wait_for_selector('.r6')
    page.screenshot(path=str(OUT / f'{label}-21-r6.png'))
    tap('.pill[data-q="rot"][data-v="null"]'); tap('.pill[data-q="gruen"][data-v="null"]'); tap('#r6-s1')
    check(f'{label}: R6 Schritt 1 falsch abgelehnt', 'genau auf die beiden' in page.locator('.r6 .feedback').inner_text())
    tap('.pill[data-q="rot"][data-v="hoch"]'); tap('#r6-s1')
    tap('#hud-tray [data-id="I9"]'); tap('#r6-slot')
    check(f'{label}: blauer Kanal zugeschaltet', page.locator('#r6-nb').count() == 1)
    tap('#r6-nb')
    fill_card(['steilsten', 'Extremum', 'Nullstelle', 'f″(x_W) = 0', 'f‴(x_W) ≠ 0', 'Rechts-links', 'Links-rechts'])
    check(f'{label}: Merkkarte 4 eingeheftet', page.evaluate('window.__game.store.s.cards.K4 === true'))
    tap('section#panel .close')
    use(935, 480)
    page.wait_for_selector('.wx')
    def r6rows(vals):
        for i in range(4):
            page.fill(f'.wx[data-i="{i}"]', vals[i][0] if i < len(vals) else '')
        for i, (x, a) in enumerate(vals):
            tap(f'.anw .pill[data-i="{i}"][data-a="{a}"]')
        tap('#r6-s2')
    r6rows([('0', 'LR'), ('pi', 'LR'), ('1,82', 'RL')])
    check(f'{label}: fehlende Wendestelle gemeldet', 'fehlt noch' in page.locator('.r6 .feedback').inner_text())
    page.screenshot(path=str(OUT / f'{label}-22-r6-marken.png'))
    r6rows([('2pi', 'LR'), ('pi', 'LR'), ('1,82', 'RL'), ('4,46', 'RL')])
    check(f'{label}: Wendestellen richtig (2π = 0)', page.locator('#r6-sx').count() == 1)
    page.fill('#r6-sx', 'pi/3'); page.fill('#r6-sy', '5,6'); tap('#r6-s3')
    check(f'{label}: Hochpunkt ist kein Sattel', 'keine waagerechte' in page.locator('.r6 .feedback').inner_text())
    page.fill('#r6-sx', 'pi'); page.fill('#r6-sy', '3'); tap('#r6-s3')
    check(f'{label}: R6 gelöst', page.evaluate('window.__game.store.s.solved.R6 === true'))
    page.wait_for_timeout(3000)
    check(f'{label}: Stationsuhr auf 02:30', '02:30' in page.locator('#hud-clock').inner_text())
    for _ in range(5):
        if page.locator('#subtitle').is_hidden(): break
        tap('#subtitle'); page.wait_for_timeout(150)
    tap('#hud-notebook')
    fill_card(['Wendepunkt', 'waagerechter', '0', '≠ 0'])
    check(f'{label}: Merkkarte 5 mit Auflösung der Generalprobe', 'Mitternacht' in page.locator('.nachtrag').inner_text())
    tap('.tab[data-t="warnung"]')
    check(f'{label}: Warnformular zeigt Richtung', 'π/3' in page.locator('.warnform').inner_text())
    tap('section#panel .close')
    page.screenshot(path=str(OUT / f'{label}-23-funkraum-fertig.png'))
    use(1610, 600)
    page.wait_for_timeout(2200)
    check(f'{label}: auf der Messplattform', page.evaluate("window.__game.store.s.room") == 'plattform')
    page.screenshot(path=str(OUT / f'{label}-24-plattform.png'))

    # --- A4: Messplattform ---
    use(1600, 500)
    check(f'{label}: Funkspruch zum Anemometer', 'vereist' in page.locator('#subtitle').inner_text())
    for _ in range(4):
        if page.locator('#subtitle').is_hidden(): break
        tap('#subtitle'); page.wait_for_timeout(150)
    use(690, 600)
    check(f'{label}: Protokollkasten zu', 'MESSPROTOKOLL' in page.locator('#toast').inner_text())
    use(1330, 450)
    check(f'{label}: Turmtür zu', 'verschlossen' in page.locator('#toast').inner_text())
    use(460, 560)
    page.wait_for_selector('.r7')
    def r7(vals):
        page.fill('#a0', vals['a0']); page.fill('#a1', vals['a1'])
        tap(f'.pill[data-i="0"][data-a="{vals["art0"]}"]'); tap(f'.pill[data-i="1"][data-a="{vals["art1"]}"]')
        for k in ['st', 'sv', 'su', 'w0', 'w1', 'zt', 'zu']: page.fill('#' + k, vals[k])
        tap('#r7-check')
        return page.locator('.r7 .feedback').inner_text()
    good = dict(a0='0', a1='4', art0='TIEF', art1='HOCH', st='4', sv='129,9', su='09:00', w0='1,17', w1='6,83', zt='1,17', zu='06:10')
    check(f'{label}: R7 04:00 abgelehnt', '05:00' in r7({**good, 'su': '04:00'}))
    page.screenshot(path=str(OUT / f'{label}-25-r7-fehler.png'))
    check(f'{label}: R7 Abnahme statt Zunahme erkannt', 'lässt der Wind' in r7({**good, 'zt': '6,83'}))
    check(f'{label}: R7 Dezimalstunden erkannt', 'Minuten' in r7({**good, 'zu': '06:17'}))
    check(f'{label}: R7 fehlender Wert erkannt', 'beide Koordinaten' in r7({**good, 'sv': ''}))
    r7(good)
    check(f'{label}: R7 gelöst', page.evaluate('window.__game.store.s.solved.R7 === true'))
    page.screenshot(path=str(OUT / f'{label}-26-r7-fertig.png'))
    page.wait_for_timeout(3200)
    check(f'{label}: Stationsuhr auf 03:45', '03:45' in page.locator('#hud-clock').inner_text())
    check(f'{label}: zwei Angaben als Lampen', page.locator('#hud-clock .lamp.on').count() == 2)
    use(690, 600)
    check(f'{label}: Turmschlüssel genommen', page.locator('#hud-tray [data-id="M4"]').count() == 1)
    tap('#hud-tray [data-id="M4"]'); stage_click(page, 1330, 450, touch)
    check(f'{label}: Turmtür geöffnet', 'Turmtür geht auf' in page.locator('#toast').inner_text())
    page.screenshot(path=str(OUT / f'{label}-27-plattform-fertig.png'))
    # Spielstand-Code auf einem „anderen Gerät“: neuer Kontext, Code eingeben
    tap('#hud-notebook'); tap('.tab[data-t="einst"]')
    code = page.locator('.code').inner_text(); tap('section#panel .close')
    ctx2 = page.context.browser.new_context(viewport=page.viewport_size, has_touch=touch)
    p2 = ctx2.new_page(); p2.goto(page.url); p2.wait_for_selector('#btn-code')
    p2.click('#btn-code'); p2.fill('#dlg-in', code); p2.click('#dlg-ok'); p2.wait_for_timeout(500)
    st2 = p2.evaluate('window.__game.store.s')
    if not (st2['room'] == 'plattform' and st2['solved'].get('R7')): print('  Code:', code, 'Zustand:', {k: st2[k] for k in ['room', 'solved', 'answers']}, st2['flags'].get('doorM5'))
    check(f'{label}: Code stellt Fortschritt auf anderem Gerät her', st2['room'] == 'plattform' and st2['solved'].get('R7') and st2['answers'].get('richtung') == 'π/3' and st2['flags'].get('doorM5'))
    ctx2.close()

    # --- A5: Sturmlicht-Turm ---
    use(1330, 450)
    page.wait_for_timeout(2200)
    check(f'{label}: im Turm, Uhr 04:30', page.evaluate("window.__game.store.s.room") == 'turm' and '04:30' in page.locator('#hud-clock').inner_text())
    check(f'{label}: Funkspruch beim Betreten des Turms', not page.locator('#subtitle').is_hidden())
    for _ in range(5):
        if page.locator('#subtitle').is_hidden(): break
        tap('#subtitle'); page.wait_for_timeout(150)
    page.screenshot(path=str(OUT / f'{label}-28-turm.png'))
    use(1570, 780)
    check(f'{label}: Hebel plombiert', 'plombiert' in page.locator('#toast').inner_text())
    use(1350, 610)
    check(f'{label}: Warnformular vor dem Finale gesperrt', 'stärksten Druckabfalls' in page.locator('#toast').inner_text())
    use(460, 480)
    page.wait_for_selector('.fin')
    def frage(q, t, p, u=None):
        page.fill(f'input[data-q="{q}"][data-k="t"]', t); page.fill(f'input[data-q="{q}"][data-k="p"]', p)
        if u is not None: page.fill(f'input[data-q="{q}"][data-k="u"]', u)
        tap(f'[data-set="{q}"]')
    frage('q2', '6', '991,4', '09:00')
    check(f'{label}: Tiefpunkt statt Abfall erkannt', 'tiefste Punkt' in page.locator('.frage').nth(1).inner_text())
    frage('q2', '1,90', '999,8', '04:19')
    check(f'{label}: Minutenumrechnung erkannt', '54 Minuten' in page.locator('.frage').nth(1).inner_text())
    page.screenshot(path=str(OUT / f'{label}-29-finale-fehler.png'))
    frage('q2', '1,90', '999,8', '04:54')
    check(f'{label}: Angabe 1 gesetzt', page.evaluate("window.__game.store.s.answers.druckabfall") == '04:54 Uhr')
    frage('q3', '9', '991,9')
    check(f'{label}: Sattel statt Tief erkannt', 'kein Tiefpunkt' in page.locator('.frage').nth(2).inner_text())
    frage('q1', '0', '1005'); frage('q3', '6', '991,4'); frage('q4', '7,10', '991,6'); frage('q5', '9', '991,9')
    check(f'{label}: Finale gelöst', page.evaluate('window.__game.store.s.solved.FIN === true'))
    page.screenshot(path=str(OUT / f'{label}-30-finale-fertig.png'))
    tap('section#panel .close')
    use(1350, 610)
    page.wait_for_selector('.warnung')
    page.fill('#wd', '04:54'); page.fill('#wsu', '09:00'); page.fill('#wsv', '129,9'); page.fill('#wr', '60'); tap('#warn-ok')
    check(f'{label}: falsche Richtung im Formular erkannt', 'Richtung' in page.locator('.warnung .feedback').inner_text())
    page.fill('#wr', 'pi/3'); tap('#warn-ok')
    page.wait_for_timeout(2200)
    check(f'{label}: Formular abgeschlossen, alle drei Lampen', page.locator('#hud-clock .lamp.on').count() == 3)
    use(1570, 780)
    page.wait_for_timeout(1500)
    page.screenshot(path=str(OUT / f'{label}-31-sturmlicht.png'))
    page.wait_for_timeout(4500)
    check(f'{label}: Antwortlicht aus dem Tal', page.evaluate('window.__game.store.s.flags.antwort === true'))
    page.wait_for_timeout(7500)
    check(f'{label}: Epilog', page.evaluate("window.__game.store.s.room") == 'epilog' and '12:00' in page.locator('#hud-clock').inner_text())
    for _ in range(6):
        if page.locator('#subtitle').is_hidden(): break
        tap('#subtitle'); page.wait_for_timeout(200)
    page.wait_for_selector('.protokollbuch')
    check(f'{label}: Abschlussprotokoll mit Merkkarten und Punkten', 'Sattelpunkt' in page.locator('.protokollbuch').inner_text() and '04:54' in page.locator('.protokollbuch').inner_text())
    page.screenshot(path=str(OUT / f'{label}-32-protokoll.png'))
    tap('#pr-bonus')
    page.wait_for_selector('.bonus')
    for _ in range(6): tap('[data-k="b"][data-d="-1"]')
    tap('#bonus-go'); page.wait_for_timeout(4500)
    check(f'{label}: Bonus falsch (c fehlt)', 'no' in page.locator('.bonus .feedback').get_attribute('class'))
    for _ in range(12): tap('[data-k="c"][data-d="1"]')
    tap('#bonus-go'); page.wait_for_timeout(4500)
    check(f'{label}: Bonus gelöst', page.evaluate('window.__game.store.s.solved.BONUS === true'))
    page.screenshot(path=str(OUT / f'{label}-33-bonus.png'))
    check(f'{label}: keine JavaScript-Fehler', not errors)
    if errors: print('  Fehler:', errors[:5])
    b.close()

def extra(p, port):
    """Offline-Betrieb und Lehrkraft-Modus der gebündelten Fassung."""
    b = p.chromium.launch(); ctx = b.new_context(viewport={'width': 1440, 'height': 900}); page = ctx.new_page()
    errors = []; page.on('pageerror', lambda e: errors.append(str(e)))
    page.goto(f'http://localhost:{port}/dist/index.html?test')
    page.wait_for_selector('#btn-new')
    ready = page.evaluate("navigator.serviceWorker.ready.then(() => true)")
    page.wait_for_timeout(800)
    check('offline: Service Worker aktiv', ready)
    ctx.set_offline(True)
    page.reload(); page.wait_for_selector('#btn-new', timeout=10000)
    check('offline: Spiel lädt ohne Netz', page.locator('.title-card h1').inner_text().startswith('Sturmwarnung'))
    page.click('#btn-new'); page.wait_for_timeout(500)
    check('offline: Spiel startet ohne Netz', page.evaluate("window.__game.store.s.room") == 'wachstube')
    ctx.set_offline(False)
    # Lehrkraft-Modus
    page.goto(f'http://localhost:{port}/dist/index.html?test&lehrkraft'); page.wait_for_selector('#btn-teacher')
    page.click('#btn-teacher'); page.fill('#dlg-in', 'falsch'); page.click('#dlg-ok')
    check('lehrkraft: falsches Kennwort abgelehnt', 'stimmt nicht' in page.locator('#dialog').inner_text())
    page.click('#dlg-ok')
    page.click('#btn-teacher'); page.fill('#dlg-in', 'Hoher Kamm'); page.click('#dlg-ok')
    check('lehrkraft: Raumauswahl erscheint', page.locator('[data-room]').count() == 6)
    page.click('[data-room="turm"]'); page.wait_for_timeout(600)
    st = page.evaluate('window.__game.store.s')
    check('lehrkraft: Sprung in den Turm mit Vorgeschichte', st['room'] == 'turm' and st['solved'].get('R7') and st['answers'].get('richtung') == 'π/3' and st['clock'] == '04:30')
    page.goto(f'http://localhost:{port}/dist/index.html'); page.wait_for_selector('#btn-new')
    check('veröffentlichte Fassung ohne Test-Zugriff', page.evaluate('typeof window.__game') == 'undefined')
    check('offline/lehrkraft: keine JavaScript-Fehler', not errors)
    if errors: print('  Fehler:', errors[:3])
    b.close()

def main():
    srv = subprocess.Popen([sys.executable, '-m', 'http.server', str(PORT)], cwd=ROOT, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
    time.sleep(1)
    try:
        with sync_playwright() as p:
            url = f'http://localhost:{PORT}/index.html'
            run(p, 'desktop', {'width': 1920, 'height': 1080}, False, url)
            run(p, 'ipad', {'width': 1180, 'height': 820}, True, url)
            run(p, 'bundle-desktop', {'width': 1440, 'height': 900}, False, f'http://localhost:{PORT}/dist/index.html?test')
            extra(p, PORT)
    finally:
        srv.terminate()
    failed = [n for n, ok in results if not ok]
    print(f'\n{len(results) - len(failed)} von {len(results)} Prüfungen bestanden')
    sys.exit(1 if failed else 0)

if __name__ == '__main__':
    main()
