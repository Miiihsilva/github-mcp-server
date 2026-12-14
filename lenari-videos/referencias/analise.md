# Análise das referências

> **Status:** os 5 vídeos de referência não estavam na pasta `referencias/` quando o projeto foi gerado,
> então esta análise ainda não foi feita sobre os arquivos. Os vídeos foram construídos a partir das
> observações descritas no briefing (lista abaixo). Para completar a análise:
>
> 1. coloque os 5 vídeos em `referencias/`;
> 2. rode `bash scripts/analisar-referencias.sh`;
> 3. veja as folhas em `referencias/folhas/` e os cortes em `referencias/cortes.txt`;
> 4. ajuste as constantes de ritmo em `src/lib/timeline.ts` (`WORD_GAP`, `SEC_PER_WORD`, `MIN_SCENE`) se o
>    tempo médio de cena das referências for diferente.

## O que foi aplicado (a partir do briefing)

| Observação | Como ficou no código |
|---|---|
| Texto cinético palavra a palavra, com blur, escala e deslize | `KineticText`: cada palavra entra no seu quadro com blur 16→0 px, escala 0,82→1 e subida, em mola |
| Palavra-chave em destaque | `*asteriscos*` no texto. Caixa gradiente (fundo escuro), marca-texto lilás (fundo claro), cor gradiente (títulos de impacto) |
| Corte a cada 1,5–3 s | Cenas de 2,2 a ~4,5 s; frases longas foram divididas em 2 cenas e as mais longas têm 2–3 "batidas" internas (ícones, checks, cliques) |
| Fundo alternando escuro/claro | Alternância automática por cena (`#0E0E13` / `#F4F5F7`) |
| Elementos de interface | Celular com feed/mensagens, notificação, balões, funil, calendário, checklist, botão, busca, perfil, bio, cronômetro, relógio, mapa |
| Câmera viva | Zoom 100→108 % por cena, rotação leve, inclinação 3D em cards e celular |
| Luz e profundidade | Brilhos de cor no fundo, glow atrás de ícones, flare de luz na entrada, sombras suaves, granulação animada |
| Ícones em linha com pop | `IconPop`: mola com passada do ponto + traço desenhado |
| Cartão final | `EndCard`: logo, @lenaristudio, chamada e lenaristudio.com/links |
| Som | Trilha eletrônica sintetizada + whoosh, pop, clique, notificação, tick e ding no quadro exato de cada animação |
