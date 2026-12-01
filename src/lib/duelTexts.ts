// Textos do duelo entre amigos, num lugar só (specs/login-duelo/15-desafio-por-notificacao.md). O Produto ainda pode
// trocar as palavras: mude aqui. O fim de jogo e o "Chamar pro duelo" (duelo por link) continuam com "Desafiar".

/** Verbo dos botões do duelo por link ("Desafiar no Emoji", fim de jogo): ficam como estavam */
export const CHALLENGE_VERB = "Desafiar";

export const DUEL_TEXT = {
  /** botão na linha do amigo (/friends) */
  listButton: "Duelar",
  /** título visível da janela (sem o nome do amigo: ele fica só no aria-label, dialogLabel) */
  dialogTitle: "Duelo de hoje",
  dialogLabel: (name: string) => `Duelar com ${name}`,
  /** bloco "Como funciona" da janela (spec 18) */
  howToTitle: "Como funciona",
  howTo: [
    "Jogue o modo antes: o duelo usa o seu resultado de hoje.",
    "Enviar duelo avisa seu amigo, que tem até meia-noite para jogar o mesmo desafio e superar você.",
    "O placar aparece em Duelos quando os dois terminarem.",
  ],
  howToFoot: "Prefere mandar por fora? Copiar link envia o mesmo duelo por outro app, sem aviso na conta dele.",
  /** rótulos de leitor de tela com o modo (o nome do amigo vem do título da janela) */
  sendMode: (mode: string) => `Enviar duelo no ${mode}`,
  copyMode: (mode: string) => `Copiar link do ${mode}`,
  playNowMode: (mode: string) => `Jogue agora no ${mode}`,
  /** botão do modo jogado na janela: manda a notificação */
  send: "Enviar duelo",
  /** depois de enviar (o convite vale até a meia-noite de Brasília: o prazo fica no "?", howTo[1]) */
  sent: "Duelo enviado",
  /** o amigo abriu pelo "Jogar" no prazo: não dá para mandar de novo naquele modo no dia */
  accepted: "Duelo aceito",
  /** o amigo já terminou aquele modo: abre a janela Duelos no rival */
  seeScoreMode: "Ver placar",
  /** cartões da janela (spec 19): rótulos de leitor de tela com o modo */
  sentModeLabel: (mode: string) => `Duelo enviado no ${mode}`,
  acceptedModeLabel: (mode: string) => `Duelo aceito no ${mode}`,
  seeScoreModeLabel: (mode: string) => `Ver placar do ${mode}`,
  /** linha de estado do cartão (spec 19, seção 2): convite primeiro, depois o resultado */
  stateSent: "Esperando seu amigo jogar",
  stateAccepted: "Aceitou · jogando",
  stateAnswered: "Amigo terminou",
  stateNotPlayed: "Ainda não jogou hoje",
  stateLost: "Não foi dessa vez",
  stateEmoji: (points: number) => `Você fez ${points}/5`,
  stateOpening: (seconds: number) => `Você acertou em ${seconds}s`,
  stateRescue: "Você acertou com resgate",
  stateClues: (n: number) => `Você acertou com ${n} ${n === 1 ? "pista" : "pistas"}`,
  /** embaixo do "Jogue agora": o duelo só sai depois de jogar */
  unlocksLater: "o duelo libera depois",
  copyLink: "Copiar link",
  /** quem mandou cancela o convite que ainda espera (spec 20, UI) */
  cancelButton: "Cancelar convite",
  cancelMode: (mode: string) => `Cancelar convite no ${mode}`,
  cancelling: "Cancelando",
  cancelled: "Convite cancelado. Você pode enviar de novo.",
  cancelError: "Não deu para cancelar. Tente de novo.",
  linkCopied: "Link copiado!",
  /** bloco do convite no cartão (spec 19, 01/12) */
  blockSent: "Convite enviado",
  blockUntil: (time: string) => `vale até ${time}`,
  blockAccepted: "Duelo aceito",
  blockWaiting: "esperando o placar",
  /** os 2 botões do bloco (curtos: cabem lado a lado no cartão) */
  blockCopied: "Copiado!",
  blockCancel: "Cancelar",
  /** cartão no topo de /friends com os convites (uma linha por pessoa) e as respostas */
  noticesTitle: "Desafios",
  /** linha de quem desafiou: um modo ("no Emoji #202") ou vários ("em 2 modos") */
  challengedOne: (who: string, mode: string, day: number) => `${who} te desafiou no ${mode} #${day}`,
  challengedMany: (who: string, n: number) => `${who} te desafiou em ${n} modos`,
  /** embaixo do nome de quem desafiou: o convite vale até a meia-noite */
  challengedHint: "o placar aparece depois que você jogar · até meia-noite",
  /** botão lime de cada modo no cartão ("Jogar Opening #202") */
  playMode: (mode: string, day: number) => `Jogar ${mode} #${day}`,
  invited: (who: string, mode: string, day: number) => `${who} quer duelar com você no ${mode} #${day}.`,
  answered: (who: string, mode: string) => `${who} respondeu seu duelo no ${mode}. Veja o placar.`,
  play: "Jogar",
  /** convite fechado sozinho para quem recebeu e já tinha jogado (spec 22, U2, item já lido) [suposição] */
  closed: (who: string, mode: string) => `${who} desafiou você no ${mode}. Sua partida de hoje já conta: veja o placar.`,
  /** sem conta, a partida não vai para a conta (spec 22, U1) [suposição] */
  noAccountEnd: "Sem conta, esta partida fica só neste navegador e não é salva na conta. Entrar depois não traz para a conta.",
  noAccountDuels: "Placar de cada rival. Sem conta, partidas e duelos ficam só neste navegador.",
  noAccountLogin: "Partidas jogadas sem conta não entram na conta, nem depois de entrar.",
  /** partida antiga, sem as jogadas guardadas: o duelo não vai para a conta */
  unverified: "Este resultado não pôde ser conferido e fica só neste aparelho.",
  seeScore: "Ver placar",
  /** na tela do duelo, quando nem o link comum daquele duelo vale mais (passou de LINK_DAYS dias, challenge.ts) */
  ended: "Esse duelo já encerrou",
  endedHint: "O link de um duelo vale por 14 dias. Jogue o de hoje.",
} as const;

/** "1:59" a partir dos segundos que faltam */
export const clock = (s: number) => `${Math.floor(s / 60)}:${String(Math.max(0, s) % 60).padStart(2, "0")}`;
