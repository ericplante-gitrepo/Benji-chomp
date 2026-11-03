#!/usr/bin/env python3
"""v12: rebuild the ROOT index.html from v12/src. Never touches v11/ (the rollback).
Reuses the art block already packed in the committed root index.html (git HEAD)."""
import pathlib, subprocess
V12 = pathlib.Path(__file__).resolve().parents[1]
REPO = V12.parent
def git(path):
    return subprocess.check_output(['git', 'show', 'HEAD:' + path], cwd=REPO, stderr=subprocess.DEVNULL).decode('utf-8')
def src(name):
    try: return git('v12/src/' + name)
    except subprocess.CalledProcessError: return git('v11/src/' + name)  # before v12/ was committed
old_html, old_game, old_levels = git('index.html'), src('game.js'), src('levels.js')
pre, post = old_game.split('// %%ART%%', 1)
a = old_html.index(pre) + len(pre); b = old_html.rindex(post)
art = old_html[a:b]
assert art.endswith(old_levels), 'levels not at end of art block'
art = art[:len(art) - len(old_levels)] + (V12 / 'src/levels.js').read_text(encoding='utf-8')
game = (V12 / 'src/game.js').read_text(encoding='utf-8')
out = old_html[:old_html.index(pre)] + game.replace('// %%ART%%', art, 1) + old_html[b + len(post):]
(REPO / 'index.html').write_text(out, encoding='utf-8')
print('wrote', REPO / 'index.html', len(out))
