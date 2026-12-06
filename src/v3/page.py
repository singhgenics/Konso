#!/usr/bin/env python3
"""Writes index.html: opener, one scroll film per hero dish, the menu (kept as menu-sync.py wrote it), find us, footer.
usage: python3 src/v3/page.py      (run frames.py first for any new dish; dishes without frames are left out)
Copy rules: no Kolkata/Tangra/City of Joy, no prices in the films, happy hour noon to six."""
import html, json, re
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent.parent
FILM = ROOT / 'assets' / 'v3' / 'film'

# id, dish, hero words (on green unless cream=True), one line, burst words, labels (x, y on the full frame, side), plated words, plated line
DISHES = [
 dict(id='prawn', cream=True, dish='Prawn to Be Wild', hero='Pleated by hand.', line='Plump prawn, garlic chives and bamboo shoot, folded into a skin so thin you can count them. With chilli-soy.',
      burst='Everything, inside out.', tags=[('Wheat-starch skin', .61, .28, 'l'), ('Garlic chives', .66, .40, 'l'), ('Tiger prawn', .80, .20, 'r'), ('Red chilli', .85, .33, 'r'), ('Chilli-soy', .79, .75, 'r')],
      plate='Four to a basket.', pline='Steamed to order. Never sooner.'),
 dict(id='crystal', dish='Crystal Clear', hero='Nothing to hide.', line='Water chestnut, carrot and edamame in a glass-clear skin. Veg, and proud of it.',
      burst='Crunch you can see.', tags=[('Edamame', .67, .15, 'l'), ('Carrot', .66, .63, 'l'), ('Water chestnut', .775, .14, 'r'), ('Wheat-starch skin', .875, .47, 'r')], plate='A clear favourite.', pline='Four to a basket, gone in four bites.'),
 dict(id='siumai', dish='Siu Mai Goodness', hero='Goa, folded in.', line='Smoky Goan chouriço and chicken, open-topped and finished with our own chilli oil.',
      burst='Chouriço meets chicken.', tags=[('Wonton skin', .69, .17, 'l'), ('Goan chouriço', .64, .32, 'l'), ('Chicken', .62, .65, 'l'), ('Dried red chilli', .79, .29, 'r'), ('Chilli oil', .86, .46, 'r')], plate='Open-topped. Always.', pline='A house signature, straight from the steamer.'),
 dict(id='bao', dish='Bao Down', hero='Soft. Sticky. Seared.', line='Pork belly braised three hours in soy and star anise, seared to order and tucked into a pillow-soft bun.',
      burst='Three hours, one bite.', tags=[('Coriander', .60, .24, 'l'), ('Hoisin', .54, .40, 'l'), ('Pork belly', .64, .56, 'l'), ('Steamed bun', .76, .18, 'r'), ('Star anise', .87, .35, 'r'), ('Cucumber', .80, .54, 'r')],
      plate='Two to a plate.', pline='Folded, never stacked.'),
 dict(id='chonak', dish='Salt &amp; Pepa', hero='Crackle first.', line='Goan chonak in a thin, glass-crisp batter, tossed with cracked pepper, fried garlic and green chilli.',
      burst='Salt. Pepper. Chonak.', tags=[('Kasundi mayo', .57, .32, 'l'), ('Black pepper', .52, .43, 'l'), ('Chonak', .55, .56, 'l'), ('Fried garlic', .80, .15, 'r'), ('Green chilli', .865, .52, 'r')], plate='Fresh off the coast.', pline='With kasundi mayo for dipping. Also with mushroom or prawns.'),
 dict(id='fever', dish='Konso Fever', hero='Catch the fever.', line='Double-fried, then tossed over a roaring flame until the green chilli sauce catches and smokes.',
      burst='Full flame.', tags=[('Green chilli', .68, .19, 'l'), ('Green chilli sauce', .585, .37, 'l'), ('Double-fried chicken', .68, .58, 'l'), ('Garlic', .85, .18, 'r'), ('Spring onion', .89, .33, 'r'), ('Onion', .86, .49, 'r')], plate='Our bestseller.', pline='Chicken, paneer or pork belly. Everyone catches it.'),
 dict(id='wings', dish='K-Pop Wings', hero='Glass-crisp.', line='Six wings fried twice in a potato-starch crust, brushed with soy-garlic or gochujang.',
      burst='Fried twice. Glazed once.', tags=[('Gochujang glaze', .60, .24, 'l'), ('Garlic', .55, .57, 'l'), ('Glass-crisp wing', .66, .80, 'l'), ('Chilli flakes', .83, .15, 'r'), ('Sesame', .86, .29, 'r'), ('Spring onion', .885, .54, 'r')], plate='Six to a plate.', pline='Soy-garlic or gochujang. Your call.'),
 dict(id='kokum', dish='Kokum Feni Sour', hero='Goa in a glass.', line='Cashew feni shaken hard with kokum and lime under a silky pink foam.',
      burst='Shaken, not shy.', tags=[('Silky foam', .67, .20, 'l'), ('Dried kokum', .62, .37, 'l'), ('Lime', .82, .32, 'r'), ('Cashew apple', .72, .41, 'r'), ('Kokum & feni', .82, .60, 'r')], plate='Happy hour, noon to six.', pline='Kocktails, shaken till they giggle.'),
 dict(id='noodles', dish='Honey, I Shrunk the Noodles', hero='Save room.', line='Flat noodles fried crisp, tossed in hot honey and sesame, crowned with vanilla ice cream.',
      burst='Hot, sticky, cold.', tags=[('Crisp noodles', .55, .15, 'l'), ('Hot honey', .53, .40, 'l'), ('Sesame', .48, .55, 'l'), ('Chilli flakes', .92, .29, 'r'), ('Vanilla ice cream', .86, .50, 'r')], plate='Your table is waiting.', pline='Opening soon in Cavelossim, South Goa.', last=True),
]

def words(t):
    # each word in its own mask so headlines rise in word by word
    return ' '.join(f'<span class="w"><span>{w}</span></span>' for w in t.split(' '))

def film(d, k, total):
    tags = ''.join(f'<span class="tag" data-x="{x}" data-y="{y}" data-side="{s}">{html.escape(t)}</span>' for t, x, y, s in d['tags'])
    dark = '' if d.get('cream') else ' on-dark'
    last = ' film--last' if d.get('last') else ''
    cta = ('<div class="cta"><a class="btn" href="#menu">See the menu</a><a class="btn btn--line" href="#find">Find us</a></div>' if d.get('last')
           else '<div class="cta"><a class="btn btn--line" href="#menu">On the menu</a></div>')
    return f'''
  <section class="film{last}" id="{d['id']}" data-film="{d['id']}" aria-labelledby="{d['id']}-t">
    <div class="film__stage">
      <canvas aria-hidden="true"></canvas>
      <video class="film__vid" muted playsinline preload="none" data-src="assets/v3/film/{d['id']}/s-a.mp4?v=1" poster="assets/v3/film/{d['id']}/m/001.webp?v=3" aria-hidden="true"></video>
      <video class="film__vid" muted playsinline preload="none" data-src="assets/v3/film/{d['id']}/s-b.mp4?v=1" aria-hidden="true"></video>
      <div class="film__shade" aria-hidden="true"></div>
      <div class="film__copy">
        <div class="beat{dark}"><span class="num">{k:02d} / {total:02d}</span><p class="eyebrow">{d['dish']}</p><h2 id="{d['id']}-t" aria-label="{d['hero']}">{words(d['hero'])}</h2><p>{d['line']}</p></div>
        <div class="beat" aria-hidden="true"><p class="eyebrow">What goes in</p><h3>{words(d['burst'])}</h3></div>
        <div class="beat"><p class="eyebrow">{d['dish']}</p><h3 aria-label="{d['plate']}">{words(d['plate'])}</h3><p>{d['pline']}</p>{cta}</div>
      </div>
      <div class="film__tags" aria-hidden="true">{tags}</div>
    </div>
  </section>'''

def main():
    have = {p.parent.name for p in FILM.glob('*/meta.json')}
    dishes = [d for d in DISHES if d['id'] in have]
    if dishes and not dishes[-1].get('last'): dishes[-1] = {**dishes[-1], 'last': True}
    old = (ROOT / 'index.html').read_text()
    menu = re.search(r'<!-- menu:start.*?<!-- menu:end -->', old, re.S).group(0)
    films = ''.join(film(d, i + 1, len(dishes)) for i, d in enumerate(dishes))
    page = (Path(__file__).parent / 'template.html').read_text()
    page = page.replace('{{FILMS}}', films).replace('{{MENU}}', menu).replace('{{FIRST}}', dishes[0]['id'] if dishes else 'menu').replace('{{TOTAL}}', f'{len(dishes):02d}')
    (ROOT / 'index.html').write_text(page)
    print('index.html:', ', '.join(d['id'] for d in dishes))

if __name__ == '__main__': main()
