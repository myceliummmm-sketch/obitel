"""Габил: dist-site/index.html → pub/index.html (без каркаса, свой title, картинки рубашек относительными путями)."""
import re, shutil, os
s = open('dist-site/index.html').read()
s = re.sub(r'<!doctype html>|<!DOCTYPE html>', '', s)
s = re.sub(r'</?html[^>]*>|<head>|</head>|</?body[^>]*>', '', s)
s = re.sub(r'<title>.*?</title>', '<title>Обитель · стол Габила</title>', s, count=1)
s = s.replace('"/assets/assets/gabil/backs/', '"a/backs/')
open('pub/index.html', 'w').write(s)
src = 'dist/assets/assets/gabil/backs'
os.makedirs('dist-site/a/backs', exist_ok=True)
for f in os.listdir(src): shutil.copy(os.path.join(src, f), 'dist-site/a/backs/' + f)
print('ok', len(os.listdir('dist-site/a/backs')), s.count('"a/backs/'))
# мелкие картинки (≤7,3 КБ) — внутрь страницы, чтобы уложиться в лимит 511 файлов артефакта
import base64, json
s = open('pub/index.html').read()
refs = sorted(set(re.findall(r"a/(?:art|img)_[A-Za-z0-9._-]+\.(?:webp|png)", s)))
inl, files = 0, []
for r in refs:
    p = 'dist-site/' + r
    if os.path.getsize(p) <= 7300:
        mime = 'image/png' if r.endswith('.png') else 'image/webp'
        s = s.replace(r, 'data:%s;base64,%s' % (mime, base64.b64encode(open(p, 'rb').read()).decode())); inl += 1
    else: files.append(r)
open('pub/index.html', 'w').write(s)
json.dump(files, open('pub/files.json', 'w'))
print('inline', inl, 'files', len(files), 'page MB', round(len(s) / 1e6, 2))
