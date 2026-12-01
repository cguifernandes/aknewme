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
  // #t= já pede ao navegador para começar dali; o currentTime confirma quando os dados do áudio chegam
  const audio = new Audio(start > 0 ? `${src}#t=${start}` : src);
  if (start > 0) {
    audio.currentTime = start;
    audio.addEventListener("loadedmetadata", () => {
      if (audio.currentTime < start) audio.currentTime = start;
    });
  }
  let raf = 0;
  let stopped = false;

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
    const t = Math.max(0, audio.currentTime - start);
    if (t >= seconds) return end();
    onTick(t);
    raf = requestAnimationFrame(tick);
  };

  audio.addEventListener("ended", end);
  audio.addEventListener("error", fail);
  audio.play().then(() => {
    raf = requestAnimationFrame(tick);
  }, fail);
  return { stop, setSound };
}
