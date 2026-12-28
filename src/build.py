#!/usr/bin/env python3
"""Costruisce Sendō: unisce pagina.html e js/*.js in un unico index.html e prepara la cartella pubblicata.

    python3 src/build.py prova 2026.12.28.5              scrive in prova/
    python3 src/build.py app 2026.12.28.5                scrive in app/ (la versione ufficiale)
    python3 src/build.py prova 2026.12.28.5 --in /tmp/x  scrive altrove, per provare senza toccare il sito

I file di js/ si uniscono in ordine di nome dentro un solo blocco { }: funzioni e costanti sono comuni a tutti."""
import argparse, datetime, json, pathlib, re, shutil

SRC = pathlib.Path(__file__).resolve().parent
RIS = SRC / 'risorse'
MESI = 'gennaio febbraio marzo aprile maggio giugno luglio agosto settembre ottobre novembre dicembre'.split()
# pubblici, finiscono nella pagina sulla privacy: vuoti finché non si decide cosa scrivere
AUTORE, CONTATTO = '', ''

a = argparse.ArgumentParser(description='Costruisce Sendō')
a.add_argument('canale', choices=('prova', 'app'))
a.add_argument('versione')
a.add_argument('--in', dest='dove', help='cartella da creare al posto di prova/ o app/')
a = a.parse_args()
ch, v = a.canale, a.versione
if not re.fullmatch(r'\d{4}\.\d{1,2}\.\d{1,2}\.\d+', v): raise SystemExit('La versione va scritta così: 2026.12.28.5')
out = pathlib.Path(a.dove) if a.dove else SRC.parent / ch
if out.exists() and any(out.iterdir()) and not (out / 'version.json').exists(): raise SystemExit(f'{out} non è una cartella di Sendō: non la sovrascrivo')
nome = 'Sendō' if ch == 'app' else 'Sendō prova'
leggi = lambda p: p.read_text(encoding='utf-8')


def una(testo, vecchio, nuovo):
    assert testo.count(vecchio) == 1, (testo.count(vecchio), vecchio)
    return testo.replace(vecchio, nuovo)


# index.html
s = leggi(SRC / 'pagina.html')
desc = re.search(r'<meta name="description" content="([^"]*)">', s).group(1)
s = s.replace('__NOME__', nome)
s = una(s, '__APP__', json.dumps(dict(v=v, ch=ch)))
s = una(s, '<!--JS-->', '<script>\n{\n' + ''.join(leggi(p) for p in sorted((SRC / 'js').glob('*.js'))) + '}\n</script>')
if ch == 'prova':  # dati separati da quelli della versione ufficiale sullo stesso telefono
    s, n = re.subn(r'(["\'`])kaifuku\.', r'\1sendo-prova.', s)
    assert n > 15, n
    s = una(s, '<h1 class="brand">Sendō</h1>', '<h1 class="brand">Sendō <small class="prv">prova</small></h1>')
for vietato in ('googleapis', 'gstatic', '/home/', '__NOME__', '__APP__'): assert vietato not in s, vietato
assert re.search(r'const DEF_PLAN=\{[^\n]*sessions:\[\]\},MY_REPS=\{\};', s), 'La scheda di partenza deve restare vuota: il repository è pubblico'

if out.exists(): shutil.rmtree(out)
out.mkdir(parents=True)
(out / 'index.html').write_text(s, encoding='utf-8')
for d in ('fonts', 'icons', 'lotta'): shutil.copytree(RIS / d, out / d)  # lotta/ si scarica solo entrando nel combattimento a gesti
(out / 'version.json').write_text(json.dumps({'v': v}), encoding='utf-8')

# installazione sul telefono
icona = lambda f, lato, uso: dict(src=f'icons/{f}', sizes=f'{lato}x{lato}', type='image/png', purpose=uso)
man = dict(id='./', name=nome, short_name=nome, description=desc, lang='it', dir='ltr', start_url='./', scope='./', display='standalone',
           orientation='portrait', background_color='#1538d6', theme_color='#1538d6', categories=['fitness', 'health', 'sports'],
           icons=[icona('icon-192.png', 192, 'any'), icona('icon-512.png', 512, 'any'), icona('mask-512.png', 512, 'maskable')])
(out / 'manifest.webmanifest').write_text(json.dumps(man, ensure_ascii=False, indent=1), encoding='utf-8')

# privacy
g = datetime.date(*map(int, v.split('.')[:3]))
pr = leggi(RIS / 'privacy.html').replace('__DATE__', f'{g.day} {MESI[g.month - 1]} {g.year}')
pr = pr.replace('__WHO__', f"Sendō è un'app gratuita di {AUTORE}." if AUTORE else "Sendō è un'app gratuita.")
pr = pr.replace('__CONTACT__', f'<h2>Contatti</h2>\n<p>Per domande sulla privacy: {CONTATTO}</p>' if CONTATTO else '')
(out / 'privacy.html').write_text(pr, encoding='utf-8')

# funzionamento senza internet
files = ['index.html', 'privacy.html', 'manifest.webmanifest'] + sorted(
    p.relative_to(out).as_posix() for d in ('fonts', 'icons') for p in (out / d).iterdir() if p.suffix in ('.css', '.woff2', '.png'))
(out / 'sw.js').write_text(leggi(RIS / 'sw.js').replace('__V__', v).replace('__CH__', ch).replace('__FILES__', json.dumps(files)), encoding='utf-8')

print(ch, v, round(sum(p.stat().st_size for p in out.rglob('*') if p.is_file()) / 1024), 'KB,', len(files), 'file offline ->', out)
if ch == 'app' and not CONTATTO: print('ATTENZIONE: manca il contatto per la privacy (CONTATTO in build.py)')
