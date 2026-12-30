import { REFRESH_MS } from "../constants";
import type { ILiveSnapshot, ILiveStore, IVisibilitySource, Listener, Load } from "../types";

/** Keeps data current while someone is looking: on a timer, and when the page becomes visible again. */
export function createLiveStore<Data>(
  load: Load<Data>,
  page: IVisibilitySource,
  refreshMs: number = REFRESH_MS,
): ILiveStore<Data> {
  let snapshot: ILiveSnapshot<Data> = { data: undefined, error: undefined, isFetching: false };
  let round = 0;
  const listeners = new Set<Listener>();
  let timer: ReturnType<typeof setInterval> | undefined;

  const update = (next: ILiveSnapshot<Data>): void => {
    snapshot = next;
    for (const listener of listeners) listener();
  };
  const refetch = async (): Promise<void> => {
    if (snapshot.isFetching) return;
    const asked = ++round;
    update({ ...snapshot, isFetching: true });
    try {
      const data = await load();
      if (asked === round) update({ data, error: undefined, isFetching: false });
    } catch (error) {
      if (asked === round) update({ ...snapshot, error, isFetching: false });
    }
  };
  const refreshIfVisible = (): void => {
    if (!page.hidden) void refetch();
  };

  return {
    getSnapshot: () => snapshot,
    refetch,
    replace(data) {
      round++;
      update({ data, error: undefined, isFetching: false });
    },
    subscribe(onChange) {
      listeners.add(onChange);
      if (listeners.size === 1) {
        timer = setInterval(refreshIfVisible, refreshMs);
        page.addEventListener("visibilitychange", refreshIfVisible);
        void refetch();
      }
      return () => {
        listeners.delete(onChange);
        if (listeners.size > 0) return;
        clearInterval(timer);
        page.removeEventListener("visibilitychange", refreshIfVisible);
      };
    },
  };
}
