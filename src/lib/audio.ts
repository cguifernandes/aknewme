export type Sound = { volume: number; muted: boolean };
export type Playback = { stop: () => void; setSound: (sound: Sound) => void };

/**
 * Toca `seconds` segundos de `src` a partir de `start` (a prévia de algumas aberturas começa em silêncio: o campo
 * `start` da abertura, em src/data/animes). O tempo vem do próprio áudio (currentTime): se a rede atrasar, o jogador
 * ainda ouve o trecho inteiro. `onTick` recebe o tempo contado a partir do início (0 = o 1º segundo do desafio).
 * `setSound` ajusta o volume durante a reprodução. No iOS o volume é só do
 * botão físico do aparelho — lá apenas `muted` funciona.
 */
export function playOpening(
  src: string,
  seconds: number,
  sound: Sound,
  onTick: (elapsed: number) => void,
  onEnd: () => void,
  onError: () => void,
  start = 0,
): Playback {
  // Sem #t= e sem mexer no currentTime antes dos metadados: no Safari do iPhone isso deixava o tempo do áudio sem andar
  // como esperado e o trecho tocava sem parar (01/12). O pulo para `start` só acontece com os metadados; se o navegador
  // ignorar, o trecho toca desde 0 e a conta abaixo (a partir de `start`) só deixa o silêncio do começo a mais.
  const audio = new Audio(src);
  if (start > 0)
    audio.addEventListener(
      "loadedmetadata",
      () => {
        try {
          if (audio.currentTime < start) audio.currentTime = start;
        } catch {}
      },
      { once: true },
    );
  let raf = 0;
  let stopped = false;
  /** Quando o play começou (relógio da página): trava de segurança caso o tempo do áudio não ande */
  let playedAt = 0;

  const setSound = ({ volume, muted }: Sound) => {
    audio.volume = volume;
    audio.muted = muted;
  };
  setSound(sound);

  const stop = () => {
    if (stopped) return;
    stopped = true;
    cancelAnimationFrame(raf);
    audio.pause();
    audio.removeAttribute("src");
    audio.load();
  };
  const finish = (cb: () => void) => () => {
    if (stopped) return;
    stop();
    cb();
  };
  const end = finish(onEnd);
  const fail = finish(onError);

  const tick = () => {
    if (stopped) return;
    const now = audio.currentTime;
    const t = Number.isFinite(now) ? Math.max(0, now - start) : 0;
    // trava: nunca toca mais que o trecho + o começo em silêncio + 4 s de folga para a rede, mesmo se o currentTime travar
    const wall = (performance.now() - playedAt) / 1000;
    if (t >= seconds || wall >= seconds + start + 4) return end();
    onTick(Math.min(t, seconds));
    raf = requestAnimationFrame(tick);
  };

  audio.addEventListener("ended", end);
  audio.addEventListener("error", fail);
  audio.play().then(() => {
    playedAt = performance.now();
    raf = requestAnimationFrame(tick);
  }, fail);
  return { stop, setSound };
}
