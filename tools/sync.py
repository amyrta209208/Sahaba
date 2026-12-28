"""Rebuild the website in public/ from the clans map's source folder.

    python3 tools/sync.py /mnt/project-files/quraysh-clans

Copies the map and its data, saves the fonts next to them so the page loads
nothing from other sites, and adds the icon and the text shown for shared links.
"""
import json, pathlib, re, shutil, sys, urllib.request

SRC = pathlib.Path(sys.argv[1])
OUT = pathlib.Path(__file__).resolve().parent.parent / 'public'
# Google Fonts only sends woff2 files to a browser it recognises.
UA = {'User-Agent': 'Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/130.0 Safari/537.36'}
TITLE = 'خريطة بطون قريش والمدينة'
ABOUT = 'خريطة تفاعلية لبطون قريش والمدينة وأنسابهم · An interactive map of the clans of Quraysh and Madinah'


def get(url):
    with urllib.request.urlopen(urllib.request.Request(url, headers=UA), timeout=30) as r:
        return r.read()


def replace_once(text, old, new):
    assert text.count(old) == 1, f'expected exactly one: {old[:60]}'
    return text.replace(old, new)


page = (SRC / 'index.html').read_text(encoding='utf8')
data = (SRC / 'data.json').read_text(encoding='utf8')
json.loads(data)

shutil.rmtree(OUT, ignore_errors=True)
(OUT / 'fonts').mkdir(parents=True)

link = re.search(r'<link rel="stylesheet" href="(https://fonts[^"]+)">', page)
css, saved = [], {}
for subset, block in re.findall(r'/\* ([\w-]+) \*/\s*(@font-face \{.*?\})', get(link[1]).decode(), re.S):
    if subset not in ('arabic', 'latin', 'latin-ext'):
        continue
    url = re.search(r'url\((.*?)\)', block)[1]
    if url not in saved:
        family = re.search(r"font-family: '(.*?)'", block)[1].replace(' ', '')
        weight = re.search(r'font-weight: (\d+)', block)[1]
        saved[url] = f'{family}-{weight}-{subset}.woff2'
        (OUT / 'fonts' / saved[url]).write_bytes(get(url))
    css.append(block.replace(url, saved[url]))
assert css, 'no fonts found'
(OUT / 'fonts' / 'fonts.css').write_text('\n'.join(css) + '\n', encoding='utf8')

page = page.replace(link[0], '<link rel="stylesheet" href="/fonts/fonts.css">')
page = re.sub(r'<meta name="claude:search"[^>]*>\n?', '', page)
page = replace_once(page, f'<title>{TITLE}</title>', f'''<title>{TITLE}</title>
<meta name="description" content="{ABOUT}">
<meta property="og:title" content="{TITLE}">
<meta property="og:description" content="{ABOUT}">
<meta property="og:type" content="website">
<meta name="theme-color" content="#fbf7ee">
<link rel="icon" type="image/png" href="/icon.png">
<link rel="apple-touch-icon" href="/icon.png">
<link rel="manifest" href="/manifest.webmanifest">''')
page = replace_once(page, "fetch('data.json')", "fetch('/data.json')")
assert 'https://' not in page, 'the page still loads something from another site'

(OUT / 'index.html').write_text(page, encoding='utf8')
(OUT / 'data.json').write_text(data, encoding='utf8')
shutil.copyfile(SRC / 'src/android/res/mipmap-xxxhdpi/icon.png', OUT / 'icon.png')
(OUT / 'manifest.webmanifest').write_text(json.dumps({
    'name': TITLE, 'short_name': 'بطون قريش', 'lang': 'ar', 'dir': 'rtl',
    'start_url': '/', 'display': 'standalone',
    'background_color': '#fbf7ee', 'theme_color': '#fbf7ee',
    'icons': [{'src': '/icon.png', 'sizes': '192x192', 'type': 'image/png'}],
}, ensure_ascii=False, indent=2) + '\n', encoding='utf8')
print(len(saved), 'fonts,', sum(f.stat().st_size for f in OUT.rglob('*') if f.is_file()) // 1024, 'KB')
