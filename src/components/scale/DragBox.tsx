import { faUpRightAndDownLeftFromCenter } from "@fortawesome/free-solid-svg-icons";
import { Icon } from "@/components/icons";
import { BOX_PAD, GRAB_PX, HIT_PX, type DragBind } from "./boardKit";

/** O tamanho da caixa em volta de um desenho de `width` × `height` (Z6): 6 px de folga em cima e dos lados, e no mínimo 44 px de largura */
export const boxOf = (width: number, height: number) => ({ w: Math.max(width + 2 * BOX_PAD, HIT_PX), h: height + BOX_PAD });

/**
 * A caixa de arrastar do palpite (specs/tamanho/08, Z6, no lugar da alça redonda do Y3/Y4): borda tracejada grape de 1,5 px, cantos de
 * 8 px, discreta (40%) e cheia com o mouse em cima ou arrastando. A caixa inteira arrasta na horizontal (`body`); a alça no canto de
 * cima à direita muda o tamanho (`grab`): 24 px visível, 44 px de toque. Fora do leitor de tela e do foco: o teclado usa o controle de
 * baixo (Y9). Só antes de confirmar: quem usa não a desenha depois.
 */
export default function DragBox({ x, width, height, moving, sizing, body, grab }: {
  x: number;
  /** o desenho do palpite, em px */
  width: number;
  height: number;
  moving: boolean;
  sizing: boolean;
  body: DragBind;
  grab: DragBind;
}) {
  const box = boxOf(width, height);
  const on = moving || sizing;
  return (
    <div
      aria-hidden="true"
      tabIndex={-1}
      {...body}
      className={`group absolute bottom-0 z-[5] -translate-x-1/2 touch-none select-none ${moving ? "cursor-grabbing" : "cursor-grab"}`}
      style={{ left: x, width: box.w, height: box.h }}
    >
      <span
        className={`pointer-events-none absolute inset-0 rounded-lg border-[1.5px] border-dashed border-grape transition-opacity ${on ? "opacity-100" : "opacity-40 group-hover:opacity-100"}`}
      />
      <span
        tabIndex={-1}
        {...grab}
        className="group/grab absolute top-0 right-0 flex translate-x-1/2 -translate-y-1/2 cursor-nesw-resize touch-none items-center justify-center"
        style={{ width: HIT_PX, height: HIT_PX }}
      >
        <span
          className={`flex items-center justify-center rounded-full border-2 text-[10px] transition-colors ${sizing ? "border-ink bg-ink text-paper" : "border-ink bg-paper text-ink group-hover/grab:border-grape"}`}
          style={{ width: GRAB_PX, height: GRAB_PX }}
        >
          <Icon icon={faUpRightAndDownLeftFromCenter} />
        </span>
      </span>
    </div>
  );
}
