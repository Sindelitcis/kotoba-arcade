"""
Traços do hiragana e do katakana básicos (46 de cada), do KanjiVG, para a folha de escrita do
Módulo 0 (`?imprimir=kana`). Gera `src/curso/kana-tracos.json`: kana → lista de caminhos SVG, na
ordem dos traços.

Uso: python -I scripts/kana-tracos.py [pasta]   (padrão D:/KotobaArcade/dados/brutos)
A pasta precisa ter o kanjivg-*.xml (KanjiVG, CC BY-SA 3.0, https://github.com/KanjiVG/kanjivg/releases).
"""
import glob
import json
import pathlib
import sys
import xml.etree.ElementTree as ET

HIRAGANA = "あいうえおかきくけこさしすせそたちつてとなにぬねのはひふへほまみむめもやゆよらりるれろわをん"
KATAKANA = "アイウエオカキクケコサシスセソタチツテトナニヌネノハヒフヘホマミムメモヤユヨラリルレロワヲン"


def main() -> None:
    dados = pathlib.Path(sys.argv[1] if len(sys.argv) > 1 else "D:/KotobaArcade/dados/brutos")
    arq = sorted(glob.glob(str(dados / "kanjivg-*.xml")))[-1]
    quer = set(HIRAGANA + KATAKANA)
    saida: dict[str, list[str]] = {}
    for kj in ET.parse(arq).getroot().iter("kanji"):
        ident = kj.get("id", "")
        # kvg:kanji_03042: o código do caractere; variantes têm hífen e ficam de fora.
        if "-" in ident or "_" not in ident:
            continue
        ch = chr(int(ident.split("_")[1], 16))
        if ch in quer:
            saida[ch] = [p.get("d") for p in kj.iter("path")]
    faltam = [c for c in HIRAGANA + KATAKANA if c not in saida]
    if faltam:
        raise SystemExit(f"sem traços no KanjiVG: {''.join(faltam)}")
    ordem = {c: saida[c] for c in HIRAGANA + KATAKANA}
    destino = pathlib.Path(__file__).resolve().parent.parent / "src" / "curso" / "kana-tracos.json"
    destino.write_text(json.dumps(ordem, ensure_ascii=False, separators=(",", ":")) + "\n", encoding="utf-8", newline="\n")
    print(f"{len(ordem)} kana, {destino.stat().st_size} bytes")


if __name__ == "__main__":
    main()
