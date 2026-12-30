#!/usr/bin/env python3
"""Consulta os nós do n8n.

  consultar_no.py buscar <termo>             procura no catálogo local
  consultar_no.py ver <nó>                   versões, credenciais, operações
  consultar_no.py params <nó> [--versao V] [--resource R] [--operation O] [--set k=v]
                                             parâmetros exatos (baixa a definição oficial do npm)
  consultar_no.py atualizar [--n8n VERSAO]   recria o catálogo com o n8n mais novo ou com a versão da pessoa

<nó> pode ser o nome curto (gmail) ou o tipo completo (n8n-nodes-base.gmail).
Só usa a biblioteca padrão do Python.
"""
import argparse
import io
import json
import os
import re
import sys
import tarfile
import urllib.parse
import urllib.request
from pathlib import Path

CATALOGO = Path(__file__).resolve().parent.parent / "references" / "catalogo.json"
CACHE = Path(os.environ.get("XDG_CACHE_HOME", Path.home() / ".cache")) / "fluxos-n8n"
PACOTES = ("n8n-nodes-base", "@n8n/n8n-nodes-langchain")


def lista(v):
    return v if isinstance(v, list) else [v]


def baixar(url):
    with urllib.request.urlopen(url, timeout=60) as r:
        return r.read()


def definicoes(pacote, versao):
    """nodes.json oficial de um pacote, guardado em cache por versão."""
    arq = CACHE / f"{pacote.replace('/', '_')}-{versao}.json"
    if not arq.exists():
        curto = pacote.split("/")[-1]
        tgz = baixar(f"https://registry.npmjs.org/{pacote}/-/{curto}-{versao}.tgz")
        with tarfile.open(fileobj=io.BytesIO(tgz)) as t:
            dados = t.extractfile("package/dist/types/nodes.json").read()
        CACHE.mkdir(parents=True, exist_ok=True)
        tmp = arq.with_suffix(f".{os.getpid()}.tmp")
        tmp.write_bytes(dados)
        tmp.replace(arq)
    return json.loads(arq.read_text(encoding="utf-8"))


def tipo_completo(pacote, nome):
    return nome if nome.startswith(pacote + ".") else f"{pacote}.{nome}"


def valores(nd, nome):
    vals = set()
    for p in nd["properties"]:
        if p["name"] == nome and p.get("type") == "options":
            vals |= {o["value"] for o in p.get("options", []) if isinstance(o.get("value"), str)}
    return vals


def gerar_catalogo(versoes):
    nos = {}
    for pacote in PACOTES:
        for nd in definicoes(pacote, versoes[pacote]):
            tipo = tipo_completo(pacote, nd["name"])
            c = nos.setdefault(tipo, {"nome": nd["displayName"], "descricao": nd.get("description", ""), "variantes": []})
            v = {"versoes": sorted(lista(nd["version"])), "params": sorted({p["name"] for p in nd["properties"]})}
            if nd.get("credentials"):
                v["credenciais"] = [x["name"] for x in nd["credentials"]]
            for chave in ("resource", "operation"):
                if valores(nd, chave):
                    v[chave] = sorted(valores(nd, chave))
            if "trigger" in nd.get("group", []):
                v["gatilho"] = True
            if isinstance(nd["outputs"], list):
                v["saidas"] = [o if isinstance(o, str) else o.get("type") for o in nd["outputs"]]
            if nd.get("hidden"):
                v["oculto"] = True
            c["variantes"].append(v)
            c["padrao"] = nd.get("defaultVersion") or max(c.get("padrao", 0), max(v["versoes"]))
    return {"pacotes": versoes, "nos": dict(sorted(nos.items()))}


def carregar():
    return json.loads(CATALOGO.read_text(encoding="utf-8"))


def achar(cat, nome):
    if nome in cat["nos"]:
        return [nome]
    return [t for t in cat["nos"] if t.split(".")[-1].lower() == nome.lower()]


def exato(cat, nome):
    r = achar(cat, nome)
    if len(r) != 1:
        sys.exit(f"'{nome}': " + ("mais de um nó, use o tipo completo: " + ", ".join(r) if r else "nó não encontrado; tente 'buscar'"))
    return r[0]


def bate(regra, valor):
    if isinstance(regra, dict) and "_cnd" in regra:
        op, x = next(iter(regra["_cnd"].items()))
        if valor is None:
            return op in ("not",)
        try:
            return {
                "eq": lambda: valor == x, "not": lambda: valor != x,
                "gte": lambda: valor >= x, "lte": lambda: valor <= x,
                "gt": lambda: valor > x, "lt": lambda: valor < x,
                "between": lambda: x["from"] <= valor <= x["to"],
                "includes": lambda: x in valor, "startsWith": lambda: str(valor).startswith(x),
                "endsWith": lambda: str(valor).endswith(x), "regex": lambda: re.search(x, str(valor)) is not None,
                "exists": lambda: True,
            }[op]()
        except (KeyError, TypeError):
            return True
    return regra == valor


def visivel(p, ctx):
    """False se um valor conhecido em ctx esconde o parâmetro; o desconhecido conta como visível."""
    d = p.get("displayOptions", {})
    for k, regras in d.get("show", {}).items():
        k = k.lstrip("/")
        if k in ctx and not any(bate(r, ctx[k]) for r in regras):
            return False
    esconde = d.get("hide", {})
    if esconde and all(k.lstrip("/") in ctx and any(bate(r, ctx[k.lstrip("/")]) for r in regras) for k, regras in esconde.items()):
        return False
    return True


def imprimir(props, ctx, nivel=0):
    rec = "  " * nivel
    for p in props:
        if p.get("type") in ("notice", "callout") or not visivel(p, ctx):
            continue
        linha = f"{rec}- {p['name']} ({p['type']}) padrão={json.dumps(p.get('default'), ensure_ascii=False)[:120]}"
        if p.get("required"):
            linha += " OBRIGATÓRIO"
        if p.get("typeOptions", {}).get("multipleValues"):
            linha += " [aceita vários]"
        cond = {k: v for k, v in p.get("displayOptions", {}).get("show", {}).items() if k.lstrip("/") not in ctx}
        if cond:
            linha += f" | só se {json.dumps(cond, ensure_ascii=False)[:160]}"
        print(linha)
        if p["type"] in ("options", "multiOptions"):
            vs = [str(o.get("value")) for o in p.get("options", []) if visivel(o, ctx)]
            if vs:
                print(f"{rec}    valores: {', '.join(vs[:40])}{' …' if len(vs) > 40 else ''}")
            elif p.get("typeOptions", {}).get("loadOptionsMethod"):
                print(f"{rec}    valores carregados da conta: use o ID")
        elif p["type"] == "resourceLocator":
            print(f"{rec}    modos: {', '.join(m['name'] for m in p.get('modes', []))}")
        elif p["type"] == "collection":
            imprimir(p.get("options", []), ctx, nivel + 2)
        elif p["type"] == "fixedCollection":
            for g in p.get("options", []):
                print(f"{rec}    grupo {g['name']}:")
                imprimir(g.get("values", []), ctx, nivel + 3)


def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    sub = ap.add_subparsers(dest="cmd", required=True)
    sub.add_parser("buscar").add_argument("termo")
    sub.add_parser("ver").add_argument("no")
    pp = sub.add_parser("params")
    pp.add_argument("no")
    pp.add_argument("--versao", type=float)
    pp.add_argument("--resource")
    pp.add_argument("--operation")
    pp.add_argument("--set", action="append", default=[], metavar="k=v")
    sub.add_parser("atualizar").add_argument("--n8n", default="latest", metavar="VERSAO")
    a = ap.parse_args()

    if a.cmd == "atualizar":
        # As versões dos pacotes de nós vêm das dependências do n8n estável.
        deps = json.loads(baixar(f"https://registry.npmjs.org/n8n/{a.n8n}"))
        versoes = {"n8n": deps["version"]}
        for p in PACOTES:
            versoes[p] = deps["dependencies"][p]
            if not re.fullmatch(r"\d+\.\d+\.\d+", versoes[p]):
                versoes[p] = json.loads(baixar(f"https://registry.npmjs.org/{urllib.parse.quote(p, safe='@')}/latest"))["version"]
        cat = gerar_catalogo(versoes)
        linhas = ",\n".join(f"{json.dumps(t)}: {json.dumps(n, ensure_ascii=False, separators=(',', ':'))}" for t, n in cat["nos"].items())
        CATALOGO.write_text(f'{{"pacotes": {json.dumps(versoes)},\n"nos": {{\n{linhas}\n}}}}\n', encoding="utf-8")
        print(f"{len(cat['nos'])} nós, n8n {versoes['n8n']}")
        return

    cat = carregar()
    if a.cmd == "buscar":
        t = a.termo.lower()
        r = [(k, n) for k, n in cat["nos"].items() if t in (k + n["nome"] + n["descricao"]).lower()]
        r.sort(key=lambda x: t not in (x[0] + x[1]["nome"]).lower())
        for k, n in r[:40]:
            print(f"{k}  v{n['padrao']}  {n['nome']}: {n['descricao'][:90]}")
        if not r:
            sys.exit("nada encontrado; tente o nome do serviço em inglês ou use httpRequest")
        return

    tipo = exato(cat, a.no)
    n = cat["nos"][tipo]
    if a.cmd == "ver":
        print(f"{tipo}: {n['nome']}. {n['descricao']}\nversão recomendada: {n['padrao']}")
        for v in n["variantes"]:
            if n["padrao"] in v["versoes"]:
                for k in ("credenciais", "resource", "operation", "saidas", "params"):
                    if v.get(k):
                        print(f"{k}: {', '.join(v[k])}")
        return

    versao = a.versao or n["padrao"]
    pacote = next(p for p in PACOTES if tipo.startswith(p + "."))
    ctx = {"@version": versao, "@tool": False}
    ctx.update({k: getattr(a, k) for k in ("resource", "operation") if getattr(a, k)})
    for kv in a.set:
        k, _, v = kv.partition("=")
        ctx[k] = {"true": True, "false": False}.get(v, v)
    for nd in definicoes(pacote, cat["pacotes"][pacote]):
        if tipo_completo(pacote, nd["name"]) == tipo and versao in lista(nd["version"]):
            print(f"{tipo} v{versao}")
            imprimir(nd["properties"], ctx)
            return
    sys.exit(f"versão {versao} não existe para {tipo}")


if __name__ == "__main__":
    main()
