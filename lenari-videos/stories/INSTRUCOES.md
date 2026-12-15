# Stories diários da Lenari Studio

Toda segunda a sexta sai uma sequência de 3 a 5 stories em imagem (1080x1920).
Ela fica como **rascunho** no Buffer, no Instagram @lenaristudio. Nada é publicado sem a Millena revisar.

## Passo a passo do dia

1. Leia os `stories/*.json` dos últimos 15 dias e não repita tema nem gancho.
2. Escolha o pilar do dia (rodízio, seguindo o último usado):
   `dica` → `erro-comum` → `bastidor` → `mito` → `pergunta` → `dica` …
   Às sextas, a última tela é sempre a oferta (análise gratuita do perfil).
3. Escreva `stories/AAAA-MM-DD.json` no formato de `stories/types.ts`:
   - de 3 a 5 telas; a 1ª é `cover`, a última é `cta`;
   - no máximo uma tela `poll` ou `question` por dia;
   - em `notes`, diga onde colar a enquete ou a caixinha, e a figurinha de link;
   - destaque com `*palavra*`, uma por título.
4. Gere as imagens: `npm run stories -- AAAA-MM-DD` (saem em `out/stories/AAAA-MM-DD/`).
5. Monte uma folha com as telas, olhe e confira: texto cortado, sobreposição, nada abaixo de y=1580.
   Se tiver problema, encurte o texto e gere de novo.
6. Suba as telas no Buffer (organização "My organization", canal Instagram `lenaristudio`):
   use `upload_asset` com o arquivo e depois `create_post` com `saveToDraft: true`,
   `metadata.instagram.type: "story"`, `shouldShareToFeed: false`,
   `link: "https://lenaristudio.com/links"`, `schedulingType: "automatic"`,
   e o texto "Stories DD/MM: <tema>. <notes>". Coloque um alt text em cada imagem.
   **Nunca publique nem agende**: só rascunho.
7. Faça commit do JSON em `claude/cool-dirac-cu4l8w` e push.

## Público e tom

Donos de pequenos negócios locais em São Paulo: confeitaria, restaurante, salão,
clínica, academia, loja de bairro. Linguagem próxima, direta e sem jargão.
Assuntos: redes sociais, constância, bio, planejamento, conteúdo, vídeo curto,
atendimento pelo direct e tráfego pago local.

## Regras (não quebrar)

- Nunca diga que o conteúdo foi feito com IA. Nada de política.
- Nenhuma promessa de resultado garantido.
- Não invente números, estatísticas, clientes, cases ou depoimentos.
- Não use logos nem nomes de outras marcas (Instagram, Meta, Google, WhatsApp...).
  Diga "perfil", "direct", "redes".
- A oferta é sempre a **análise gratuita do perfil** ("Manda ANÁLISE no direct").
- Assinatura: @lenaristudio · lenaristudio.com/links.
