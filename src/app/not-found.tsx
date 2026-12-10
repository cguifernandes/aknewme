import Link from "next/link";
import ErrorScreen, { ERROR_BTN } from "@/components/ErrorScreen";
import { MODE_LABEL, MODE_PATH, type GameMode } from "@/lib/game";
import { metaFor } from "@/lib/pageMeta";

// robots null: tira o "index, follow" do layout; fica só o "noindex" que o Next põe na 404
export const metadata = { ...metaFor("/404", null), robots: null };

/** 404 de qualquer rota que não existe (o Next já marca como noindex). */
export default function NotFound() {
  return (
    <ErrorScreen
      cards="404"
      kana="迷子"
      badge="Página não encontrada"
      title="Esse episódio não existe."
      text="O link pode estar errado ou a página saiu do ar. O desafio de hoje continua te esperando."
    >
      {(Object.keys(MODE_LABEL) as GameMode[]).map((m) => (
        <Link
          key={m}
          href={MODE_PATH[m]}
          className={`${ERROR_BTN} border-2 border-track bg-white sweep-track`}
        >
          Modo {MODE_LABEL[m]}
        </Link>
      ))}
    </ErrorScreen>
  );
}
