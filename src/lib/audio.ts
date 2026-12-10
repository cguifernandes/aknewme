export type Sound = { volume: number; muted: boolean };
export type Playback = { stop: () => void; setSound: (sound: Sound) => void };

/** HTMLMediaElement.HAVE_METADATA: a duração e o tamanho já chegaram, dá para mudar o currentTime */
const HAVE_METADATA = 1;
/** A tentativa que está no elemento agora: uma antiga que termina de carregar depois não pausa a nova */
let current: object | null = null;

/**
 * A abertura do dia, baixada antes do clique (specs/visual/12, O1) e reusada em todas as tentativas e no "Pular" (O2): um
 * elemento de áudio só, com preload. `dispose` larga o arquivo (ao sair da página). Se o áudio falhar (rede), a próxima
 * tentativa cria outro elemento, para tentar baixar de novo.
 */
export type OpeningTrack = { audio: () => HTMLAudioElement; dispose: () => void };

export function prepareOpening(src: string): OpeningTrack {
  let el: HTMLAudioElement | null = null;
  const make = () => {
    // Sem #t= na URL (conserto do iPhone de 01/12, O4). O download pode começar antes; o play só vem do toque.
    const a = new Audio();
    a.preload = "auto";
    a.src = src;
    a.load();
    return a;
  };
  el = make();
  return {
    audio: () => {
      if (!el || el.error) {
        el?.removeAttribute("src");
        el = make();
      }
      return el;
    },
    dispose: () => {
      if (!el) return;
      el.pause();
      el.removeAttribute("src");
      el.load();
      el = null;
    },
  };
}

/**
 * Toca `seconds` segundos da abertura a partir de `start` (a prévia de algumas aberturas começa em silêncio: o campo
 * `start` da abertura, em src/data/animes). O tempo vem do próprio áudio (currentTime): se a rede atrasar, o jogador
 * ainda ouve o trecho inteiro, e nada conta antes do som (O3). `onTick` recebe o tempo contado a partir do início (0 = o
 * 1º segundo do desafio). `onStart`: o som começou (até lá, o botão mostra que está carregando).
 * `setSound` ajusta o volume durante a reprodução. No iOS o volume é só do botão físico do aparelho — lá apenas `muted`
 * funciona.
 */
export function playOpening(
  track: OpeningTrack,
  seconds: number,
  sound: Sound,
  onTick: (elapsed: number) => void,
  onEnd: () => void,
  onError: () => void,
  start = 0,
  onStart?: () => void,
): Playback {
  const audio = track.audio();
  const me = {};
  current = me;
  /** os ouvintes desta tentativa saem juntos ao parar: o elemento continua para a próxima */
  const off = new AbortController();
  const on = { signal: off.signal };
  // Sem mexer no currentTime antes dos metadados: no Safari do iPhone isso deixava o tempo do áudio sem andar como
  // esperado e o trecho tocava sem parar (01/12). Com os metadados, volta ao começo do trecho (tentativa seguinte, O2); sem
  // eles, o pulo espera o loadedmetadata. Se o navegador ignorar, o trecho toca desde 0 e a conta abaixo (a partir de
  // `start`) só deixa o silêncio do começo a mais.
  const rewind = () => {
    try {
      audio.currentTime = start;
    } catch {}
  };
  if (audio.readyState >= HAVE_METADATA) rewind();
  else audio.addEventListener("loadedmetadata", () => audio.currentTime < start && rewind(), { once: true, ...on });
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
    off.abort();
    if (current === me) current = null;
    audio.pause(); // o arquivo fica: a próxima tentativa não baixa de novo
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

  audio.addEventListener("ended", end, on);
  audio.addEventListener("error", fail, on);
  audio.play().then(() => {
    if (stopped) return current === null && audio.pause(); // parou enquanto carregava e nada mais tocou depois
    playedAt = performance.now();
    onStart?.();
    raf = requestAnimationFrame(tick);
  }, fail);
  return { stop, setSound };
}
