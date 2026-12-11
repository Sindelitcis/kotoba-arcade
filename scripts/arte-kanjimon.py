"""Converte as artes das cartas do KanjiMon para WebP leve, em src/assets/kanjimon/.

As artes originais (JPG, <n>_<raridade>.jpg) estão no repositório Sindelitcis/kanjimon, na pasta
classic/assets/, no commit anterior ao 3598497 (09/12/2026), que tirou o KanjiMon clássico do ar.

    git -C ../kanjimon show 3598497~1 --name-only   # para conferir
    git -C ../kanjimon worktree add /tmp/kanjimon-antigo 3598497~1
    python scripts/arte-kanjimon.py /tmp/kanjimon-antigo/classic/assets src/assets/kanjimon

O lado maior fica em 640px, que basta para a carta no celular e deixa as 376 artes em uns 17 MB.
"""
import os
import sys

from PIL import Image

orig, saida = sys.argv[1], sys.argv[2]
os.makedirs(saida, exist_ok=True)
for nome in sorted(os.listdir(orig)):
    if not nome.endswith('.jpg') or not nome.split('_')[0].isdigit():
        continue
    im = Image.open(os.path.join(orig, nome)).convert('RGB')
    im.thumbnail((640, 640), Image.LANCZOS)
    im.save(os.path.join(saida, nome[:-4] + '.webp'), 'WEBP', quality=74, method=6)
