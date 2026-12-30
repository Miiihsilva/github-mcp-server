# Formato do JSON

```json
{
  "name": "Nome do fluxo",
  "nodes": [
    {
      "id": "UUID único",
      "name": "Nome único no fluxo",
      "type": "n8n-nodes-base.set",
      "typeVersion": 3.4,
      "position": [220, 0],
      "parameters": {}
    }
  ],
  "connections": {
    "Nó de origem": { "main": [[{ "node": "Nó de destino", "type": "main", "index": 0 }]] }
  },
  "settings": { "executionOrder": "v1" },
  "pinData": {},
  "active": false
}
```

Tipos dos nós: `n8n-nodes-base.X` (comuns) e `@n8n/n8n-nodes-langchain.X` (IA). Use a versão que `consultar_no.py ver` recomenda.

## Conexões

- São feitas pelo **nome** do nó, não pelo id.
- `main` é uma lista de saídas, e cada saída é uma lista de destinos. Dois destinos na mesma saída rodam os dois.
- `index` do destino é a entrada. Só muda em nós com várias entradas, como `merge` (0 e 1).

| Nó | Saídas |
|---|---|
| `if` | 0 = verdadeiro, 1 = falso |
| `switch` | uma por regra, na ordem; mais uma com `options.fallbackOutput: "extra"` |
| `splitInBatches` v3 | 0 = terminou, 1 = lote atual; o último passo do lote volta para este nó |
| qualquer nó com `"onError": "continueErrorOutput"` | uma saída a mais, a última, para os erros |

**IA:** o modelo, a memória e as ferramentas se ligam **ao** agente, no sentido inverso do fluxo:
`"Modelo": { "ai_languageModel": [[{ "node": "Agente", "type": "ai_languageModel", "index": 0 }]] }`. Há também `ai_memory`, `ai_tool` e `ai_outputParser`.

## Expressões

- O valor inteiro começa com `=`: `"=Olá, {{ $json.nome }}"`.
- `$json.campo`: item atual. `$('Nome do nó').item.json.campo`: outro nó. `$now.toISO()`: data atual.
- Webhook: `$json.body`, `$json.query`, `$json.headers`.
- Ao montar JSON com texto de fora, use `={{ JSON.stringify({ nome: $json.nome }) }}`. Aspas no texto quebram um JSON montado à mão.

## Parâmetros com formato especial

**Escolha de recurso** (planilha, modelo de IA):
```json
{ "__rl": true, "mode": "id", "value": "TROCAR_ID_DA_PLANILHA" }
```

**Condição** (`if`, `filter` e regras do `switch`):
```json
{
  "options": { "caseSensitive": true, "leftValue": "", "typeValidation": "strict", "version": 3 },
  "conditions": [
    { "id": "UUID", "leftValue": "={{ $json.total }}", "rightValue": 100, "operator": { "type": "number", "operation": "gt" } }
  ],
  "combinator": "and"
}
```
Operações: texto `equals`, `notEquals`, `contains`, `startsWith`, `regex`; número `equals`, `gt`, `gte`, `lt`, `lte`; booleano `true`, `false`; qualquer tipo `exists`, `notExists`, `empty`, `notEmpty`. As que não usam `rightValue` levam `"singleValue": true` no `operator`.

**Campos do `set`:**
```json
{ "assignments": { "assignments": [ { "id": "UUID", "name": "nome", "value": "={{ $json.body.nome }}", "type": "string" } ] }, "options": {} }
```

**Colunas do Google Sheets**, quando os campos têm o mesmo nome das colunas:
```json
{ "mappingMode": "autoMapInputData", "value": {}, "matchingColumns": [], "schema": [] }
```

**Modelo do WhatsApp:** `"template": "nome_do_modelo|pt_BR"`, com as variáveis em `components`.

## Opções do nó

Ficam ao lado de `parameters`, não dentro: `"retryOnFail": true, "maxTries": 3, "waitBetweenTries": 2000`, `"onError": "continueRegularOutput"`, `"disabled": true`, `"webhookId": "UUID"` (em `webhook`, `wait` e gatilhos que recebem chamadas).

`credentials` pode ficar de fora: a pessoa escolhe a conta ao abrir o nó.
