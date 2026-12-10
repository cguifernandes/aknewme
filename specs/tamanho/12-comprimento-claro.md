# Tamanho: deixar claro quando a medida é comprimento (dono, 09/12/2026)

Pedido do dono: "pode deixar mais claro quando for comprimento em todos os casos". Hoje o item medido de lado (baleia,
tubarão, Fusca, ônibus...) só mostra a setinha ↔ na pílula do nome (`LabelPill.tsx`) e no cartão (`ScaleCard.tsx`), e a linha
de largura em cima do desenho (`WidthMark` no `CravarGame.tsx`). Quem joga não entende que ali a medida é o comprimento.

Caminho: spec → Dev → testes (QA dispensado pelo dono nos ajustes do Tamanho).

## Regras

- **CL1. Palavra na pílula e no cartão:** todo item com `isWide(item)` mostra a palavra junto da setinha: "↔ comprimento"
  (ex.: "Baleia-azul ↔ comprimento ?"). Se o item tiver complemento, usar o `measureLabel` ("comprimento máximo"). Vale em
  todos os modos (Cravar, Qual é maior?, Empilhar), na pergunta e na revelação.
- **CL2. Na linha de largura:** a `WidthMark` ganha um rótulo pequeno "comprimento" no meio da linha, no mesmo estilo dos
  outros textos pequenos da tela, sem cobrir o desenho.
- **CL3. Itens "maior lado" deitados** (`measure: "longest"` com desenho mais largo que alto, como alguns Pokémon): também
  mostram "comprimento", porque a medida corre na horizontal do desenho.
- **CL4. Leitor de tela:** o texto lido inclui "comprimento" (ex.: "Baleia-azul, comprimento"), uma vez só.
- **CL5. Celular:** a pílula não pode quebrar em duas linhas nem cortar o nome em 375 px; se faltar espaço, encurtar para
  "↔ compr." só no celular.
- Os textos ficam em `src/lib/scaleTexts.ts` (SCALE_TEXT), em português.

## Critérios

- C1: todo item de comprimento mostra a palavra na pílula, no cartão e na linha de largura, nos 3 modos.
- C2: item de altura não muda nada.
- C3: tsc, `npm test` e `check-scale` passam; teste novo cobrindo CL1 e CL3.
