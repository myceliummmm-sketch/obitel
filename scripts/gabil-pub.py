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
