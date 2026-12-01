# Roteiro de teste da janela "Duelo de hoje" (spec 18)

Para testar no `npm run dev` (localhost:3000), na conta **@guiizitos**, no desafio de hoje. Os dados ficam só no banco de teste (branch `teste-login`); os scripts se recusam a rodar no principal.

## Preparar

Na pasta do projeto (`E:\Projetos\aknewme`):

- Montar (e remontar do zero): `node --experimental-strip-types --no-warnings scripts/seed-duel-states.mjs --dev`
- Conferir o estado pelo banco: o mesmo comando com `--status`
- Apagar só as contas de teste: `node scripts/unseed-duel-states.mjs --dev`

O seed cria 9 amigos `duelo_*`, que ficam na 1ª página de /friends logo depois de @cguifernandes. Os convites que você "mandou" usam as suas partidas de Emoji e Opening de hoje já salvas na conta.

Antes de testar:

- **Jogue Emoji e Opening neste navegador.** O "jogado" vem do aparelho (localStorage).
- **Deixe o Pistas sem jogar.**
- **Se o Pistas já estiver jogado neste navegador,** zere só ele no console do DevTools e recarregue:
  ```js
  ["result", "progress", "moves", "start"].forEach((k) => localStorage.removeItem(`aknewme.${k}.pistas`))
  ```
  Isso não mexe na sequência nem no histórico.
- **Depois da meia-noite** o desafio muda e os convites vencem. Jogue Emoji e Opening do novo dia logado, mande ou copie um duelo em cada um (assim a partida vai para a conta) e rode o seed de novo.

## Estados (amigo → modo → o que deve aparecer → como provocar)

| Amigo | Modo | Deve aparecer | Como provocar |
|---|---|---|---|
| qualquer um | Pistas | "Jogue agora" (lime) | já vem assim com o Pistas sem jogar |
| Ana Enviar | Emoji / Opening | "Enviar duelo" + "Copiar link" | já vem; clicar em "Enviar duelo" leva a "Duelo enviado ✓" |
| Ana Enviar | Emoji | "Link copiado" | clicar em "Copiar link" |
| Bia Enviado | Emoji | "Duelo enviado ✓" (desativado) | já vem (convite no prazo, até a meia-noite) |
| Caio Aceitou | Emoji | "Duelo aceito" | já vem (abriu e não terminou) |
| Caio Aceitou | Opening | "Duelo enviado ✓" | já vem |
| Duda Placar | Emoji | "Ver placar" (abre a janela Duelos no lugar) | já vem; aviso "Duda respondeu seu duelo" na bolinha |
| Duda Placar | Opening | "Duelo aceito" | já vem |
| Enzo Ao Vivo | Emoji | "Duelo aceito" → "Ver placar" sem recarregar | com /friends (ou a janela do Enzo) aberto: `... seed-duel-states.mjs --dev --finish`. Em até alguns segundos o placar do Enzo na lista muda (spec 17) e, na janela aberta, o botão vira "Ver placar" |
| Fê Removida | Emoji | erro "Vocês não são mais amigos." (role=alert) | abrir a janela da Fê, rodar `... --dev --unfriend` e clicar em "Enviar duelo". Ou remover a Fê em outra aba |
| qualquer um | modo jogado | carregando (esqueletos) e spinner | DevTools › Network › "Slow 3G": abrir "Duelar" (esqueletos) e clicar em "Enviar duelo" na Ana (spinner) |
| Gabi Desafia | Pistas | em /friends, cartão "Desafios": "Gabi te desafiou no Pistas #N" + "Jogar Pistas #N" | já vem |
| Hugo Dois Modos | Emoji + Opening | "Hugo te desafiou em 2 modos" + "Você já jogou: veja o duelo" e "Ver duelo …" | já vem (você já jogou os dois) |
| Isa Deslogado | Pistas | convite recebido estando fora: aparece ao entrar (bolinha e "Desafios") | sair da conta, rodar `... --dev --invite` e entrar de novo |
| você, por outra conta | modo jogado | o link do "Copiar link" aberto por outra pessoa | copiar na Ana e abrir numa janela anônima (deslogado) ou logado como @cguifernandes em outro navegador. Essa partida fica na conta de verdade: o unseed não apaga |

O `--finish`, o `--unfriend` e o `--invite` mudam o estado. Para voltar ao começo, rode o seed de novo.
