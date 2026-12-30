#!/usr/bin/env python3
"""Valida fluxos do n8n (JSON) contra o catálogo oficial de nós.

Uso: validar_fluxo.py fluxo.json [outro.json ...]
Sai com código 1 se houver erro. Avisos não impedem a importação.
"""
import json
import re
import sys

from consultar_no import carregar

SEGREDOS = re.compile(
    r"sk-[A-Za-z0-9_-]{20,}|AIza[A-Za-z0-9_-]{30,}|EAA[A-Za-z0-9]{40,}|xox[abp]-[A-Za-z0-9-]{10,}"
    r"|gh[pousr]_[A-Za-z0-9]{30,}|\bAQ\.[A-Za-z0-9_-]{30,}|Bearer\s+[A-Za-z0-9._-]{20,}"
)
REF = re.compile(r"""\$\(\s*(?:'((?:[^'\\]|\\.)*)'|"((?:[^"\\]|\\.)*)")\s*\)""")


def textos(v, caminho=""):
    if isinstance(v, str):
        yield caminho, v
    elif isinstance(v, dict):
        for k, x in v.items():
            yield from textos(x, f"{caminho}.{k}" if caminho else k)
    elif isinstance(v, list):
        for i, x in enumerate(v):
            yield from textos(x, f"{caminho}[{i}]")


def total_saidas(no, var):
    """Quantidade de saídas main, ou None se não der para saber."""
    p = no.get("parameters", {})
    if no["type"] == "n8n-nodes-base.switch" and no["typeVersion"] >= 3:
        if p.get("mode", "rules") != "rules":
            return None
        n = len(p.get("rules", {}).get("values", [])) or 1
        n += p.get("options", {}).get("fallbackOutput") == "extra"
    elif "saidas" in var:
        n = var["saidas"].count("main")
    else:
        return None
    return n + (no.get("onError") == "continueErrorOutput")


def validar(fluxo, cat):
    erros, avisos = [], []
    if not isinstance(fluxo, dict) or not isinstance(fluxo.get("nodes"), list) or not isinstance(fluxo.get("connections"), dict):
        return ["o arquivo precisa ser um objeto com 'nodes' (lista) e 'connections' (objeto)"], []
    if not fluxo.get("name"):
        erros.append("falta 'name' no fluxo")
    if fluxo.get("active"):
        avisos.append("'active' é true; entregue desativado para a pessoa testar antes")

    nos, variantes, ids = {}, {}, set()
    for i, no in enumerate(fluxo["nodes"]):
        nome = no.get("name") or f"nó #{i}"
        faltam = [k for k in ("id", "name", "type", "typeVersion", "position", "parameters") if k not in no]
        if faltam:
            erros.append(f"{nome}: falta {', '.join(faltam)}")
            continue
        if nome in nos:
            erros.append(f"{nome}: nome repetido")
        if no["id"] in ids:
            erros.append(f"{nome}: id repetido")
        ids.add(no["id"])
        nos[nome] = no
        n = cat["nos"].get(no["type"])
        if not n:
            if no["type"].startswith(("n8n-nodes-base.", "@n8n/n8n-nodes-langchain.")):
                erros.append(f"{nome}: tipo '{no['type']}' não existe")
            else:
                avisos.append(f"{nome}: '{no['type']}' é nó da comunidade; precisa ser instalado à parte")
            continue
        var = next((v for v in n["variantes"] if no["typeVersion"] in v["versoes"]), None)
        if not var:
            erros.append(f"{nome}: versão {no['typeVersion']} não existe (recomendada: {n['padrao']})")
            continue
        variantes[nome] = var
        p = no["parameters"]
        for k in sorted(set(p) - set(var["params"])):
            erros.append(f"{nome}: parâmetro '{k}' não existe em {no['type']} v{no['typeVersion']}")
        for k in ("resource", "operation"):
            v = p.get(k)
            if k in var and isinstance(v, str) and not v.startswith("=") and v not in var[k]:
                erros.append(f"{nome}: {k} '{v}' não existe (opções: {', '.join(var[k])})")
        for c in no.get("credentials", {}):
            if var.get("credenciais") and c not in var["credenciais"] and "nodeCredentialType" not in p and "genericAuthType" not in p:
                erros.append(f"{nome}: credencial '{c}' não serve para este nó (use {', '.join(var['credenciais'])})")
        if no["typeVersion"] < n["padrao"]:
            avisos.append(f"{nome}: usa v{no['typeVersion']}; a recomendada é v{n['padrao']}")

    ligados, entradas = set(), {}
    for origem, tipos in fluxo["connections"].items():
        if origem not in nos:
            erros.append(f"conexão sai de '{origem}', que não existe")
            continue
        for tipo, saidas in tipos.items():
            if origem in variantes:
                declaradas = variantes[origem].get("saidas")
                if tipo == "main":
                    n = total_saidas(nos[origem], variantes[origem])
                    if n is not None and len(saidas) > n:
                        erros.append(f"{origem}: usa {len(saidas)} saídas, mas o nó tem {n}")
                elif declaradas and tipo not in declaradas:
                    erros.append(f"{origem}: saída '{tipo}' não existe (tem {', '.join(declaradas)})")
            for alvo in (a for s in saidas for a in (s or [])):
                if alvo.get("node") not in nos:
                    erros.append(f"{origem} se liga a '{alvo.get('node')}', que não existe")
                    continue
                if alvo.get("type") != tipo or not isinstance(alvo.get("index"), int):
                    erros.append(f"{origem} -> {alvo['node']}: precisa de type '{tipo}' e index numérico")
                ligados |= {origem, alvo["node"]}
                entradas.setdefault(alvo["node"], set()).add(tipo)

    gatilhos = [n for n, x in nos.items() if any(v.get("gatilho") for v in cat["nos"].get(x["type"], {}).get("variantes", []))]
    if not gatilhos:
        erros.append("o fluxo não tem gatilho")
    for nome, no in nos.items():
        curto = no["type"].split(".")[-1]
        if curto != "stickyNote" and nome not in ligados and len(nos) > 1:
            avisos.append(f"{nome}: não está ligado a nada")
        elif curto != "stickyNote" and nome in variantes and nome not in gatilhos and "main" in variantes[nome].get("saidas", ["main"]) and "main" not in entradas.get(nome, ()):
            avisos.append(f"{nome}: nenhum nó leva até ele, então nunca vai rodar")
        if curto in ("agent", "chainLlm") and "ai_languageModel" not in entradas.get(nome, ()):
            erros.append(f"{nome}: falta ligar um modelo de IA (ai_languageModel)")
        for caminho, t in textos(no["parameters"]):
            if SEGREDOS.search(t):
                erros.append(f"{nome}: parece haver uma chave secreta em '{caminho}'; use uma credencial do n8n")
            for m in REF.finditer(t):
                ref = re.sub(r"\\(.)", r"\1", m.group(1) or m.group(2) or "")
                if ref not in nos:
                    erros.append(f"{nome}: '{caminho}' cita o nó '{ref}', que não existe")
            if "{{" in t and not t.startswith("=") and curto not in ("stickyNote", "code", "html"):
                avisos.append(f"{nome}: '{caminho}' tem {{{{ }}}} mas não começa com '=', então vira texto comum")

    webhooks = [n for n, x in nos.items() if x["type"] == "n8n-nodes-base.webhook"]
    responde = any(x["type"] == "n8n-nodes-base.respondToWebhook" for x in nos.values())
    for w in webhooks:
        modo = nos[w]["parameters"].get("responseMode", "onReceived")
        if modo == "responseNode" and not responde:
            erros.append(f"{w}: responseMode é 'responseNode', mas falta o nó Respond to Webhook")
        if modo != "responseNode" and responde:
            erros.append(f"{w}: há um Respond to Webhook; use responseMode 'responseNode'")
        if nos[w]["parameters"].get("authentication", "none") == "none":
            avisos.append(f"{w}: webhook sem autenticação; qualquer um com o endereço pode chamar")
        if "webhookId" not in nos[w]:
            avisos.append(f"{w}: sem 'webhookId' (um UUID); inclua para o endereço ser registrado direito")
    return erros, avisos


def main():
    if len(sys.argv) < 2 or sys.argv[1] in ("-h", "--help"):
        sys.exit(__doc__)
    cat, falhou = carregar(), False
    for arq in sys.argv[1:]:
        try:
            with open(arq, encoding="utf-8") as f:
                erros, avisos = validar(json.load(f), cat)
        except (OSError, ValueError) as e:
            erros, avisos = [f"não consegui ler: {e}"], []
        falhou |= bool(erros)
        print(f"{'ERRO' if erros else 'OK'}  {arq}")
        for e in erros:
            print(f"  erro: {e}")
        for a in avisos:
            print(f"  aviso: {a}")
    sys.exit(falhou)


if __name__ == "__main__":
    main()
