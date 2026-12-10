"""Desenha os ícones do site instalado (public/icones/), no mesmo desenho do favicon:
o 言 branco em Zen Maru Gothic sobre o degradê azul. Uso:

    python -I scripts/icones.py src/assets/fontes/ZenMaruGothic-Bold.woff2 public/icones

Precisa do Pillow. A versão "mascara" ocupa o quadro todo, com o 言 dentro da área segura,
para o Android recortar no formato que quiser.
"""
import sys
from PIL import Image, ImageDraw, ImageFont
fonte, saida = sys.argv[1], sys.argv[2]
def grad(n):
    img = Image.new('RGB', (n, n))
    px = img.load()
    stops = [(0,(0x5b,0x8c,0xff)),(.55,(0x2f,0x62,0xe6)),(1,(0x7a,0x4d,0xff))]
    for y in range(n):
        for x in range(n):
            t = (x+y)/(2*(n-1))
            for (a,ca),(b,cb) in zip(stops, stops[1:]):
                if a <= t <= b:
                    k=(t-a)/(b-a); px[x,y]=tuple(round(ca[i]+(cb[i]-ca[i])*k) for i in range(3)); break
    return img
def icone(n, redondo, escala):
    g = grad(n).convert('RGBA')
    if redondo:
        m = Image.new('L',(n,n),0); ImageDraw.Draw(m).rounded_rectangle([0,0,n-1,n-1], radius=round(n*.26), fill=255)
        g.putalpha(m)
    d = ImageDraw.Draw(g)
    f = ImageFont.truetype(fonte, round(n*escala))
    d.text((n/2, n/2), '言', font=f, fill='white', anchor='mm')
    return g
for n in (192, 512):
    icone(n, True, .6).save(f'{saida}/icone-{n}.png', optimize=True)
icone(512, False, .5).save(f'{saida}/icone-mascara-512.png', optimize=True)
icone(180, False, .6).convert('RGB').save(f'{saida}/apple-touch-icon.png', optimize=True)
