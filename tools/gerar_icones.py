# Gera os ícones do app (PWA / Google Play) a partir da arte do jogo.
# Uso: python3 tools/gerar_icones.py   (precisa do Pillow)
from PIL import Image, ImageDraw, ImageFilter, ImageChops
import os
R = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
P = lambda *a: os.path.join(R, *a)

def grad(size, c1, c2):
    g = Image.new('RGB', (1, 256))
    for y in range(256):
        t = y / 255
        g.putpixel((0, y), tuple(int(c1[i] + (c2[i] - c1[i]) * t) for i in range(3)))
    return g.resize(size)

def icon(S=512, k=1.0, logo=True, round_=False):
    """k = escala do conteúdo (menor = mais margem, para o ícone 'maskable')."""
    W = 1024
    blue = grad((W, W), (40, 110, 235), (8, 26, 70))
    purp = grad((W, W), (150, 60, 210), (34, 10, 60))
    m = Image.new('L', (W, W), 0)
    ImageDraw.Draw(m).polygon([(W * .58, 0), (W, 0), (W, W), (W * .42, W)], fill=255)
    bg = Image.composite(purp, blue, m).convert('RGBA')
    # brilho central
    glow = Image.new('L', (W, W), 0)
    ImageDraw.Draw(glow).ellipse((W * .2, W * .15, W * .8, W * .75), fill=110)
    glow = glow.filter(ImageFilter.GaussianBlur(120))
    bg = Image.composite(Image.new('RGBA', (W, W), (255, 220, 120, 255)), bg, glow.point(lambda v: v // 2))
    # faixa diagonal dourada
    d = ImageDraw.Draw(bg)
    d.line([(W * .58, 0), (W * .42, W)], fill=(255, 196, 40, 255), width=int(W * .025))
    c = Image.new('RGBA', (W, W), (0, 0, 0, 0))
    sold = Image.open(P('img', 'char_sold1.png')).convert('RGBA').crop((17, 21, 184, 150))
    ali = Image.open(P('img', 'char_alien1.png')).convert('RGBA').crop((20, 18, 179, 147))
    h = int(W * .50 * k)
    def put(im, cx, cy, flip=False):
        im = im.resize((int(im.width * h / im.height), h), Image.LANCZOS)
        if flip: im = im.transpose(Image.FLIP_LEFT_RIGHT)
        fade = Image.new('L', (1, im.height))
        for y in range(im.height):
            fade.putpixel((0, y), int(255 * min(1, max(0, (im.height - y) / (im.height * .28)))))
        im.putalpha(ImageChops.multiply(im.split()[3], fade.resize(im.size)))
        sh = Image.new('RGBA', im.size, (0, 0, 0, 0)); sh.putalpha(im.split()[3].point(lambda v: v * 0.6))
        sh = sh.filter(ImageFilter.GaussianBlur(14))
        c.alpha_composite(sh, (int(cx - im.width / 2) + 10, int(cy - im.height / 2) + 16))
        c.alpha_composite(im, (int(cx - im.width / 2), int(cy - im.height / 2)))
    cy = W / 2 - (W * .07 * k if logo else 0)
    put(sold, W / 2 - W * .19 * k, cy)
    put(ali, W / 2 + W * .19 * k, cy)
    if logo:
        lg = Image.open(P('img', 'logo.png')).convert('RGBA')
        lg = lg.crop(lg.split()[3].getbbox())
        lw = int(W * .86 * k); lg = lg.resize((lw, int(lg.height * lw / lg.width)), Image.LANCZOS)
        c.alpha_composite(lg, (int(W / 2 - lw / 2), int(W / 2 + W * .22 * k - lg.height / 2)))
    bg.alpha_composite(c)
    out = bg.resize((S, S), Image.LANCZOS)
    if round_:
        mk = Image.new('L', (S * 4, S * 4), 0)
        ImageDraw.Draw(mk).rounded_rectangle((0, 0, S * 4 - 1, S * 4 - 1), radius=int(S * 4 * .19), fill=255)
        out.putalpha(mk.resize((S, S), Image.LANCZOS))
    return out

if __name__ == '__main__':
    icon(512).save(P('icon-512.png'))               # ícone normal (quadrado cheio, o Android arredonda)
    icon(192).save(P('icon-192.png'))
    icon(180).convert('RGB').save(P('icon-180.png'))  # iPhone (sem transparência)
    icon(512, k=.74).save(P('icon-maskable-512.png'))  # conteúdo dentro da zona segura (80%)
    icon(192, k=.74).save(P('icon-maskable-192.png'))
    os.makedirs(P('store'), exist_ok=True)
    icon(512).convert('RGB').save(P('store', 'icone_play_512.png'))  # ícone da loja: 512x512 PNG 32 bits
    print('ok')
