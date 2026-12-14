# Sellbird para a Lenari Studio

Configuração pronta do [Sellbird](https://github.com/ethanplusai/sellbird) para a
Lenari Studio. O Sellbird roda **no seu computador** (fica ligado, abre um painel
em `127.0.0.1:5555` e envia pelo seu email), então a instalação é feita aí.

Arquivos desta pasta:

| Arquivo | O que é |
|---|---|
| `sellbird.local.yaml` | Quem é a Lenari, o que vende, cliente ideal, oferta, regras de envio e LGPD |
| `skills/product_knowledge.md` | O que o agente sabe sobre os serviços (e o que nunca deve dizer) |
| `skills/email_rules.md` | Regras dos emails: português, curtos, sem promessa de resultado, sem números inventados |

A configuração foi validada com o carregador do próprio Sellbird (sem erros).
A aprovação manual está **ligada** (`require_approval: true`): nenhum email sai sem o seu OK.

## 1. Antes de instalar: preencha os campos `PREENCHER`

Abra `sellbird.local.yaml` e `skills/product_knowledge.md` e troque cada `PREENCHER`:

- **seu nome** e o **email que vai enviar** (de preferência uma caixa separada, ex.: `contato@lenaristudio.com`);
- **preço** (ou "sob proposta");
- **pacote principal** e **oferta do primeiro email**. Deixei como sugestão a
  "análise gratuita do perfil", que é o convite dos vídeos. Confirme se é isso mesmo que vocês oferecem;
- **link de agendamento** e **quem faz a reunião**;
- **endereço comercial** (aparece no rodapé dos emails frios).

Confira também os segmentos em `icp.industries`. Deixei confeitarias,
restaurantes, salões, clínicas, academias e lojas de bairro em São Paulo.
Tire ou acrescente o que fizer sentido.

## 2. Instalar no Windows

Você precisa do Python 3.13 ([python.org](https://www.python.org/downloads/), marque
"Add python.exe to PATH"), do Git e do Claude Code com login no plano Pro/Max (`claude login`).

No PowerShell:

```powershell
git clone https://github.com/ethanplusai/sellbird.git
cd sellbird
py -3.13 -m venv .venv
.venv\Scripts\Activate.ps1
pip install -e .
```

Copie os arquivos desta pasta para dentro de `sellbird`:

- `sellbird.local.yaml` → `sellbird\sellbird.local.yaml`
- `skills\product_knowledge.md` e `skills\email_rules.md` → `sellbird\skills\`

> Não rode `sellbird train`: ele reescreve o `sellbird.local.yaml` a partir do
> site. A configuração da Lenari já está pronta.

## 3. Credenciais (no arquivo `.env`, nunca no chat)

```powershell
copy .env.example .env
notepad .env
```

Cada variável está explicada dentro do arquivo. O mínimo:

- **o email de envio** (Gmail/Google Workspace, conectado em seguida com `sellbird gmail auth`);
- **um verificador de email** (ex.: Reoon, que tem plano grátis). Sem ele, o Sellbird não envia para endereços não verificados.

## 4. Primeiro uso

```powershell
sellbird signals --confirm free   # confirma o que define um bom cliente
sellbird discover                 # busca negócios em São Paulo (fonte grátis)
sellbird dashboard                # abre o painel (link privado)
sellbird run                      # liga o ciclo
```

No painel, abra a **caixa de saída (Outbox)**, leia cada email e aprove ou descarte.
Só os aprovados são enviados.

## Cuidados

- **Caixa nova?** Aqueça antes de enviar email frio (preencha `warmup.start_date`)
  e comece com poucos envios por dia. Deixei o limite em 30.
- **LGPD.** Todo email frio sai com a linha de saída ("É só responder 'parar'…").
  Quem pedir para sair não recebe mais nada. Clientes atuais e concorrentes vão em `do_not_contact`.
- **A fonte grátis de empresas (OpenStreetMap)** tem poucos negócios sem loja física.
  Se vier pouca gente, o Sellbird indica fontes pagas.
- Mantenha `require_approval: true` até confiar nos rascunhos.
