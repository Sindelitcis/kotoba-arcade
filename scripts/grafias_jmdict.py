"""
As grafias com kanji das palavras do curso, tiradas do JMdict. Usado por scripts/grafias.ts.

Lê do stdin uma lista JSON de pedidos {id, lema, ancoras} e escreve no stdout
{id: {lema, grafias: [[grafia, conjuga]]}}. O sentido vem da âncora: o kanji que o curso usa (行く),
o do mapa de homófonos do grafias.ts (はし → 箸) ou, sem âncora, o da lista do JLPT quando ela tem um
só para aquela leitura (だいがく → 大学) e não escreve a palavra em kana (はい não vira 杯). Sem nada disso, vale a entrada comum do JMdict quando só há
uma com aquela leitura (あなた → 貴方). As grafias são as da entrada (ou entradas) da âncora, fora
as raras e as erradas. "conjuga" diz se é verbo ou adjetivo em い, para 遊 sozinho não valer por 遊ぶ.

  python -I grafias_jmdict.py JMdict_e n5-vocabulario.txt n4-vocabulario.txt
"""
import json
import re
import sys
import xml.etree.ElementTree as ET

sys.stdout.reconfigure(encoding="utf-8")
jmdict, *listas = sys.argv[1:]
pedidos = json.loads(sys.stdin.buffer.read().decode("utf-8"))

KANJI = re.compile(r"[一-鿿々]")
VALE = re.compile(r"^[ぁ-ゖァ-ヺー一-鿿々]+$")
RUINS = {"rK", "sK", "iK", "oK", "io"}

bruto = open(jmdict, encoding="utf-8").read()
bruto = bruto[bruto.index("<JMdict>"):]
# As entidades (&v5k;) viram o próprio nome, para ler a classe sem a DTD.
bruto = re.sub(r"&([\w-]+);", r"\1", bruto)

entradas = []
por_keb = {}
por_reb = {}
for e in ET.fromstring(bruto).iter("entry"):
    kebs = [(k.findtext("keb"), {i.text for i in k.findall("ke_inf")}) for k in e.findall("k_ele")]
    rebs = []
    for r in e.findall("r_ele"):
        rebs.append({
            "reb": r.findtext("reb"),
            "restr": [x.text for x in r.findall("re_restr")],
            "comum": bool(r.findall("re_pri")),
            "nokanji": r.find("re_nokanji") is not None,
        })
    pos = {p.text for s in e.findall("sense") for p in s.findall("pos")}
    conjuga = any(p.startswith("v1") or p.startswith("v5") or p == "adj-i" or p == "vk" or p == "vz" for p in pos)
    ent = {"kebs": kebs, "rebs": rebs, "conjuga": conjuga}
    entradas.append(ent)
    for k, _ in kebs:
        por_keb.setdefault(k, []).append(ent)
    for r in rebs:
        por_reb.setdefault(r["reb"], []).append(ent)

jlpt = {}
jlpt_em_kana = set()
for caminho in listas:
    for linha in open(caminho, encoding="utf-8"):
        linha = linha.strip()
        if not linha or linha.startswith("#") or "|" not in linha:
            continue
        expr, leitura = linha.split("|")[:2]
        if KANJI.search(expr):
            jlpt.setdefault(leitura, set()).add(expr)
        else:
            jlpt_em_kana.add(expr)


def grafias(ent, reb):
    """As grafias boas da entrada que se leem com `reb`."""
    r = next((x for x in ent["rebs"] if x["reb"] == reb), None)
    if r is None or r["nokanji"]:
        return []
    return [k for k, inf in ent["kebs"] if not (inf & RUINS) and (not r["restr"] or k in r["restr"])]


def ancoras_de(lema):
    # O JLPT escreve a palavra em kana (はい, うん): o kanji da mesma leitura é outra palavra (杯, 運).
    if lema in jlpt_em_kana:
        return []
    lista = jlpt.get(lema, set())
    if len(lista) == 1:
        return list(lista)
    if lista:
        return []  # homófonos na lista do JLPT: sem âncora do curso, nenhum.
    comuns = [e for e in por_reb.get(lema, []) if any(r["reb"] == lema and r["comum"] for r in e["rebs"]) and e["kebs"]]
    return [k for k, _ in comuns[0]["kebs"]] if len(comuns) == 1 else []


saida = {}
for p in pedidos:
    lema = p["lema"]
    ancoras = p["ancoras"] or ancoras_de(lema)
    achadas = {}
    for a in ancoras:
        for ent in por_keb.get(a, []):
            leituras = [lema] if lema else [r["reb"] for r in ent["rebs"]]
            for reb in leituras:
                gs = grafias(ent, reb)
                if a not in gs:
                    continue
                lema = lema or reb
                for g in gs:
                    if VALE.match(g) and KANJI.search(g):
                        achadas[g] = achadas.get(g, False) or ent["conjuga"]
        # A âncora vale mesmo fora do JMdict (o curso pode escrever com outra grafia).
        if a not in achadas and lema and VALE.match(a) and KANJI.search(a):
            achadas[a] = False
    saida[p["id"]] = {"lema": lema, "grafias": sorted([g, c] for g, c in achadas.items())}
json.dump(saida, sys.stdout, ensure_ascii=False)
