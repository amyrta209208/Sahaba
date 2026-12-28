"""Bring a new version of the clans map into public/apps/quraysh/.

    python3 tools/sync.py /mnt/project-files/quraysh-clans

Copies the map and its data, and saves the fonts in public/fonts/ so that the
page loads nothing from other sites. The page around the map, with the sidebar,
comes from tools/pages.py.
"""
import json, pathlib, re, shutil, sys, urllib.request

SRC = pathlib.Path(sys.argv[1])
OUT = pathlib.Path(__file__).resolve().parent.parent / 'public'
APP = OUT / 'apps' / 'quraysh'
# Google Fonts only sends woff2 files to a browser it recognises.
UA = {'User-Agent': 'Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/130.0 Safari/537.36'}


def get(url):
    with urllib.request.urlopen(urllib.request.Request(url, headers=UA), timeout=30) as r:
        return r.read()


page = (SRC / 'index.html').read_text(encoding='utf8')
data = (SRC / 'data.json').read_text(encoding='utf8')
json.loads(data)

for folder in (APP, OUT / 'fonts'):
    shutil.rmtree(folder, ignore_errors=True)
    folder.mkdir(parents=True)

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
assert 'https://' not in page, 'the page still loads something from another site'

(APP / 'index.html').write_text(page, encoding='utf8')
(APP / 'data.json').write_text(data, encoding='utf8')
shutil.copyfile(SRC / 'src/android/res/mipmap-xxxhdpi/icon.png', OUT / 'icon.png')
print(len(saved), 'fonts,', sum(f.stat().st_size for f in APP.iterdir()) // 1024, 'KB map')
