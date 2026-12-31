type Post = (serial: string, packets: Buffer<ArrayBuffer>) => Promise<Response>;

interface IVideos {
  /** Sends the video of these phones, and of no others. */
  show: (serials: string[]) => void;
}

const FRAME_MS = 66;
/** The size, the settings and the whole picture at a clip's start. */
const START = 3;

/** Sends the same clip over and over for each phone that somebody watches, as a machine does. */
export function playVideos(post: Post, clip: Buffer<ArrayBuffer>[]): IVideos {
  let wanted = new Set<string>();
  const playing = new Set<string>();
  const play = async (serial: string): Promise<void> => {
    playing.add(serial);
    let next = 0;
    while (wanted.has(serial)) {
      const end = next === 0 ? START : next + 1;
      const answer = await post(serial, Buffer.concat(clip.slice(next, end))).catch(() => undefined);
      if (!answer?.ok) break;
      const cue = await answer.json();
      if (cue.stop) break;
      next = cue.fresh || end >= clip.length ? 0 : end;
      await Bun.sleep(FRAME_MS);
    }
    playing.delete(serial);
  };
  return {
    show(serials) {
      wanted = new Set(serials);
      for (const serial of serials) if (!playing.has(serial)) void play(serial);
    },
  };
}
