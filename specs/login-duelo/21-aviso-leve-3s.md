# 21 · Aviso de notificação em ~3 s com consulta leve

Pedido do dono (29/11): o alerta do duelo (e das outras notificações) deve aparecer em ~3 s, sem o custo de buscar a lista completa a cada 3 s. Vem depois da spec 20 (que deixou a busca completa a cada 15 s).

## Ideia
- Cada usuário tem um número de "versão" das notificações no Redis. Toda mudança que o usuário precisa ver aumenta esse número.
- O navegador pergunta só a versão a cada **3 s** (aba visível). Mudou → busca a lista completa na hora (`refresh()` de `src/lib/notify.ts`, que já mostra o aviso).
- A consulta leve **não toca no banco**.

## Regras
### Servidor
- Chave `notifv:<userId>` no Redis (o mesmo `KV_REDIS_URL`), com TTL de 2 dias renovado a cada aumento.
- Aumentar (`INCR`) a versão de quem recebe sempre que:
  - uma notificação é criada para ele (todos os tipos: pedido e aceite de amizade, convite de duelo, duelo respondido, convite de sala e o que mais inserir em `notifications`);
  - um convite que ele recebeu é apagado ou encerrado (cancelar da spec 20, remover amigo, `closeInvitesBetween`).
- Um helper só (ex.: `bumpNotifications(userIds)` em `src/lib/notifications.ts`), chamado depois de cada escrita; nunca falha a rota (sem Redis ou erro: ignora).
- `GET /api/notifications/version` → `{ v: string | null }`:
  - Sessão conferida só pelo JWT (`auth()`), **sem `userById`** (sem banco). Conta excluída recebe só um número, sem dado; a busca completa continua conferindo no banco.
  - Mesma origem (403 de outro site, mesmo sendo GET), 401 sem sessão, `Cache-Control: no-store`.
  - Limite próprio, só por usuário: 90 por minuto (cabe ~4 abas a cada 3 s, com as consultas de foco; era 40, reprovado no C8 com 2 abas). Para não gastar Redis à toa, limite e leitura na mesma ida ao Redis (pipeline com `INCR`, `EXPIRE NX` e `GET`: 3 comandos por consulta). Acima → 429.
  - Sem Redis: `{ v: null }`.
- Não mudar o limite das outras rotas.

### Navegador (`src/lib/notify.ts`)
- Com conta e aba visível: consulta a versão a cada 3 s. Mudou desde a última → `refresh()` na hora.
- A busca completa continua a cada **60 s** como rede de segurança (volta de 15 s para 60 s, porque a versão cobre o resto), e na hora ao voltar para a aba ou ganhar foco.
- `v: null` (sem Redis) ou 429: volta para a busca completa a cada 15 s até a versão voltar a responder.
- Aba escondida: nada consulta. 401: para tudo (como hoje).
- Várias abas: cada uma consulta (aceito; o limite de 90 cobre ~4).

## Custo (para o dono)
- Por pessoa com o site aberto e visível: 1.200 consultas leves por hora (funções na Vercel) e ~3.600 comandos no Redis por hora; o banco só é consultado quando muda algo ou a cada 60 s.
- Antes (spec 20): 240 consultas completas por hora, todas no banco.

## Critérios de aceite
- C1. Com as duas contas abertas, o convite de duelo aparece para o amigo em até ~4 s (aba visível).
- C2. Cancelar o convite (spec 20) tira o aviso do amigo em até ~4 s.
- C3. Pedido de amizade e "respondeu seu duelo" também chegam em até ~4 s.
- C4. A consulta de versão não faz nenhuma consulta ao banco (conferir no código e no teste).
- C5. Sem mudanças, só a versão é consultada; a lista completa sai no máximo a cada 60 s.
- C6. Sem Redis (ou `v: null`) e com 429, o site volta para a busca completa a cada 15 s e continua funcionando.
- C7. `/api/notifications/version`: 401 sem sessão, 403 de outra origem, 429 acima de 90/min (a 91ª no minuto), `no-store`, e não devolve dado de outra pessoa.
- C8. Nenhum 429 com 1 ou 2 abas abertas por 5 min.
- C9. `tsc` e `npm test` passam, com teste novo do aumento da versão nas escritas e do endpoint.

## Fluxo
Spec (esta) → Dev → QA. Sem mudança de tela.

## Evidências (29/11)

Implementado pelo Dev. Sem build, navegador e prints: C1–C3, C5, C6 e C8 na tela ficam com o QA.

- **Servidor:**
  - `src/lib/notifyVersion.ts` (novo):
    - `bumpNotifications(ids)` faz `INCR` + `EXPIRE 2 dias` em `notifv:<id>`, sem repetir ids. Nunca falha: sem Redis ou com erro, ignora.
    - `readVersion(uid)` faz, numa ida só ao Redis (pipeline), `INCR rl:notifv:u:<id>` + `EXPIRE NX 60` + `GET`. Acima de 90 por minuto: "limited". Sem Redis: `{ v: null }`. Versão nunca aumentada: `"0"`.
    - O `notifications.ts` reexporta o helper.
  - `GET /api/notifications/version` (novo):
    - mesma origem, senão 403 (mesmo sendo GET);
    - sessão só pelo JWT (`auth()`; os callbacks só vão ao banco no login), sem `requireUser`/`userById`, então **nenhuma consulta ao banco**;
    - 401 sem sessão, 429 acima de 90/min, `no-store`;
    - devolve só o número de quem está logado.
- **Pontos que aumentam a versão** (de quem precisa ver):
  1. `notify()`, para quem recebe, quando a notificação é criada de fato. Cobre o pedido de amizade, o aceite e o convite e o fim de sala (salas desligadas).
  2. `dropNotifications()`, para quem recebe, quando apagou algo (pedido cancelado, recusado, aceito ou amizade desfeita).
  3. `sendDuelChallenge`, para o amigo, quando o convite é criado.
  4. `acceptDuelChallenge`, para quem aceitou: o convite sai da lista nas outras abas dele.
  5. `acceptLateWithGame`, o mesmo.
  6. `notifyAnswered`, para quem mandou o duelo ("respondeu seu duelo").
  7. `cancelDuelChallenge` (spec 20), para o amigo.
  8. `closeInvitesBetween` (remover amigo), para quem tinha convite aberto.
  9. Exclusão de conta (`DELETE /api/me`), para quem tinha aviso dessa conta, que sai em cascata.
  - A limpeza de avisos com mais de 30 dias e o "marcar como lida" não aumentam (são da própria pessoa ou antigos).
- **Navegador (`src/lib/notify.ts`):**
  - Versão a cada 3 s com a aba visível, sem duas ao mesmo tempo. Mudou → a lista na hora.
  - A lista completa: a cada 60 s de reserva com a versão respondendo; 15 s com `v: null`, erro ou 429; e na hora ao voltar para a aba ou ganhar foco.
  - 401 para tudo. Aba escondida não consulta.
- **Limites (números):**

  | Rota | Por usuário | Por IP |
  |---|---|---|
  | `/api/notifications/version` | 90/min | sem limite |
  | GET `/api/notifications` | 20/min | 120/min (era 20) |
  | marcar como lida (`notifications-read`) | 20/min | 20/min |

  O IP do GET passou a 120 por causa do QA da spec 20 (IP dividido), com `IP_LIMITS` em `src/lib/ratelimit.ts`; as outras rotas não mudam. Por aba: 20 versões e ~1 lista por minuto.
- **Testes:** `scripts/check-notifv.mjs`, no `npm test`, com Redis falso em memória e o banco de teste (7 casos):
  - sem Redis: `{ v: null }`, e o aumento não falha;
  - a versão começa em 0, sobe 1 por aumento e o limite é 90 (a 91ª dá "limited");
  - a rota e o módulo de versão não usam banco;
  - `notify` e `dropNotifications` aumentam a versão (e não aumentam quando nada foi apagado);
  - enviar e cancelar convite aumentam a versão;
  - aceitar e "respondeu" aumentam a versão;
  - remover amigo aumenta a versão.

## QA (29/11)

Testado pelo bot de QA: build de produção (cópia em `next start` na 3100), branch `teste-login`, Redis local do QA e contas `qa_*` apagadas (0 restantes). Medido em 1280 e 375. Sem prints. Duas rodadas no mesmo dia: a primeira foi parada a pedido do dono e a segunda foi curta.

**✗ Falha (1)**
- **C8: com 2 abas da mesma conta, a consulta de versão toma 429.**
  - Reproduzir: 1 conta, 2 abas (uma em /friends e uma na home), paradas, por 3 min. Deram 120 consultas a `/api/notifications/version` (40,0 por minuto) e 1×429. O limite é 40/min por usuário, e 2 abas a cada 3 s dão exatamente 40.
  - Com uso normal por 5 min (aviso novo a cada 30 s, marcando como lido e trocando de foco): 215 consultas e 11×429. Com 2 contas × 2 abas: 436 consultas e 17×429.
  - Efeito: o site cai para a lista a cada 15 s (o C6 funciona), e o aviso atrasa.
  - Arquivo: `src/lib/notifyVersion.ts` (`VERSION_LIMIT = 40`) com `VERSION_MS = 3_000` (`src/lib/notify.ts`). Sugestão: limite de 60/min ou mais, ou um intervalo maior com mais abas.
  - O limite e o intervalo continuam iguais no build de hoje. O teste curto de 2 min com 2 contas × 2 abas deste build saiu inválido (o registro pegou 1 consulta só), então vale a medição anterior.

**✓ Passou**
- **C1:** o convite apareceu em 1,4, 0,5, 2,8, 1,9, 2,7, 1,6, 1,6, 0,6 e 2,0 s.
- **C2:** cancelar tira o convite em 0,3–2,0 s.
- **C3:** pedido de amizade em 0,5–3,1 s; "respondeu seu duelo" em 0,5–3,0 s.
- **C4:** a rota não consulta o banco. No código, só `auth()`, `readVersion` (Redis) e `sameOrigin`. Com o cookie de uma conta excluída, devolve só `{ v: "0" }`, e a lista completa dá 401. O `check-notifv` confere o mesmo.
- **C5:** sem mudanças por 130 s, 43 consultas de versão (a cada 3,0 s) e 2 listas. Com a aba escondida, nada em 20 s.
- **C6:**
  - Com 429 na versão, a lista volta a cada 15 s (3 em 50 s).
  - Sem Redis de verdade, a versão devolve `{ v: null }`, a lista sai a cada 15 s e o aviso chegou em 9,6 s.
- **C7:**
  - Sem sessão 401 com `no-store`; outra origem 403; cookie de outro segredo 401.
  - Só a própria versão: um pedido para A sobe a de A e não a de B, e a resposta traz só `{ v }`.
  - A 41ª chamada no minuto = 429.
- **Sem limite por IP:** 6 contas no mesmo IP fizeram 150 consultas sem 429.
  - Risco baixo: sem sessão a rota responde 401 antes do Redis, e com sessão cada conta tem o próprio limite.
  - O risco que sobra é de custo de funções na Vercel com muitas chamadas sem sessão. Isso vale para qualquer rota e se trata com o firewall da Vercel.
- **C9:** `tsc`, o build e o `check-notifv` (7) passam.

~~Não aprovada: 1 item (C8, o limite de versão com 2 abas).~~ Corrigido: veja o reteste abaixo.
- **Correção do C8 (29/11):** `VERSION_LIMIT` de 40 para **90/min** por usuário (`src/lib/notifyVersion.ts`). Com 2 abas, são ~40 consultas por minuto mais as de foco; agora cabem ~4 abas. A 91ª no minuto dá 429. `check-notifv` atualizado. Nada mais mudou. `npx tsc --noEmit` sem erros; `npm test` passa.

### Reteste do C8 (29/11)

Build de produção novo, com `VERSION_LIMIT = 90`, contas `qa_*` apagadas (0 restantes). A porta 3000 já estava livre antes do teste e não foi tocada.

- **1 conta × 2 abas por 3 min:** 120 consultas de versão (40/min), 0×429.
- **2 contas × 2 abas, no mesmo IP, por 3 min:** 120 + 120 consultas (40/min cada conta), 0×429.
- **Limite:** 90 chamadas = 200; a 91ª no minuto = 429.

Aprovada pelo QA em 29/11/2026.
