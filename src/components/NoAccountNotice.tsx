import { faCircleInfo } from "@fortawesome/free-solid-svg-icons";
import { Icon } from "./icons";

/**
 * Aviso de que, sem conta, a partida não vai para a conta (specs/login-duelo/22-partida-salva-na-conta.md, U1): a
 * mesma caixinha do login (fundo track, ícone de informação em grape). Sem botão: é informação, não ação.
 */
export default function NoAccountNotice({ text, className = "" }: { text: string; className?: string }) {
  return (
    <p className={`flex items-start gap-2.5 rounded-xl bg-track px-3 py-2.5 text-[13px] leading-snug font-semibold text-ink ${className}`}>
      <Icon icon={faCircleInfo} className="mt-0.5 shrink-0 text-sm text-grape" aria-hidden="true" />
      {text}
    </p>
  );
}
