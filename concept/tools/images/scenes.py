"""One function per picture. python scenes.py <regex> [--preview] [--out folder]   (needs: pip install bpy; run art.mjs first, ART=<its folder>)"""
import argparse, math, os, re, sys, time
import bpy
from pack import *
from packs import *

SC = {}


def scene(path, w=1200, h=1200, **kw):
    def deco(fn): SC[path] = (fn, w, h, kw); return fn
    return deco


BG = dict(sand='#e4dccf', rose='#e9c3b9', blue='#b9cfdd', mint='#c5dacd', butter='#ecc766', grey='#dcdad6', red='#cf4427', green='#2b5a48', ink='#2a2826', lilac='#cfc5dd', clay='#d8a183', stone='#c9c4bb')

# ---------------------------------------------------------------- food packaging
@scene('p/kuti-pice')
def _():
    for i, r in enumerate((4, -5, 9)): group(octagon_box(), z=i * 4.45, rz=r)
    studio(BG['butter'], size=78); camera((0, 0, 5.5), 101, 28, 40)
@scene('p/kuti-takeaway-doreze')
def _(): group(gable('take-front', 'take-side', 'take-roof', edge='white'), rz=0); studio(BG['sand']); camera((0, 0, 10.4), 81, 30, 17)
@scene('p/kuti-menu-femije')
def _(): gable('kids-front', 'kids-side', 'kids-roof', 21, 13, 12.5, 7); studio(BG['butter'], size=68); camera((0, 0, 11.6), 96, 28, 16)
@scene('p/mbajtese-patatesh')
def _(): group(scoop(), rz=-6); group(scoop(26, 9), x=12.5, y=9, rz=14); studio(BG['rose'], size=46); camera((4, 2, 7.8), 66, 8, 14)
@scene('p/kuti-hot-dog')
def _(): hotdog_box(); studio(BG['blue']); camera((0, 0, 5.0), 69, 24, 30)
@scene('p/kuti-sushi')
def _(): sushi_box(); studio(BG['clay'], size=52); camera((-.6, 0, 2.2), 67, -26, 36)
@scene('p/kuti-torte-doreze')
def _(): cake_box(); studio(BG['mint'], size=78); camera((0, 0, 12.6), 113, 30, 17)
def pastry(): return lidded('pastry-top', 'pastry-side', 'pastry-top-foil', 'pastry-side-foil', base='green')
@scene('p/kuti-embelsirash')
def _(): pastry(); studio(BG['sand'], size=50); camera((0, 0, 4.4), 62, 28, 38)
@scene('p/kuti-embelsirash-2')
def _(): group(pastry(), rz=6); group(pastry(), z=8.2, rz=-13); group(pastry(), x=17.5, y=8, rz=20); studio(BG['rose'], size=62); camera((5, 1, 8), 93, 24, 26)
@scene('p/kuti-katrore-embelsira')
def _(): lidded('dessert-top', 'dessert-side', w=21, d=21, h=8.5, lid_h=8.3); studio(BG['mint'], size=62); camera((0, 0, 4.4), 81, 28, 40)
@scene('p/kuti-makarona')
def _(): macaron_box(); studio(BG['sand'], size=48); camera((0, 0, 2.9), 62, -20, 32)
@scene('p/kuti-menu-familjare')
def _(): family_box(); studio(BG['butter'], size=78); camera((0, 0, 9.0), 102, 28, 22)
@scene('p/kuti-sanduici')
def _(): group(wedge(), x=-5.6, rz=-16); group(wedge(), x=6.4, y=4, rz=14); studio(BG['blue'], size=50); camera((0, 0, 6.2), 66, 18, 20)
@scene('p/tabaka-doreze')
def _(): street_tray(); studio(BG['red'], size=70); camera((0, 0, 9.0), 99, 26, 21)
@scene('p/mbajtese-donuti')
def _(): group(donut_holder(), x=-6.2, rz=-10); group(donut_holder('#e98d96', 5), x=7.2, y=4.5, rz=10); studio(BG['butter'], size=46); camera((.4, 0, 5.2), 59, 6, 13)
@scene('p/kuti-dhurate-gable')
def _(): gable('gable-gift', 'gable-plain', 'gable-plain', 18, 12, 11, 6.5); studio(BG['rose']); camera((0, 0, 10.4), 85, 30, 18)
# ---------------------------------------------------------------- product packaging
def carton_cosm(): f, s = paper('white', 'cosm-front', rough=.4), paper('white', 'cosm-side', rough=.4); return [box(5.4, 5.4, 17, paper('white'), front=f, back=f, left=s, right=s, top=paper('#8fb7a0'))]
@scene('p/kuti-kozmetike')
def _(): group(carton_cosm(), x=4.2, y=1, rz=-8); group(cream_tube(), x=-4.2, y=-1.5, rz=6); studio(BG['mint'], size=50); camera((0, 0, 8.3), 58, 12, 12)
@scene('p/kuti-farmaceutike')
def _(): group(pharma('a'), rx=0, x=-1, y=3.4, rz=-14); group(pharma('b'), x=5, y=8, rz=8); b = blister(); group(b, x=-2.4, y=-4.2, rz=-18); group(blister('#2846c4'), x=8.2, y=-1.4, rz=24); studio(BG['grey'], size=46); camera((2, 1.2, 2.2), 56, 6, 34)
def toy(): f, s = paper('white', 'toy-front', rough=.4), paper('white', 'toy-side', rough=.4); return [box(24, 9, 17, paper('white'), front=f, back=f, left=s, right=s, top=paper('red'))]
@scene('p/kuti-lodrash')
def _():
    toy(); w = lambda c: plain(HEX[c], .4, bump=.1, scale=8, coat=.1)
    move(box(4.4, 4.4, 4.4, w('red'), bev=.25), x=-9, y=-9, rz=18); move(box(4.4, 4.4, 4.4, w('cobalt'), bev=.25), x=-3.6, y=-10.5, rz=-12); move(box(4.4, 4.4, 4.4, w('butter'), bev=.25), x=-6.2, y=-9.8, z=4.4, rz=6)
    p = w('green'); move(sheet([(-2.6, 0), (2.6, 0), (0, 4.2)], 4.2, p, p, p), x=5, y=-10, rz=-28); move(lathe([(0, 0), (2.1, 0), (2.2, .1), (2.2, 5.9), (2.1, 6), (0, 6)], [w('red')]), x=12.4, y=-7.4); studio(BG['blue'], size=74); camera((0, -2, 7), 90, 24, 20)
@scene('p/kuti-mailer-premium')
def _(): mailer('mailer-top-dark', 'mailer-inside-dark', 'mailer-side-dark', 30, 21, 8, 114, edge='ink', core='kraft'); studio(BG['sand'], size=80); camera((0, 2, 9.4), 121, 24, 26)
@scene('p/kuti-dhurate-mailer')
def _(): group(mailer('mailer-top-red', 'mailer-inside-red', 'mailer-side-red', opened=0, core='kraft'), rz=7); group(mailer('mailer-top-red', 'mailer-inside-red', 'mailer-side-red', opened=112, core='kraft'), z=8.5, rz=-5); studio(BG['stone'], size=84); camera((0, 1, 14), 131, 26, 20)
@scene('p/kuti-dhurate-mailer-2')
def _(): group(mailer('mailer-top-sky', 'mailer-inside-red', 'mailer-side-sky', opened=0, core='kraft'), rz=-8); group(mailer('mailer-top-red', 'mailer-inside-red', 'mailer-side-red', opened=0, core='kraft'), z=8.5, rz=11); studio(BG['rose'], size=76); camera((0, 0, 8.4), 105, 30, 36)
@scene('p/kuti-cokollate')
def _(): drawer_chocolate(); studio(BG['clay'], size=60); camera((0, -4.6, 1.8), 80, 30, 40)
@scene('p/kuti-caji')
def _(): group(tea_box('a'), x=-6.4, rz=-12); group(tea_box('b'), x=6.6, y=3, rz=10); studio(BG['sand'], size=50); camera((0, 0, 5.6), 61, 10, 18)
@scene('p/mbajtese-gotash')
def _(): carrier(); studio(BG['mint'], size=70); camera((0, 0, 9.0), 85, 28, 22)
# ---------------------------------------------------------------- labels
@scene('p/etiketa-vere')
def _(): group(wine(), rz=10); group(wine(), x=9.5, y=8, rz=-10); studio(BG['clay'], size=70, soft=30); camera((3.4, 0, 14.6), 87, 4, 8, fstop=1.6)
@scene('p/etiketa-kozmetike')
def _(): pump(); studio(BG['blue'], size=54); camera((0, 0, 9.8), 61, 6, 10)
@scene('p/etiketa-transparente')
def _(): group(perfume(), rz=-12); studio(BG['rose'], size=46, soft=30); camera((0, 0, 6.6), 46, 8, 11)
@scene('p/etiketa-detergjent')
def _(): group(jug(), rz=-8); studio(BG['blue'], size=74); camera((0, 0, 14.2), 100, 14, 10)
@scene('p/etiketa-detergjent-2')
def _(): group(roll(['detergent'], 12, 14, R=11.5, core=4), x=-2, rz=6); group(ribbon(['detergent'], 12, 14, [(9.2 + i * .7, -3.2 + 2.6 * math.sin(i / 11) - i * .06) for i in range(46)]), z=0); studio(BG['butter'], size=78); camera((6, 0, 7.6), 128, 6, 17)
@scene('p/etiketa-ushqimore-rrotull')
def _(): group(jar('jam-a'), x=-5, rz=6); group(jar('jam-b', '#3a1030', '#5b2333'), x=5.2, y=2.6, rz=-8); studio(BG['sand'], size=48); camera((0, 0, 5.0), 52, 6, 14)
@scene('p/etiketa-ushqimore-rrotull-2')
def _(): group(roll(['jam-a'], 8, 6.6, R=8), x=-7.4, y=2, rz=0); group(roll(['jam-b'], 8, 6.6, R=6.6), x=9, y=5, rz=-12); group(ribbon(['jam-a'], 8, 6.6, [(-1.6 + i * .55, -5.4 + 1.6 * math.sin(i / 9)) for i in range(48)])); studio(BG['butter'], size=62); camera((2.4, 0, 3.8), 98, 4, 24)
@scene('p/etiketa-ushqimore-rrotull-3')
def _(): group(jar('jam-a'), x=-8.4, y=-1.5, rz=8); group(roll(['jam-a'], 8, 6.6, R=7.6), x=5.4, y=4, rz=0); studio(BG['mint'], size=52); camera((-.4, 0, 4.6), 64, 4, 20)
@scene('p/etiketa-vaj-ulliri')
def _(): group(oil(), x=-3.4, rz=8); group(oil(), x=5.8, y=6, rz=-6); studio(BG['mint'], size=64); camera((.8, 0, 12.6), 77, 4, 9, fstop=1.8)
@scene('p/etiketa-vaj-ulliri-2')
def _(): group(roll(['oil'], 8, 13, R=9.5, core=4), x=-3, rz=4); group(ribbon(['oil'], 8, 13, [(6.4 + i * .6, -3.8 + 2.4 * math.sin(i / 10)) for i in range(44)])); studio(BG['sand'], size=70); camera((4.6, 0, 7), 114, 4, 18)
@scene('p/etiketa-letra-te-lagura')
def _(): group(roll(['wipes'], 13, 7, R=9.4, core=4), x=-2.6, rz=8); group(ribbon(['wipes'], 13, 7, [(7.4 + i * .7, -3.4 + 2.2 * math.sin(i / 9)) for i in range(46)])); studio(BG['butter'], size=64); camera((5, 0, 4), 108, 4, 23)
@scene('p/etiketa-letra-te-lagura-2')
def _(): group(wipes_pack(), rz=0); studio(BG['rose'], size=56); camera((0, 0, 2.2), 74, 22, 40)
@scene('p/shrink-sleeve')
def _(): group(yogurt('yogurt-a'), x=-4.8, rz=8); group(yogurt('yogurt-b', '#d23517'), x=3.6, y=-1.6, rz=-6); group(yogurt('yogurt-a'), x=9.6, y=7.6, rz=20); studio(BG['blue'], size=54); camera((1, 0, 8.7), 67, 4, 11)
# ---------------------------------------------------------------- paper bags
BAGS = dict(
    premium=lambda: bag('bag-premium', 32, 22, 11, 'white', hcol='ink', rough=.45),
    colour=lambda: bag('bag-colour', 24, 32, 10, 'red', hcol='white', rough=.4, inside='white'),
    kraft=lambda: bag('bag-kraft', 24, 32, 10, 'kraft', handle='twisted', hcol='kraft', rough=.8, inside='kraft'),
    lux=lambda: bag('bag-lux', 24, 32, 10, 'green', 'bag-lux-side', hcol='#c9a24a', rough=.35, foil='bag-lux-foil', inside='white'),
    pa=lambda: bag('bag-pastel-a', 18, 32, 9, '#d9cdea', handle='ribbon', hcol='#6a4aa8'), pb=lambda: bag('bag-pastel-b', 18, 32, 9, '#c4e2d2', handle='ribbon', hcol='green'), pc=lambda: bag('bag-pastel-c', 18, 32, 9, '#f5cfc6', handle='ribbon', hcol='red'),
    shop=lambda: bag('bag-shop', 40, 32, 15, 'butter', hcol='ink', rough=.45))
@scene('p/qese-premium-litar')
def _(): BAGS['premium'](); studio(BG['rose'], size=80); camera((0, 0, 15.5), 118, 26, 13)
@scene('p/qese-ngjyre-plote')
def _(): BAGS['colour'](); studio(BG['stone'], size=84); camera((0, 0, 20.5), 134, 28, 12)
@scene('p/qese-kraft')
def _(): BAGS['kraft'](); studio(BG['mint'], size=80); camera((0, 0, 18.6), 123, 28, 12)
@scene('p/qese-luksoze')
def _(): BAGS['lux'](); studio(BG['sand'], size=84); camera((0, 0, 20.5), 134, 28, 12)
@scene('p/qese-pastel')
def _(): group(BAGS['pa'](), x=-19, y=5, rz=-8); group(BAGS['pc'](), x=0, y=-3); group(BAGS['pb'](), x=19.5, y=5, rz=9); studio(BG['grey'], size=104); camera((.4, 0, 20), 156, 10, 11)
@scene('p/qese-blerjesh')
def _(): BAGS['shop'](); studio(BG['blue'], size=96); camera((0, 0, 20.5), 158, 27, 13)
# ---------------------------------------------------------------- promotional print
@scene('p/kartevizita')
def _(): group(cards('card-a', 26, 'red', seed=3, color='ink'), x=-5.6, y=2, rz=16); group(cards('card-b', 14, 'red', seed=5), x=4.8, y=-1.2, rz=-13); studio(BG['clay'], size=36); camera((-.4, 0, .8), 40, 8, 40)
@scene('p/fletepalosje')
def _(): group(zfold(), rz=-4); studio(BG['sand'], size=66); camera((0, 0, 10.2), 84, 4, 17)
@scene('p/katalog')
def _(): group(open_book('cata-l', 'cata-r'), rz=-14, x=2, y=5); group(book('cata-cover'), rz=11, x=-15, y=-15, z=.0); studio(BG['mint'], size=100, soft=34); camera((-2, -2.5, 0), 141, 4, 54)
@scene('p/dosje-prezantimi')
def _(): group(folder(), rz=-8); c = paper('white', 'folder', rough=.5); move(box(22, 31, .3, paper('ink'), bev=.02, top=c), x=-13, y=-9, z=.35, rz=9); studio(BG['butter'], size=104, soft=34); camera((1, -2, 0), 168, 4, 56)
@scene('p/blloqe-shenimesh')
def _(): group(notebook('note-cover'), x=-5.6, y=0, rz=11); group(notebook('note-cover-b', band='red'), x=9.8, y=4, rz=-8); p = plain('#191817', .3, coat=.3); q = [lathe([(0, 0), (.12, .3), (.42, 1.6), (.45, 1.7), (.45, 13.4), (.38, 13.8), (0, 13.9)], [p]), lathe([(.46, 9), (.5, 9.05), (.5, 9.6), (.46, 9.65)], [plain('#d23517', .3)])]; group(q, ry=90); group(q, x=-3.5, y=-13.6, z=.47, rz=13); studio(BG['rose'], size=76, soft=30); camera((1.6, -.6, 0), 88, 6, 50)
# ---------------------------------------------------------------- finishing
def fan(items):
    """Three finished cards laid out like steps, so each one can be read."""
    for i, ((x, y, rz), k) in enumerate(zip(((-3.6, 10.4, 9), (3.4, .2, -7), (-2.4, -10.4, 6)), items)): group(swatch(**k), x=x, y=y, z=i * .14, rz=rz)
@scene('p/hot-foil')
def _(): fan([dict(color='green', foil='foil-gold'), dict(color='ink', foil='foil-pattern', foil_color='#d98a5c'), dict(color='red', foil='foil-silver', foil_color='#c9ccd2')]); studio(BG['stone'], size=54, soft=30); camera((0, 0, 0), 74, 6, 52)
def emboss_card(): return group(swatch(20, 20, .3, color='paper', emboss='emboss-soft', rough=.7, grain=.9), z=0)
@scene('p/reliev')
def _(): emboss_card(); studio('#d9d3c7', size=64, soft=9, angle=-68, fill=.18, ambient=.55); camera((0, .2, 0), 62, 12, 50)
@scene('p/folje-uv')
def _(): group(swatch(20, 20, .3, color='#262b52', gloss='uv-big', rough=.7), z=0); studio(BG['lilac'], size=60, soft=22, angle=16, fill=.9); camera((0, .3, 0), 60, 14, 42)
def kit():
    o = tray(26, 19, 4, paper('red'), paper('white'), None, .16); r = [dict(color='cobalt'), dict(color='butter'), dict(color='kraft'), dict(color='paper', emboss='emboss-soft'), dict(color='sky'), dict(color='pink'), dict(color='green', foil='foil-gold')]
    for i, k in enumerate(r): o += group(swatch(20, 13, .12, **k), rz=-2.5 * (len(r) - 1 - i) + 6, x=(i - 3) * .55, y=(3 - i) * .75 + .3, z=3.0 + i * .2)
    return o
@scene('p/mostra-finishing')
def _(): kit(); move(box(26.5, 19.5, 3.2, paper('red'), top=paper('white', 'kit-top', rough=.45)), x=24, y=20, z=0, rz=-14); studio(BG['mint'], size=88, soft=30); camera((9, 7.2, 0), 126, 6, 46)
@scene('p/mostra-finishing-2')
def _(): emboss_card(); studio('#d9d3c7', size=54, soft=8, angle=-74, fill=.16, ambient=.5); camera((0, 1.0, 0), 44, 26, 40, fstop=1.4)
@scene('p/mostra-finishing-3')
def _(): group(swatch(16, 10, .3, color='green', foil='foil-gold'), z=0); studio(BG['mint'], size=50, soft=30, angle=14, fill=1.0); camera((0, -.2, 0), 42, 22, 38, fstop=1.4)

# ---------------------------------------------------------------- a second look: the same pack from closer, so the paper and the print can be judged
CLOSE = {'folje-uv': ((0, .3, 0), 47, -14, 36), 'kartevizita': ((-.6, .4, .8), 30, -12, 30), 'kuti-caji': ((0, 0, 5.4), 45, -10, 16), 'mbajtese-donuti': ((.2, 0, 5.4), 43, -6, 16), 'qese-pastel': ((0, 0, 17.6), 122, -10, 10)}
# picture: camera target, distance, direction, height (only where the usual step closer does not suit)


def closer(path):
    """Turn the picture's own camera into its close-up: nearer, from the other side, with a shallow focus."""
    fn, w, h, kw = SC[path]; name = path[2:]

    def shoot():
        real = globals()['camera']

        def cam(target=(0, 0, 8), dist=78, az=32, el=24, lens=70, shift=(0, 0), fstop=None):
            t, d, a, e = CLOSE.get(name, (target, dist * .56, -az * .8, el * .85 + 3)); real(t, d, a, e, lens=lens, fstop=1.6)
        globals()['camera'] = cam
        try: fn()
        finally: globals()['camera'] = real
    return shoot, w, h, kw


# ---------------------------------------------------------------- groups
def food_group():
    group(gable('take-front', 'take-side', 'take-roof'), x=-17, y=4, rz=8); group(lidded('dessert-top', 'dessert-side', w=21, d=21, h=8.5, lid_h=8.3), x=16, y=9, rz=-14); group(octagon_box(), x=1, y=27, rz=6); group(octagon_box(), x=1, y=27, z=4.5, rz=-4)
    group(scoop(), x=0, y=-5, rz=0); group(donut_holder('#e98d96', 5), x=16, y=-8, rz=-10); group(cup('cupwrap-b'), x=-3, y=9, rz=0)
def product_group():
    group(mailer('mailer-top-red', 'mailer-inside-red', 'mailer-side-red', opened=112, core='kraft'), x=2, y=12, rz=-6); group(carton_cosm(), x=-18.5, y=0, rz=14); group(tea_box('a'), x=-8, y=-9, rz=8); group(tea_box('b'), x=5.4, y=-11, rz=-8); group(pharma('b'), x=18, y=-8, rz=-14); group(cream_tube(), x=-25, y=-6, rz=8)
def label_group():
    group(wine(), x=-10, y=6, rz=8); group(oil(), x=0, y=8, rz=-4); group(jar('jam-a'), x=-5.6, y=-5.5, rz=8); group(yogurt('yogurt-b', '#d23517'), x=9.6, y=5, rz=-8); group(pump(), x=18.4, y=9, rz=-6); group(roll(['jam-a'], 8, 6.6, R=6.6), x=9.4, y=-7.4, rz=0)
def bag_group(): group(BAGS['kraft'](), x=-27, y=6, rz=-8); group(BAGS['colour'](), x=2, y=10, rz=-3); group(BAGS['premium'](), x=26, y=-6, rz=12)
def promo_group(): group(book('cata-cover'), x=-8, y=3, rz=10); group(notebook('note-cover'), x=13, y=8, rz=-9); group(cards('card-a', 18, 'red', color='ink'), x=12, y=-11, rz=14); group(cards('card-b', 8, 'red'), x=1.5, y=-15.5, rz=-6)
@scene('c/kuti-ushqimore')
def _(): food_group(); studio(BG['butter'], size=100, soft=34); camera((1, 7, 6.4), 128, 6, 23)
@scene('c/kuti-produktesh')
def _(): product_group(); studio(BG['sand'], size=96, soft=34); camera((-2.6, 2, 9.5), 117, 6, 20)
@scene('c/etiketa')
def _(): label_group(); studio(BG['blue'], size=86, soft=32); camera((3.4, 0, 12.6), 99, 3, 13)
@scene('c/qese-letre')
def _(): bag_group(); studio(BG['mint'], size=118, soft=36); camera((.6, 0, 19), 176, 4, 11)
@scene('c/materiale-promovuese')
def _(): promo_group(); studio(BG['rose'], size=88, soft=34); camera((2.6, -2.4, 0), 96, 4, 58)
@scene('c/finishing')
def _(): fan([dict(color='green', foil='foil-gold'), dict(color='paper', emboss='foil-gold', rough=.75), dict(color='red', foil='foil-silver', foil_color='#c9ccd2')]); studio(BG['clay'], size=58, soft=28); camera((0, 0, 0), 74, 6, 54)
# banners: the subject sits on the right, the text goes on the left
@scene('banner/etiketa', 1200, 600)
def _(): label_group(); studio(BG['blue'], size=90, soft=32); camera((4, 0, 14.6), 176, 3, 11, shift=(-.21, 0))
@scene('banner/kuti-produktesh', 1200, 600)
def _(): group(mailer('mailer-top-red', 'mailer-inside-red', 'mailer-side-red', opened=0, core='kraft'), rz=7); group(mailer('mailer-top-red', 'mailer-inside-red', 'mailer-side-red', opened=112, core='kraft'), z=8.5, rz=-5); studio(BG['stone'], size=96); camera((0, 1, 16.2), 206, 26, 17, shift=(-.23, 0))
@scene('banner/kuti-ushqimore', 1200, 600)
def _(): group(gable('take-front', 'take-side', 'take-roof'), x=-8, rz=6); group(scoop(), x=7, y=-4); group(lidded('dessert-top', 'dessert-side', w=21, d=21, h=8.5, lid_h=8.3), x=20, y=8, rz=-12); studio(BG['butter'], size=90); camera((7, 0, 9.6), 172, 8, 15, shift=(-.17, 0))
@scene('banner/shrink', 1200, 600)
def _(): group(yogurt('yogurt-a'), x=-4.8, rz=8); group(yogurt('yogurt-b', '#d23517'), x=3.6, y=-1.6, rz=-6); group(yogurt('yogurt-a'), x=12, y=4, rz=20); studio(BG['rose'], size=66); camera((3.4, 0, 8.9), 108, 4, 10, shift=(-.2, 0))
@scene('banner/festat', 1200, 600)
def _(): group(BAGS['premium'](), x=15, y=17, rz=-7); group(gable('gable-gift', 'gable-plain', 'gable-plain', 18, 12, 11, 6.5), x=-3, y=-5, rz=8); group(wine(), x=33, y=-3, rz=-8); studio(BG['rose'], size=110, soft=34); camera((14, 0, 15.5), 212, 6, 12, shift=(-.2, 0))
@scene('misc/production', 1080, 1920)
def _():
    r = random.Random(6); m = paper('white', 'press-sheet', rough=.4, coat=.15); e = paper('white')
    for i in range(38): move(box(100, 70, .34, e, bev=.02, top=m), x=r.uniform(-.35, .35), y=r.uniform(-.35, .35), z=i * .36, rz=r.uniform(-.15, .15))
    z = 38 * .36
    for i, c in enumerate(['red', 'orange', 'butter', 'mint', 'green', 'sky', 'cobalt', 'plum', 'pink', 'cream']): o = [move(box(5.4, 19, .06, paper('white'), bev=.01, top=paper('white')), y=7), move(box(5.4, 12.5, .07, paper(c), bev=.01), y=10.0)]; group(o, rz=46 - i * 11); group(o, x=-22, y=-28, z=z + .08 * i)
    b = plain('#1c1b1a', .3, coat=.4); group([lathe([(3.2, 0), (3.9, 0), (3.9, 5.6), (3.2, 5.6), (3.2, 0)], [b]), lathe([(0, 5.0), (3.2, 5.0), (3.2, 5.2), (0, 5.5)], [glass()])], x=8, y=-20, z=z)
    studio('#d9d6d0', size=150, soft=30); camera((-6, -8, 13), 150, -16, 42, lens=52)
def range_group():
    group(BAGS['kraft'](), x=-46, y=14, rz=-6); group(BAGS['colour'](), x=-20, y=20, rz=-2); group(gable('take-front', 'take-side', 'take-roof'), x=-31, y=-9, rz=6); group(scoop(), x=-14, y=-10)
    group(mailer('mailer-top-red', 'mailer-inside-red', 'mailer-side-red', opened=112, core='kraft'), x=11, y=14, rz=-4); group(jar('jam-a'), x=-3, y=-9, rz=4); group(tea_box('a'), x=9, y=-9, rz=6); group(wine(), x=33, y=13, rz=4); group(oil(), x=43, y=12, rz=-6); group(yogurt('yogurt-b', '#d23517'), x=24.5, y=-7, rz=-6); group(roll(['jam-a'], 8, 6.6, R=6.6), x=39, y=-8); group(pump(), x=53, y=6, rz=-8)
@scene('misc/range', 1600, 800)
def _(): range_group(); studio(BG['sand'], size=140, soft=40); camera((2.4, 0, 19), 221, 0, 11, lens=62)
@scene('og', 1200, 630)
def _(): range_group(); studio(BG['butter'], size=140, soft=40); camera((2.4, 0, 17), 198, 0, 11, lens=60)


if __name__ == '__main__':
    ap = argparse.ArgumentParser(); ap.add_argument('match', nargs='?', default='.'); ap.add_argument('--preview', action='store_true'); ap.add_argument('--close', action='store_true', help='the second, closer picture of every product that has only one'); ap.add_argument('--out', default='renders'); ap.add_argument('--samples', type=int, default=40); ap.add_argument('--skip', action='store_true', help='keep pictures that already exist'); a = ap.parse_args()
    if a.close: SC = {k + '-2': closer(k) for k in SC if k.startswith('p/') and not k.endswith(('-2', '-3')) and k + '-2' not in SC}
    for path, (fn, w, h, kw) in SC.items():
        if not re.search(a.match, path): continue
        f = os.path.abspath(os.path.join(a.out, path + '.png'))
        if a.skip and os.path.exists(f): continue
        os.makedirs(os.path.dirname(f), exist_ok=True); t = time.time(); reset()
        try: fn(); k = .3 if a.preview else 1; render(f, int(w * k), int(h * k), 14 if a.preview else a.samples); print(f'OK {path} {time.time() - t:.1f}s', flush=True)
        except Exception as e:
            import traceback; print('FAIL', path, repr(e), flush=True); traceback.print_exc(limit=-3)
