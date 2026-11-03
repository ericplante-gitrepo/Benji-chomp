#!/usr/bin/env python3
"""v12: rebuild v11/index.html from src without the art folder.
Reuses the art block already packed in the committed index.html (git HEAD)."""
import pathlib, subprocess
ROOT = pathlib.Path(__file__).resolve().parents[1]
def git(path): return subprocess.check_output(['git', 'show', 'HEAD:v11/' + path], cwd=ROOT).decode('utf-8')
old_html, old_game, old_levels = git('index.html'), git('src/game.js'), git('src/levels.js')
pre, post = old_game.split('// %%ART%%', 1)
a = old_html.index(pre) + len(pre); b = old_html.rindex(post)
art = old_html[a:b]
assert art.endswith(old_levels), 'levels not at end of art block'
art = art[:len(art) - len(old_levels)] + (ROOT / 'src/levels.js').read_text(encoding='utf-8')
game = (ROOT / 'src/game.js').read_text(encoding='utf-8')
out = old_html[:old_html.index(pre)] + game.replace('// %%ART%%', art, 1) + old_html[b + len(post):]
(ROOT / 'index.html').write_text(out, encoding='utf-8')
print('wrote', len(out))
