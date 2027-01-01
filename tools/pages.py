"""Write the public page of each app in apps.json: the sidebar with the app beside it.

    python3 tools/pages.py

An app's own files are in public/apps/<id>/. Set "ready" to true once they are
there; until then the sidebar lists the app as coming soon.
"""
import html, json, pathlib

ROOT = pathlib.Path(__file__).resolve().parent.parent
OUT = ROOT / 'public'
APPS = json.loads((ROOT / 'apps.json').read_text(encoding='utf8'))


def names(app):
    return f'<span lang="ar" dir="rtl">{app["ar"]}</span><span lang="en" dir="ltr">{app["en"]}</span>'


def both(ar, en):
    return names({'ar': ar, 'en': en})


NOTE = f'''<footer>
<p>{both('ليس كل ما هنا مدقَّقًا. إن وجدت خطأً فأبلغنا به.', 'Not everything is fact checked. If you find a mistake, please report it.')}</p>
<button type="button" id="report">{both('أبلغ عن خطأ', 'Report a mistake')}</button>
</footer>
<dialog aria-labelledby="rt">
<form method="dialog">
<h2 id="rt">{both('أبلغ عن خطأ', 'Report a mistake')}</h2>
<label for="mistake">{both('ما الخطأ، وما الصواب؟ اذكر المصدر إن عرفته.', 'What is wrong, and what is right? Add the source if you know it.')}</label>
<textarea id="mistake" dir="auto" rows="5" minlength="3" maxlength="2000" required></textarea>
<p role="status"></p>
<div><button type="submit" class="send">{both('أرسل', 'Send')}</button><button type="button" class="close">{both('إغلاق', 'Close')}</button></div>
</form>
</dialog>'''


def item(app, current):
    inside = f'<svg viewBox="0 0 24 24" aria-hidden="true">{app["icon"]}</svg><b>{names(app)}</b>'
    if not app['ready']:
        return f'<span class="app soon">{inside}<small>{names({"ar": "قريبًا", "en": "Soon"})}</small></span>'
    here = ' aria-current="page"' if app is current else ''
    return f'<a class="app" href="{app["path"]}"{here}>{inside}</a>'


for app in APPS:
    if not app['ready']:
        continue
    source = f'/apps/{app["id"]}/'
    assert (OUT / source.strip('/') / 'index.html').exists(), f'{source} has no index.html'
    title, about = html.escape(app['title']), html.escape(app['about'])
    page = f'''<!DOCTYPE html>
<html lang="ar"><head><meta charset="utf-8">
<title>{title}</title>
<meta name="viewport" content="width=device-width,initial-scale=1">
<meta name="description" content="{about}">
<meta property="og:title" content="{title}">
<meta property="og:description" content="{about}">
<meta property="og:type" content="website">
<meta name="theme-color" content="#f3ebda">
<link rel="icon" type="image/png" href="/icon.png">
<link rel="apple-touch-icon" href="/icon.png">
<link rel="manifest" href="/manifest.webmanifest">
<link rel="stylesheet" href="/fonts/fonts.css">
<link rel="stylesheet" href="/shell.css">
</head><body>
<nav>{''.join(item(a, app) for a in APPS)}</nav>
<iframe title="{title}" data-src="{source}"></iframe>
{NOTE}
<script src="/shell.js"></script>
</body></html>
'''
    folder = OUT / app['path'].strip('/')
    folder.mkdir(parents=True, exist_ok=True)
    (folder / 'index.html').write_text(page, encoding='utf8')
    print(app['path'])
