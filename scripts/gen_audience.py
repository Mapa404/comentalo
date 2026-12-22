"""Genera las landings por público de Coméntalo: /for-clients y /for-agencies.
Cada texto va en inglés en el HTML y en español en <page>-es.js (selector EN/ES)."""
import json, html

import os
OUT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'public') + '/'
STORE = 'https://chromewebstore.google.com/detail/com%C3%A9ntalo/lmiadokbjehjccfiiojedlibgjmjkica'
LOGO = '<svg aria-hidden="true" height="{s}" viewBox="0 0 64 64" width="{s}"><path d="M4 60V32A28 28 0 0 1 32 4a28 28 0 0 1 0 56z" fill="#0D99FF"></path><circle cx="20.5" cy="32" fill="#fff" r="4.2"></circle><circle cx="32" cy="32" fill="#fff" r="4.2"></circle><circle cx="43.5" cy="32" fill="#fff" r="4.2"></circle></svg>'
X_ICO = '<svg aria-hidden="true" class="no-ico" viewBox="0 0 24 24" width="22" height="22"><circle cx="12" cy="12" r="10" fill="#FDECEC"/><path d="M8.5 8.5l7 7m0-7l-7 7" stroke="#C2362B" stroke-width="1.9" stroke-linecap="round"/></svg>'
CK = '<svg aria-hidden="true" class="ck" viewBox="0 0 16 16" width="16" height="16"><path d="M3.5 8.5l3 3 6-7" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg>'


def store(campaign):
    return f'{STORE}?utm_source=comentalo&amp;utm_medium=web&amp;utm_campaign={campaign}'


class Page:
    def __init__(self, slug):
        self.slug = slug
        self.es = {}

    def t(self, key, en, es, tag='span', attrs=''):
        """Texto traducible: devuelve la etiqueta con data-i18n y guarda el español."""
        k = f'{self.slug}_{key}'
        self.es[k] = es
        a = f' {attrs}' if attrs else ''
        return f'<{tag}{a} data-i18n="{k}">{en}</{tag}>'


def build(slug, meta, sections_fn):
    p = Page(slug)
    body = sections_fn(p)
    url = f'https://comentalo.netlify.app/{slug}'
    page = f'''<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8"/>
<meta content="width=device-width, initial-scale=1" name="viewport"/>
<title>{meta["title"]}</title>
<meta content="index, follow, max-image-preview:large" name="robots"/>
<meta content="{meta["desc"]}" name="description"/>
<meta content="Mapa Bianchi" name="author"/>
<meta content="#0A6FC0" name="theme-color"/>
<link href="{url}" rel="canonical"/>
<link href="/favicon.ico" rel="icon" sizes="32x32"/>
<link href="/favicon.svg" rel="icon" type="image/svg+xml"/>
<link href="/apple-touch-icon.png" rel="apple-touch-icon"/>
<link href="/site.webmanifest" rel="manifest"/>
<meta content="website" property="og:type"/>
<meta content="Coméntalo" property="og:site_name"/>
<meta content="{url}" property="og:url"/>
<meta content="{meta["title"]}" property="og:title"/>
<meta content="{meta["desc"]}" property="og:description"/>
<meta content="https://comentalo.netlify.app/og-image-v2.png" property="og:image"/>
<meta content="1200" property="og:image:width"/>
<meta content="630" property="og:image:height"/>
<meta content="Coméntalo: a highlighted sentence on a web page with a comment next to it." property="og:image:alt"/>
<meta content="en_US" property="og:locale"/>
<meta content="summary_large_image" name="twitter:card"/>
<meta content="{meta["title"]}" name="twitter:title"/>
<meta content="{meta["desc"]}" name="twitter:description"/>
<meta content="https://comentalo.netlify.app/og-image-v2.png" name="twitter:image"/>
<script type="application/ld+json">{json.dumps(meta["ld"], ensure_ascii=False)}</script>
<link href="https://fonts.googleapis.com" rel="preconnect"/>
<link crossorigin="" href="https://fonts.gstatic.com" rel="preconnect"/>
<link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800&amp;display=swap" rel="stylesheet"/>
<link href="/landing.css" rel="stylesheet"/>
<script defer="" src="/{slug}-es.js"></script>
<script defer="" src="/landing-i18n.js"></script>
<script defer="" src="/medicion.js"></script>
<script defer="" src="/demo.js"></script>
</head>
<body class="landing aud">
{p.t("skip", "Skip to content", "Ir al contenido", "a", 'class="skip" href="#main"')}
<header class="nav">
<div class="nav-in">
<a aria-label="Coméntalo, home" class="brand" href="/">{LOGO.format(s=26)} Coméntalo</a>
<nav aria-label="Main">
{p.t("nav_how", "How it works", "Cómo funciona", "a", 'href="#how"')}
{p.t("nav_other", meta["other_en"], meta["other_es"], "a", f'href="{meta["other_href"]}"')}
{p.t("nav_pricing", "Pricing", "Precios", "a", 'href="/#pricing"')}
</nav>
<div aria-label="Language" class="lang" role="group"><button aria-pressed="true" data-lang="en" type="button">EN</button><button aria-pressed="false" data-lang="es" type="button">ES</button></div>
{p.t("nav_cta", "Add to Chrome", "Agregar a Chrome", "a", f'class="btn-sm" data-instalar="{slug}-menu" href="{store(slug + "-menu")}" rel="noopener"')}
</div>
</header>
<main id="main" tabindex="-1">
{body}
</main>
<footer class="site-foot">
<div class="foot-in">
<a aria-label="Coméntalo, home" class="brand" href="/">{LOGO.format(s=22)} Coméntalo</a>
{p.t("foot_by", 'Designed with love from Buenos Aires 🇦🇷 by <a href="https://mapabianchi.online" rel="author">Mapa Bianchi</a> and Rebeca 🦮', 'Diseñado con amor desde Buenos Aires 🇦🇷 por <a href="https://mapabianchi.online" rel="author">Mapa Bianchi</a> y Rebeca 🦮', "p")}
<nav aria-label="Footer">
{p.t("foot_clients", "For clients", "Para clientes", "a", 'href="/for-clients"')}
{p.t("foot_agencies", "For agencies", "Para agencias", "a", 'href="/for-agencies"')}
{p.t("foot_install", "Install", "Instalar", "a", f'data-instalar="{slug}-pie" href="{store(slug + "-pie")}" rel="noopener"')}
{p.t("foot_privacy", "Privacy", "Privacidad", "a", 'href="/privacy"')}
</nav>
</div>
</footer>
</body>
</html>
'''
    open(OUT + slug + '.html', 'w').write(page)
    js = ('/* Textos en español de /' + slug + ' (el selector EN/ES los usa) */\n'
          'window.LANDING_ES = ' + json.dumps(p.es, ensure_ascii=False, indent=2) + ';\n'
          'window.LANDING_HEAD_ES = ' + json.dumps({'title': meta['title_es'], 'desc': meta['desc_es']}, ensure_ascii=False) + ';\n')
    open(OUT + slug + '-es.js', 'w').write(js)
    print(slug, len(p.es), 'textos')


def hero(p, slug, eyebrow, h1, lead, stage):
    return f'''<section aria-labelledby="h1" class="hero">
{p.t("eyebrow", f'<span aria-hidden="true" class="dot"></span> {eyebrow[0]}', f'<span aria-hidden="true" class="dot"></span> {eyebrow[1]}', "p", 'class="eyebrow"')}
{p.t("h1", h1[0], h1[1], "h1", 'id="h1"')}
{p.t("lead", lead[0], lead[1], "p", 'class="lead"')}
<div class="cta">
{p.t("cta1", 'Add to Chrome <span aria-hidden="true">— it’s free</span>', 'Agregar a Chrome <span aria-hidden="true">— es gratis</span>', "a", f'class="btn-primary" data-instalar="{slug}-portada" href="{store(slug + "-portada")}" rel="noopener"')}
{p.t("cta2", 'Try it on this page <kbd>⌥C</kbd>', 'Probalo en esta página <kbd>⌥C</kbd>', "button", f'class="btn-secondary" data-demo-toggle="{slug}" type="button"')}
</div>
{stage}
</section>'''


def nomore(p, label, h2, sub, items):
    lis = ''.join(f'''<li>{X_ICO}<div>{p.t(f"no{i}_t", en_t, es_t, "h3")}{p.t(f"no{i}_d", en_d, es_d, "p")}</div></li>'''
                  for i, ((en_t, es_t), (en_d, es_d)) in enumerate(items))
    return f'''<section aria-labelledby="no-h" class="block" id="no-more">
{p.t("no_label", label[0], label[1], "p", 'class="label"')}
{p.t("no_h", h2[0], h2[1], "h2", 'id="no-h"')}
{p.t("no_sub", sub[0], sub[1], "p", 'class="sub"')}
<ul class="no-more">{lis}</ul>
</section>'''


def cards(p, key, label, h2, sub, items, sid=None, cls='features'):
    lis = ''.join(f'''<li><span aria-hidden="true" class="f-ico">{ico}</span>{p.t(f"{key}{i}_t", en_t, es_t, "h3")}{p.t(f"{key}{i}_d", en_d, es_d, "p")}</li>'''
                  for i, (ico, (en_t, es_t), (en_d, es_d)) in enumerate(items))
    sid_attr = f' id="{sid}"' if sid else ''
    return f'''<section aria-labelledby="{key}-h" class="block"{sid_attr}>
{p.t(f"{key}_label", label[0], label[1], "p", 'class="label"')}
{p.t(f"{key}_h", h2[0], h2[1], "h2", f'id="{key}-h"')}
{p.t(f"{key}_sub", sub[0], sub[1], "p", 'class="sub"')}
<ul class="{cls}">{lis}</ul>
</section>'''


def steps(p, label, h2, items):
    lis = ''.join(f'''<li class="step-n"><span class="n" aria-hidden="true">{i + 1}</span><div>{p.t(f"st{i}_t", en_t, es_t, "h3")}{p.t(f"st{i}_d", en_d, es_d, "p")}</div></li>'''
                  for i, ((en_t, es_t), (en_d, es_d)) in enumerate(items))
    return f'''<section aria-labelledby="how-h" class="block" id="how">
{p.t("how_label", label[0], label[1], "p", 'class="label"')}
{p.t("how_h", h2[0], h2[1], "h2", 'id="how-h"')}
<ol class="flow">{lis}</ol>
</section>'''


def faq(p, items):
    det = ''.join(f'''<details class="faq-item"><summary>{p.t(f"fq{i}_q", en_q, es_q, "h3")}</summary>{p.t(f"fq{i}_a", en_a, es_a, "p")}</details>'''
                  for i, ((en_q, es_q), (en_a, es_a)) in enumerate(items))
    return f'''<section aria-labelledby="faq-h" class="block" id="faq">
{p.t("faq_label", "FAQ", "Preguntas", "p", 'class="label"')}
{p.t("faq_h", "Questions, answered.", "Preguntas frecuentes.", "h2", 'id="faq-h"')}
<div class="faq">{det}</div>
</section>'''


def final(p, slug, h2, sub, cross):
    return f'''<section aria-labelledby="final-h" class="final">
{p.t("final_h", h2[0], h2[1], "h2", 'id="final-h"')}
{p.t("final_sub", sub[0], sub[1], "p")}
<div class="cta">
{p.t("final_cta", "Add to Chrome — it’s free", "Agregar a Chrome — es gratis", "a", f'class="btn-primary" data-instalar="{slug}-cierre" href="{store(slug + "-cierre")}" rel="noopener"')}
{p.t("final_try", 'Try it on this page <kbd>⌥C</kbd>', 'Probalo en esta página <kbd>⌥C</kbd>', "button", f'class="btn-secondary" data-demo-toggle="{slug}-cierre" type="button"')}
</div>
{p.t("final_cross", cross[0], cross[1], "p", 'class="cross"')}
</section>'''


ICO = {
    'image': '<svg fill="none" height="22" viewBox="0 0 24 24" width="22"><rect height="16" rx="3" stroke="currentColor" stroke-width="1.7" width="18" x="3" y="4"/><circle cx="9" cy="10" r="2" stroke="currentColor" stroke-width="1.6"/><path d="M4 17l5-4 4 3 3-2 4 3" stroke="currentColor" stroke-linejoin="round" stroke-width="1.6"/></svg>',
    'globe': '<svg fill="none" height="22" viewBox="0 0 24 24" width="22"><circle cx="12" cy="12" r="9" stroke="currentColor" stroke-width="1.7"/><path d="M3 12h18M12 3c3 3.5 3 14.5 0 18M12 3c-3 3.5-3 14.5 0 18" stroke="currentColor" stroke-width="1.5"/></svg>',
    'video': '<svg fill="none" height="22" viewBox="0 0 24 24" width="22"><rect height="12" rx="2" stroke="currentColor" stroke-width="1.7" width="13" x="3" y="6"/><path d="M16 10.5l5-3v9l-5-3z" stroke="currentColor" stroke-linejoin="round" stroke-width="1.7"/></svg>',
    'link': '<svg fill="none" height="22" viewBox="0 0 24 24" width="22"><path d="M10 14l4-4M10.5 6.5l1.5-1.5a4 4 0 015.7 5.7l-1.5 1.5M13.5 17.5L12 19a4 4 0 01-5.7-5.7l1.5-1.5" stroke="currentColor" stroke-linecap="round" stroke-width="1.7"/></svg>',
    'pdf': '<svg fill="none" height="22" viewBox="0 0 24 24" width="22"><path d="M6 3h8l4 4v14H6z" stroke="currentColor" stroke-linejoin="round" stroke-width="1.7"/><path d="M14 3v4h4M9 13h6M9 17h4" stroke="currentColor" stroke-linecap="round" stroke-width="1.6"/></svg>',
    'target': '<svg fill="none" height="22" viewBox="0 0 24 24" width="22"><rect height="10" rx="2" stroke="currentColor" stroke-width="1.7" stroke-dasharray="3 2.4" width="14" x="5" y="7"/><path d="M15 15l5 5" stroke="currentColor" stroke-linecap="round" stroke-width="1.7"/></svg>',
    'flask': '<svg fill="none" height="22" viewBox="0 0 24 24" width="22"><path d="M9 3h6M10 3v6l-5 9a2 2 0 001.8 3h10.4a2 2 0 001.8-3l-5-9V3" stroke="currentColor" stroke-linejoin="round" stroke-width="1.7"/><path d="M7.5 15h9" stroke="currentColor" stroke-width="1.5"/></svg>',
    'users': '<svg fill="none" height="22" viewBox="0 0 24 24" width="22"><circle cx="9" cy="9" r="3.2" stroke="currentColor" stroke-width="1.7"/><path d="M3.5 19c.8-3 3-4.5 5.5-4.5s4.7 1.5 5.5 4.5" stroke="currentColor" stroke-linecap="round" stroke-width="1.7"/><circle cx="17" cy="8" r="2.4" stroke="currentColor" stroke-width="1.5"/><path d="M16 13.2c2.4-.3 4 1 4.6 3.3" stroke="currentColor" stroke-linecap="round" stroke-width="1.5"/></svg>',
    'redo': '<svg fill="none" height="22" viewBox="0 0 24 24" width="22"><path d="M4 12a8 8 0 0113.7-5.6L20 9M20 4v5h-5" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="1.7"/><path d="M20 12a8 8 0 01-13.7 5.6" stroke="currentColor" stroke-linecap="round" stroke-width="1.7"/></svg>',
}


# ---------------------------------------------------------------- Clientes
def clients(p):
    stage = f'''<div aria-hidden="true" class="stage aud-stage">
<div class="window">
<div class="win-bar"><i></i><i></i><i></i><span class="url">yourbrand.com</span></div>
<div class="win-body site-mock">
<div class="sm-nav"><b>Your Brand</b><span></span><span></span><span></span></div>
<div class="sm-hero">
<div class="sm-img sel"><span class="sel-tag">{p.t("mk_tag", "Image · IMG", "Imagen · IMG")}</span><span class="pin-inline sel-pin">+</span></div>
<div class="sm-copy">{p.t("mk_h", "Fresh bread, every morning.", "Pan recién hecho, todas las mañanas.", "p", 'class="sm-title"')}<span class="line"></span><span class="line short"></span><span class="sm-btn"></span></div>
</div>
</div>
</div>
<div class="bubble">
<div class="b-head"><span class="av">S</span><b>Sama</b>{p.t("mk_now", "just now", "recién", "small")}</div>
{p.t("mk_on", "On <b>Image · IMG</b>", "Sobre <b>Imagen · IMG</b>", "p", 'class="b-on"')}
{p.t("mk_msg", "Can we use this photo instead? It feels warmer.", "¿Podemos usar esta foto? Se siente más cálida.", "p")}
<div class="b-att"><span class="att-img"></span><span class="att-img a2"></span></div>
<div class="b-foot"><span class="tools">☺  📷  🎬</span><span class="send">↑</span></div>
</div>
</div>'''
    out = hero(p, 'for-clients',
               ('For clients reviewing a website', 'Para clientes que revisan una web'),
               ('Ask for changes <br/>right on <span class="mark">the site</span>.', 'Pedí cambios <br/>directo sobre <span class="mark">la web</span>.'),
               ('Click the part you want changed, write what you want and add a screenshot of how it should look. Your agency gets one link with every comment in the exact spot, so nothing gets lost or misunderstood.',
                'Hacé clic en la parte que querés cambiar, escribí qué querés y sumá una captura de cómo debería quedar. Tu agencia recibe un link con cada comentario en el lugar exacto, así nada se pierde ni se malinterpreta.'),
               stage)
    out += nomore(p, ('No more', 'Olvidate'), ('Feedback that finally gets understood.', 'Feedback que por fin se entiende.'),
                  ('Asking for changes on a website shouldn’t be a project of its own.', 'Pedir cambios en una web no debería ser un proyecto aparte.'), [
        (('Slide decks with blurry screenshots', 'Presentaciones con capturas borrosas'),
         ('No more building a PowerPoint or a PDF to ask for changes, or decoding one. Each comment lives on the exact spot it’s about.', 'Basta de armar un PowerPoint o un PDF para pedir cambios, o de descifrar uno. Cada comentario vive en el lugar exacto del que habla.')),
        (('Endless email threads', 'Cadenas de mails eternas'),
         ('Every change has its own thread with replies, so nothing gets buried in “Re: Re: Fwd: website changes v3”.', 'Cada cambio tiene su propio hilo con respuestas, así nada se pierde en “Re: Re: Fwd: cambios web v3”.')),
        (('Feedback scattered across WhatsApp', 'Pedidos perdidos en WhatsApp'),
         ('Stop sending changes in five chats and three phones. Everything stays on the site, in order.', 'Dejá de mandar cambios en cinco chats y tres teléfonos. Todo queda sobre la web, en orden.')),
        (('Long emails explaining where things are', 'Mails largos explicando dónde está cada cosa'),
         ('No more “the button on the left, under the title”. Point at it and Coméntalo knows which heading, image or button you mean.', 'Nada de “el botón de la izquierda, abajo del título”. Señalalo y Coméntalo sabe a qué título, imagen o botón te referís.')),
        (('Cropping screenshots by hand', 'Recortar capturas a mano'),
         ('Click an element and the screenshot is attached for you. Mark it up with highlights, arrows and circles before you send it.', 'Hacé clic en un elemento y la captura se adjunta sola. Marcala con resaltados, flechas y círculos antes de mandarla.')),
        (('Calls to walk through every change', 'Llamadas para repasar cada cambio'),
         ('Each comment explains itself, with the words or the element it’s about. No meeting needed to go over the list.', 'Cada comentario se explica solo, con la frase o el elemento del que habla. No hace falta una reunión para repasar la lista.')),
    ])
    out += cards(p, 'show', ('Show, don’t describe', 'Mostrá, no describas'), ('Show exactly what you want instead.', 'Mostrá exactamente qué querés en su lugar.'),
                 ('Words are the hardest way to explain a design. Coméntalo lets you show it.', 'Las palabras son la forma más difícil de explicar un diseño. Con Coméntalo lo mostrás.'), [
        (ICO['image'], ('Paste the image you want', 'Pegá la imagen que querés'),
         ('Found the photo, logo or banner that should replace the current one? Paste it right into the comment, on top of the one that’s there.', '¿Encontraste la foto, el logo o el banner que tiene que ir en lugar del actual? Pegalo en el comentario, justo sobre el que está.')),
        (ICO['globe'], ('Point at sites you like', 'Señalá webs que te gustan'),
         ('Comment on any website, not just yours: “I want our menu to work like this.” Share the link with your agency as a reference.', 'Comentá cualquier web, no solo la tuya: “Quiero que nuestro menú funcione así”. Compartí el link con tu agencia como referencia.')),
        (ICO['video'], ('Record what moves', 'Grabá lo que se mueve'),
         ('Animations, hover effects and bugs are hard to describe. Record up to 15 seconds of the screen instead.', 'Animaciones, efectos y errores son difíciles de describir. Grabá hasta 15 segundos de la pantalla.')),
        (ICO['link'], ('Send it all in one link', 'Mandá todo en un link'),
         ('One link holds every comment on the page. Your agency can see them on the site, or as a list they can download as a PDF.', 'Un solo link reúne todos los comentarios de la página. Tu agencia los ve sobre la web o en una lista que puede descargar en PDF.')),
    ], cls='features')
    out += cards(p, 'when', ('When to use it', 'Cuándo usarlo'), ('From first draft to full redesign.', 'Desde el primer borrador hasta un rediseño completo.'),
                 ('Coméntalo works on live sites, test links and any page you can open in Chrome.', 'Coméntalo funciona en webs publicadas, links de prueba y cualquier página que abras en Chrome.'), [
        (ICO['flask'], ('Reviewing a new site before launch', 'Revisar una web nueva antes de publicarla'),
         ('Go through the test link page by page and leave every change where it belongs.', 'Recorré el link de prueba página por página y dejá cada cambio donde corresponde.')),
        (ICO['target'], ('Asking for changes on your live site', 'Pedir cambios en tu web publicada'),
         ('A new price, a typo, a photo that’s out of date: comment on it and send the link.', 'Un precio nuevo, un error de tipeo, una foto vieja: comentalo y mandá el link.')),
        (ICO['redo'], ('Planning a redesign from scratch', 'Planear un rediseño desde cero'),
         ('Walk through your current site and mark what to keep, change or drop. Then comment on sites you like. Those two links are your brief.', 'Recorré tu web actual y marcá qué mantener, cambiar o sacar. Después comentá webs que te gustan. Esos dos links son tu brief.')),
    ], cls='features three')
    out += steps(p, ('How it works', 'Cómo funciona'), ('Three steps, no account.', 'Tres pasos, sin cuenta.'), [
        (('Add Coméntalo to Chrome', 'Agregá Coméntalo a Chrome'), ('It’s free and takes a few seconds. No sign-up.', 'Es gratis y tarda unos segundos. Sin registrarte.')),
        (('Comment right on the site', 'Comentá directo sobre la web'), ('Press ⌥C (Alt+C on Windows), then select a sentence or click any element. Add a screenshot, an image or a video if you need to.', 'Apretá ⌥C (Alt+C en Windows) y seleccioná una frase o hacé clic en cualquier elemento. Sumá una captura, una imagen o un video si hace falta.')),
        (('Send one link to your agency', 'Mandale un link a tu agencia'), ('Click “Share all” in the panel and paste the link in your email or chat. That’s the whole brief.', 'Tocá “Share all” (“Compartir todos” con la extensión en español) y pegá el link en tu mail o chat. Ese es todo el pedido.')),
    ])
    out += faq(p, [
        (('Does my agency need the extension?', '¿Mi agencia necesita la extensión?'),
         ('To see the comments pinned on the site, yes, and it’s free. Without it they can still open your link and see every comment, screenshot and video on one page, and download it as a PDF.', 'Para ver los comentarios marcados sobre la web, sí, y es gratis. Sin la extensión igual pueden abrir tu link y ver todos los comentarios, capturas y videos en una página, y descargarla en PDF.')),
        (('Do I need an account?', '¿Necesito una cuenta?'),
         ('No. Your comments are saved in your browser until you decide to share them with a link.', 'No. Tus comentarios se guardan en tu navegador hasta que decidís compartirlos con un link.')),
        (('Can I use it on a site that isn’t published yet?', '¿Lo puedo usar en una web que todavía no está publicada?'),
         ('Yes. If you can open the test link in Chrome, you can comment on it.', 'Sí. Si podés abrir el link de prueba en Chrome, lo podés comentar.')),
        (('Is it free?', '¿Es gratis?'),
         ('Yes, Coméntalo is free for you and for your agency.', 'Sí, Coméntalo es gratis para vos y para tu agencia.')),
    ])
    out += final(p, 'for-clients', ('Your next round of changes, <br/>in one link.', 'Tu próxima ronda de cambios, <br/>en un link.'),
                 ('Free for Chrome on Mac and Windows.', 'Gratis para Chrome en Mac y Windows.'),
                 ('Work at an agency? <a href="/for-agencies">See how teams use Coméntalo →</a>', '¿Trabajás en una agencia? <a href="/for-agencies">Mirá cómo lo usan los equipos →</a>'))
    return out


# ---------------------------------------------------------------- Agencias
def agencies(p):
    stage = f'''<div aria-hidden="true" class="stage aud-stage">
<div class="window">
<div class="win-bar"><i></i><i></i><i></i><span class="url">staging.clientsite.com/pricing</span></div>
<div class="win-body site-mock">
<div class="sm-nav"><b>Client Site</b><span></span><span></span><span></span></div>
<div class="sm-plans">
<div class="sm-plan"><span class="line short"></span><span class="sm-price">$19</span><span class="line"></span><span class="line"></span></div>
<div class="sm-plan"><span class="line short"></span><span class="sm-price">$49</span><span class="line"></span><span class="line"></span><span class="sm-btn sel"><span class="sel-tag">{p.t("mk_tag", "Button · BUTTON", "Botón · BUTTON")}</span><span class="pin-inline sel-pin">+</span></span></div>
<div class="sm-plan"><span class="line short"></span><span class="sm-price">$99</span><span class="line"></span><span class="line"></span></div>
</div>
</div>
</div>
<div class="bubble">
<div class="b-head"><span class="av">J</span><b>Julia</b>{p.t("mk_role", "Design", "Diseño", "small")}</div>
{p.t("mk_on", "On <b>Button · BUTTON</b>", "Sobre <b>Botón · BUTTON</b>", "p", 'class="b-on"')}
{p.t("mk_msg", "Padding should be 16px like in Figma, and the label is “Start free trial”.", "El padding va en 16px como en Figma, y el texto es “Start free trial”.", "p")}
<div class="b-reply"><span class="av av2">T</span>{p.t("mk_reply", "<b>Tom</b> Fixed in the next deploy ✓", "<b>Tom</b> Corregido en el próximo deploy ✓", "p")}</div>
<div class="b-foot"><span class="tools">☺  📷  🎬</span><span class="send">↑</span></div>
</div>
</div>'''
    out = hero(p, 'for-agencies',
               ('For agencies and web teams', 'Para agencias y equipos web'),
               ('Internal reviews that don’t <br/>get lost in <span class="mark">the chat</span>.', 'Revisiones internas que no <br/>se pierden en <span class="mark">el chat</span>.'),
               ('Design, development, copy and QA leave feedback right on the staging site. Every note points at the exact element, with a screenshot, so whoever fixes it knows what and where.',
                'Diseño, desarrollo, contenido y QA dejan el feedback directo sobre la web de prueba. Cada nota señala el elemento exacto, con captura, así quien lo corrige sabe qué y dónde.'),
               stage)
    out += nomore(p, ('No more', 'Olvidate'), ('Less back and forth, more shipping.', 'Menos idas y vueltas, más entregas.'),
                  ('Every review round has the same problems. Coméntalo removes them.', 'Cada ronda de revisión tiene los mismos problemas. Coméntalo los saca del medio.'), [
        (('Feedback split across Slack, WhatsApp and email', 'Feedback repartido entre Slack, WhatsApp y mail'),
         ('Every comment for a page lives on the page, in one list your whole team can open.', 'Cada comentario de una página vive en la página, en una lista que todo el equipo puede abrir.')),
        (('Tickets that say “fix the header”', 'Tareas que dicen “arreglar el header”'),
         ('Which header, on which page? Each comment carries the URL, the element and a screenshot.', '¿Qué header, en qué página? Cada comentario lleva la dirección, el elemento y una captura.')),
        (('Screenshots with red arrows nobody can find', 'Capturas con flechas rojas que nadie encuentra'),
         ('Mark-ups stay attached to the comment, next to the replies, not in someone’s downloads folder.', 'Las marcas quedan dentro del comentario, junto a las respuestas, no en la carpeta de descargas de alguien.')),
        (('Meetings to explain what a comment meant', 'Reuniones para explicar qué quiso decir un comentario'),
         ('The quote, the element and the screenshot travel with the note. It makes sense the first time.', 'La frase citada, el elemento y la captura viajan con la nota. Se entiende a la primera.')),
        (('Retyping client feedback into tasks', 'Pasar el feedback del cliente a mano'),
         ('Send your client the same tool. Their comments arrive on the site, already in context.', 'Pasale a tu cliente la misma herramienta. Sus comentarios llegan sobre la web, con todo el contexto.')),
        (('Explaining the same fix twice', 'Explicar dos veces el mismo arreglo'),
         ('Mark a comment as resolved when it’s fixed. If the issue comes back, the whole thread is still there.', 'Marcá el comentario como resuelto cuando está arreglado. Si el problema vuelve, el hilo completo sigue ahí.')),
    ])
    out += cards(p, 'why', ('Built for review rounds', 'Pensado para rondas de revisión'), ('Everything the person fixing it needs.', 'Todo lo que necesita quien lo corrige.'),
                 ('Feedback is only useful if someone can act on it without asking again.', 'El feedback sirve si alguien puede resolverlo sin volver a preguntar.'), [
        (ICO['target'], ('Context comes attached', 'El contexto viene incluido'),
         ('The page, the element’s name, the quoted words and a screenshot. No more guessing.', 'La página, el nombre del elemento, la frase citada y una captura. Sin adivinar.')),
        (ICO['link'], ('One link per round', 'Un link por ronda'),
         ('Share every comment on a page with one link. Anyone can open it, with or without the extension.', 'Compartí todos los comentarios de una página con un link. Cualquiera lo abre, con o sin la extensión.')),
        (ICO['pdf'], ('PDF for the record', 'PDF para dejar registro'),
         ('Download a round of comments as a PDF to attach to a ticket, a change request or a QA report.', 'Descargá una ronda de comentarios en PDF para sumarla a una tarea, un pedido de cambios o un reporte de QA.')),
        (ICO['globe'], ('Staging, local or live', 'Prueba, local o publicada'),
         ('If it opens in Chrome, your team can comment on it: test links, your local build or the live site.', 'Si abre en Chrome, tu equipo lo puede comentar: links de prueba, la versión local o la web publicada.')),
    ], cls='features')
    out += steps(p, ('A better workflow', 'Un mejor circuito'), ('From internal QA to client sign-off.', 'De la revisión interna a la aprobación del cliente.'), [
        (('Review it internally first', 'Revisalo primero en el equipo'), ('Design, copy and QA comment on the staging site before the client sees it. Developers fix and mark each comment as resolved.', 'Diseño, contenido y QA comentan la web de prueba antes de que la vea el cliente. Desarrollo corrige y marca cada comentario como resuelto.')),
        (('Send it to your client', 'Mandásela al cliente'), ('Share the staging link and our <a href="/for-clients">guide for clients</a>. They comment on the same site, in the same way.', 'Compartí el link de prueba y nuestra <a href="/for-clients">guía para clientes</a>. Comentan la misma web, de la misma forma.')),
        (('Close the round with a PDF', 'Cerrá la ronda con un PDF'), ('Share all the comments in one link and download them as a PDF: a clear record of what was asked and what changed.', 'Compartí todos los comentarios en un link y descargalos en PDF: un registro claro de qué se pidió y qué cambió.')),
    ])
    teams = f'''<section aria-labelledby="teams-h" class="block" id="teams">
<div class="teams-card">
<div>
{p.t("tm_label", 'Coming soon <span class="soon">Teams</span>', 'Próximamente <span class="soon">Teams</span>', "p", 'class="label"')}
{p.t("tm_h", "Coméntalo for Teams", "Coméntalo for Teams", "h2", 'id="teams-h"')}
{p.t("tm_sub", "Shared comments for your whole team, plus clients who comment for free.", "Comentarios compartidos para todo tu equipo, y clientes que comentan gratis.", "p", 'class="sub"')}
<ul class="feats">
<li>{CK}{p.t("tm0", "Your team sees every note on the page", "Tu equipo ve cada nota en la página")}</li>
<li>{CK}{p.t("tm1", "@mentions, with a badge on the extension", "@menciones, con un aviso en la extensión")}</li>
<li>{CK}{p.t("tm2", "Assign comments and resolve them together", "Asigná comentarios y resolvelos en equipo")}</li>
<li>{CK}{p.t("tm3", "PDF reports for QA and clients", "Reportes en PDF para QA y clientes")}</li>
</ul>
</div>
<div class="tm-side">
<p class="price"><span class="amt">$4</span> {p.t("tm_per", "per person / month, billed yearly", "por persona / mes, pago anual", "span", 'class="per"')}</p>
{p.t("tm_cta", "Join the waitlist", "Sumarme a la lista de espera", "a", 'class="btn-dark tm-btn" href="/#pricing"')}
</div>
</div>
</section>'''
    out += teams
    out += faq(p, [
        (('Is it free for my team?', '¿Es gratis para mi equipo?'),
         ('Yes. Everyone can install Coméntalo for free and share comments with a link. Coméntalo for Teams will add shared spaces, mentions and assignments.', 'Sí. Todos pueden instalar Coméntalo gratis y compartir comentarios con un link. Coméntalo for Teams va a sumar espacios compartidos, menciones y asignaciones.')),
        (('Do our clients have to pay?', '¿Nuestros clientes tienen que pagar?'),
         ('No. Clients use the free extension, and they’ll comment for free on Teams too.', 'No. Los clientes usan la extensión gratis, y en Teams también van a comentar gratis.')),
        (('Does it work on password-protected staging sites?', '¿Funciona en webs de prueba con contraseña?'),
         ('Yes, as long as the person commenting can open the page in Chrome.', 'Sí, siempre que quien comenta pueda abrir la página en Chrome.')),
        (('Where are the comments stored?', '¿Dónde se guardan los comentarios?'),
         ('In each person’s browser. Only the comments you share with a link are uploaded, and you can stop sharing them anytime.', 'En el navegador de cada persona. Solo se suben los comentarios que compartís con un link, y podés dejar de compartirlos cuando quieras.')),
    ])
    out += final(p, 'for-agencies', ('Your next review round, <br/>in one link.', 'Tu próxima ronda de revisión, <br/>en un link.'),
                 ('Free for Chrome on Mac and Windows.', 'Gratis para Chrome en Mac y Windows.'),
                 ('Sending a site to a client? <a href="/for-clients">Share our guide for clients →</a>', '¿Le mandás una web a un cliente? <a href="/for-clients">Compartile nuestra guía para clientes →</a>'))
    return out


def ld(name, desc, url):
    return {"@context": "https://schema.org", "@type": "WebPage", "name": name, "description": desc, "url": url,
            "inLanguage": "en-US", "isPartOf": {"@type": "WebSite", "name": "Coméntalo", "url": "https://comentalo.netlify.app/"},
            "about": {"@type": "SoftwareApplication", "name": "Coméntalo", "applicationCategory": "BrowserApplication",
                      "operatingSystem": "Chrome", "offers": {"@type": "Offer", "price": "0", "priceCurrency": "USD"}, "installUrl": STORE}}


cd = 'Ask your web agency for changes right on the site: point at the exact element, paste the image you want and send every comment in one link. Free Chrome extension.'
build('for-clients', {
    'title': 'Coméntalo for clients · Ask your agency for website changes, right on the site',
    'title_es': 'Coméntalo para clientes · Pedile cambios a tu agencia directo sobre la web',
    'desc': cd,
    'desc_es': 'Pedile cambios a tu agencia directo sobre la web: señalá el elemento exacto, pegá la imagen que querés y mandá todos los comentarios en un link. Extensión gratis para Chrome.',
    'other_en': 'For agencies', 'other_es': 'Para agencias', 'other_href': '/for-agencies',
    'ld': ld('Coméntalo for clients', cd, 'https://comentalo.netlify.app/for-clients'),
}, clients)
ad = 'Internal website reviews for agencies and web teams: comments pinned to the exact element, with screenshots, shared in one link and exported as PDF. Free Chrome extension.'
build('for-agencies', {
    'title': 'Coméntalo for agencies · Website reviews that don’t get lost in chat',
    'title_es': 'Coméntalo para agencias · Revisiones web que no se pierden en el chat',
    'desc': ad,
    'desc_es': 'Revisiones de sitios web para agencias y equipos: comentarios fijados al elemento exacto, con capturas, compartidos en un link y exportados en PDF. Extensión gratis para Chrome.',
    'other_en': 'For clients', 'other_es': 'Para clientes', 'other_href': '/for-clients',
    'ld': ld('Coméntalo for agencies', ad, 'https://comentalo.netlify.app/for-agencies'),
}, agencies)
