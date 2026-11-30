"use client";

import { useEffect } from "react";
import { myGame, saveDuelToAccount, saveGameToAccount, shouldSaveGame } from "@/lib/accountDuels";
import { cleanNick, readChallenge } from "@/lib/challenge";
import type { GameMode } from "@/lib/game";
import { useAccount } from "./AccountProvider";

/**
 * Fim de jogo com conta (specs/login-duelo/14 e 22): uma chamada só para a conta. Duelo recebido: a resposta do duelo
 * e, junto, a partida do dia; sem duelo: só a partida do dia. A partida do dia sobe só se terminou com esta conta
 * aberta (jogada sem conta nunca sobe, nem depois do login) e uma vez por aparelho. Sem as jogadas guardadas, o duelo
 * recebido fica só neste aparelho (`onUnverified`). Espera a conta ser lida do navegador.
 */
export function useSaveGame(mode: GameMode, day: number, tiles: string[], onUnverified: () => void) {
  const account = useAccount();
  useEffect(() => {
    if (!account) return;
    const daily = shouldSaveGame(mode, day, account.id);
    const c = readChallenge();
    const nick = cleanNick(account.name ?? account.handle ?? "");
    if (c && tiles.length && nick) {
      if (!myGame(mode, day)) return onUnverified();
      void saveDuelToAccount("responder", mode, day, c.id, nick, { nick: c.nick, tiles: c.tiles, won: c.won }, daily);
      return;
    }
    if (daily) void saveGameToAccount(mode, day);
    // eslint-disable-next-line react-hooks/exhaustive-deps -- quando a conta aparece
  }, [account]);
}
