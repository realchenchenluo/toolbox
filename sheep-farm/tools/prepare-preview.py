"""Generate an isolated, browser-only rich save preview. Never included in the mini-tool ZIP."""
from pathlib import Path
import re
root=Path(__file__).resolve().parents[1]
entry=(root/'index.html').read_text(encoding='utf-8')
entry=entry.replace('<head>','<head>\n  <base href="../">')
entry=entry.replace('<title>牧云羊场 · 轻经营模拟器</title>','<title>牧云羊场 · 独立测试存档</title>')
entry=entry.replace('</head>','  <link rel="stylesheet" href="./preview/style.css?v=20261130-preview-1">\n</head>')
entry=re.sub(r'(<script defer src="\./assets/app\.js[^\n]+)',r'<script defer src="./preview/save.js?v=20261130-preview-1"></script>\n  \1',entry)
entry=entry.replace('预览版 · v13 · 羊群育种与四季','独立测试存档 · 正式进度单独保留')
assert entry.index('preview/save.js')<entry.index('assets/app.js')
(root/'preview/index.html').write_text(entry,encoding='utf-8')
print('http://127.0.0.1:8090/sheep-farm/preview/?v=20261130-preview-1')
