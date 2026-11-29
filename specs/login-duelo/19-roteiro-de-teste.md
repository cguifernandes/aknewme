# Roteiro de teste dos cartões da janela "Duelo de hoje" (spec 19)

Teste no `npm run dev` (localhost:3000), na conta **@guiizitos**, com o desafio de hoje. Os dados ficam só no banco de teste (branch `teste-login`); os scripts se recusam a rodar no principal.

Abra /friends e clique em **Duelar** no amigo indicado. A janela tem 48rem: a partir de 768 px os três cartões ficam lado a lado; abaixo disso, empilham.

## Preparar

Rode na pasta do projeto (`E:\Projetos\aknewme`):

- **Montar ou remontar do zero:** `node --experimental-strip-types --no-warnings scripts/seed-duel-states.mjs --dev`
- **Conferir pelo banco:** o mesmo comando com `--status`.
- **Resultados de hoje para o navegador:** o mesmo comando com `--local`. A linha de estado do cartão vem do aparelho, não do banco. O comando imprime um trecho de console por variante, com uma partida válida (as mesmas regras do servidor, então o "Enviar duelo" continua funcionando). Cole o trecho no console do DevTools com o localhost aberto; ele recarrega a página. As variantes:
  - `emoji-4`
  - `opening-2s`
  - `opening-resgate`
  - `opening-derrota`
  - `pistas-2`
  - `pistas-derrota`
  - "zerar emoji/opening/pistas", que deixa o modo como não jogado.
- **Apagar só as contas de teste:** `node scripts/unseed-duel-states.mjs --dev`

Os trechos mostram as respostas de hoje, então use-os só no dev.

**Para não dar "Não deu para conferir sua partida de hoje.":** o resultado e as jogadas do modo precisam andar juntos no navegador. Para trocar ou zerar um modo, use só os trechos do `--local` (incluindo o "zerar"). Não apague só a chave `aknewme.result.*` no DevTools: as jogadas antigas ficam e a partida nova é somada a elas.

Se o aviso aparecer, um destes trechos deixa o modo certo de novo:
- "zerar <modo>" e jogue de novo;
- uma variante do `--local`.

Com a correção de 28/11, o envio também funciona nesse caso: vai a partida já salva na conta.

Para ver o que está guardado, cole no console:
```js
["emoji", "opening", "pistas"].map((m) => [m, localStorage.getItem(`aknewme.result.${m}`), localStorage.getItem(`aknewme.moves.${m}`)])
```

Ao trocar o resultado de um modo que já foi enviado ou copiado, a conta continua com a 1ª partida desse modo (a primeira vale). Para o amigo, o duelo mostra a partida antiga.

Depois da meia-noite, o desafio muda:
1. Jogue Emoji e Opening logado.
2. Mande ou copie um duelo em cada um.
3. Rode o seed e o `--local` de novo.

## Os 9 estados do cartão (amigo → modo → o que deve aparecer → como provocar)

| # | Estado | Amigo → modo | Deve aparecer | Como provocar |
|---|---|---|---|---|
| 1 | Não jogado | qualquer → Pistas | "Ainda não jogou hoje"; "Jogue agora →" lime, 48 px; embaixo, "o duelo libera depois" em lavender | `--local` → "zerar pistas" |
| 2 | Pode enviar | Ana Enviar → Emoji / Opening | linha do resultado; "Enviar duelo" branco (o lime entra no hover); "Copiar link" sublinhado | já vem |
| 3 | Enviando | Ana Enviar → Emoji | spinner no botão, na mesma largura, a 60% e com cursor de progresso | DevTools › Network › "Slow 3G" e clicar em "Enviar duelo" |
| 4 | Enviado | Bia Enviado → Emoji | "Duelo enviado · esperando"; "Duelo enviado ✓" lime-deep cheio, numa linha; "Copiar link" ativo | já vem (ou é o fim do estado 3) |
| 5 | Aceito | Caio Aceitou → Emoji | "Aceitou · jogando"; "Duelo aceito ✓" a 60%; "Copiar link" a 60% | já vem |
| 6 | Ver placar | Duda Placar → Emoji | "Amigo terminou"; "Ver placar" lime, que abre a janela Duelos no lugar; sem link embaixo | já vem. Ao vivo: Enzo Ao Vivo → Emoji, rodar `--finish` com a janela aberta; em até 4 s, "Aceitou · jogando" vira "Amigo terminou" |
| 7 | Erro | Fê Removida → Emoji | a linha de estado fica; embaixo do "Enviar duelo" (branco de novo), um chip vermelho pequeno com texto branco "Vocês não são mais amigos." (role=alert), e o "Copiar link" logo abaixo; o chip fica até a próxima ação | abrir a janela da Fê, rodar `--unfriend` e clicar em "Enviar duelo" |
| 8 | Carregando | qualquer → modo jogado | esqueleto da linha, do botão de 48 px e do link | "Slow 3G" e abrir "Duelar" |
| 9 | Link copiado | Ana Enviar → qualquer jogado | "Link copiado! ✓" por 2,5 s | clicar em "Copiar link" |

## Linha de estado por resultado (Ana Enviar, sem convite)

| Variante (`--local`) | Cartão | Linha esperada |
|---|---|---|
| `emoji-4` | Emoji | "Você fez 4/5" |
| `opening-2s` | Opening | "Você acertou em 2s" |
| `opening-resgate` | Opening | "Você acertou com resgate" |
| `opening-derrota` | Opening | "Não foi dessa vez" (derrota) |
| `pistas-2` | Pistas | "Você acertou com 2 pistas" |
| `pistas-derrota` | Pistas | "Não foi dessa vez" (derrota) |

Com convite, a linha do convite vem antes do resultado. Bia mostra "Duelo enviado · esperando", Caio "Aceitou · jogando" e Duda "Amigo terminou".

## Também conferir

- **Nome do amigo:** não aparece em nenhum texto visível da janela; só no rótulo do leitor de tela ("Duelar com …").
- **Teclado:** o foco no cartão é lime e fica visível sobre o roxo.
- **Kana:** fica apagado no canto de baixo à direita de cada cartão (絵文字, 主題歌, ヒント).
- **Celular (375 px):** os cartões ficam empilhados e a janela rola por dentro sem cortar o último.
- **Outros testes da spec 18:** convites recebidos, recebido deslogado e link aberto por outra conta continuam no `18-roteiro-de-teste.md`.

`--finish`, `--unfriend` e `--invite` mudam o estado; para voltar ao começo, rode o seed de novo.
