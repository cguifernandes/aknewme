import type { Metadata } from "next";
import { HL_PATH } from "./higherLower";
import { SCALE_PATH } from "./scale";
import { pageMetadata, SITE_DESCRIPTION } from "./site";

/**
 * Título e descrição de cada página (specs/visual/13-padrao-de-metadados.md). Jogos: "Modo: pergunta"; outras páginas: o nome
 * dela; o " | aknewme" entra no `pageMetadata` (o Início vai sem ele). Descrição em português, sem travessão, até ~155
 * caracteres; jogos diários fecham com "Novo desafio todo dia." e os infinitos com "bata seu recorde.". Toda página usa um
 * destes, então nenhuma herda o título ou a descrição do Início (M3), nem no `og:*` e no `twitter:*`.
 */
export const PAGE_META = {
  "/": { title: "aknewme: quiz diário de anime", description: SITE_DESCRIPTION },
  "/emoji": {
    title: "Emoji: que anime é esse?",
    description: "Quatro emojis, um anime: adivinhe qual é com 3 vidas, e cada erro libera uma dica. Novo desafio todo dia.",
  },
  "/opening": {
    title: "Opening: de qual anime é essa abertura?",
    description: "Ouça 1 segundo da abertura e adivinhe o anime. Errou ou pulou? O trecho aumenta, em até 6 tentativas. Novo desafio todo dia.",
  },
  "/clues": {
    title: "Pistas: qual é o anime?",
    description:
      "Ano de estreia, estúdio, gênero, episódios e sinopse: descubra o anime com o mínimo de pistas e ganhe de 5 a 1 pontos. Novo desafio todo dia.",
  },
  [HL_PATH]: {
    title: "Mais ou Menos: qual anime tem mais episódios?",
    description:
      "Jogo infinito de anime: qual tem mais episódios, estreou antes, tem a maior nota ou é mais popular no MyAnimeList? Acerte em sequência e bata seu recorde.",
  },
  [SCALE_PATH]: {
    title: "Tamanho: qual é o tamanho disto?",
    description: "Jogo infinito de anime: estime o tamanho de titãs, mechas e criaturas comparando com uma referência. Bata seu recorde.",
  },
  "/duel": {
    title: "Te desafiaram",
    description: "Seu amigo jogou o desafio de anime do dia. Jogue o mesmo e compare os placares lado a lado.",
  },
  "/archive": {
    title: "Desafios anteriores",
    description: "Perdeu algum dia? Jogue os desafios anteriores do aknewme nos modos Emoji, Opening e Pistas.",
  },
  "/support": {
    title: "Apoie o projeto",
    description:
      "Ajude a manter o quiz diário de anime no ar: faça uma doação no Buy Me a Coffee ou compre na Amazon e no Mercado Livre pelos nossos links.",
  },
  "/terms": { title: "Termos de uso", description: "As regras para usar o aknewme, o quiz diário de anime, com ou sem conta." },
  "/privacy": {
    title: "Política de privacidade",
    description: "O que o aknewme guarda quando você entra com Google ou Discord, por quê, e como excluir sua conta.",
  },
  "/plays": { title: "Painel de jogadores", description: "Quantas pessoas jogaram o aknewme em cada modo e em cada dia." },
  "/login": {
    title: "Entrar",
    description: "Entre com Google ou Discord para adicionar amigos e desafiá-los. Jogar não precisa de conta.",
  },
  "/friends": {
    title: "Amigos",
    description: "Sua lista de amigos no aknewme: aceite ou recuse pedidos e desafie um amigo no desafio do dia.",
  },
  "/account": {
    title: "Sua conta",
    description: "Seu perfil no aknewme: troque seu usuário, saia da conta ou exclua a conta e a sua lista de amigos.",
  },
  "/room/new": {
    title: "Nova sala de duelo",
    description: "Escolha o modo e chame até 3 amigos para jogar o mesmo desafio de hoje numa sala de duelo.",
  },
  "/room": {
    title: "Sala de duelo",
    description: "Veja quem entrou e quem terminou o desafio de hoje, e compare os placares lado a lado depois de jogar.",
  },
  "/404": {
    title: "Página não encontrada",
    description: "Esse link não existe ou saiu do ar. O desafio de hoje continua te esperando no aknewme.",
  },
} as const satisfies Record<string, { title: string; description: string }>;

export type PagePath = keyof typeof PAGE_META;

/** Os metadados de uma página pelo texto da tabela. `path`: o canônico, quando não é a chave (sala com id); null = sem canônico (404) */
export function metaFor(page: PagePath, path: string | null = page): Metadata {
  const { title, description } = PAGE_META[page];
  return pageMetadata(title, description, path);
}
