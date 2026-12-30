import { useState, useSyncExternalStore } from "react";
import { createLiveStore } from "../lib/createLiveStore";
import type { ILiveSnapshot, IVisibilitySource, Load } from "../types";

interface ILive<Data> extends ILiveSnapshot<Data> {
  refetch: () => Promise<void>;
}

/** Data that stays current for as long as the component shows it. */
export function useLive<Data>(load: Load<Data>, page: IVisibilitySource = document): ILive<Data> {
  const [store] = useState(() => createLiveStore(load, page));
  const snapshot = useSyncExternalStore(store.subscribe, store.getSnapshot, store.getSnapshot);
  return { ...snapshot, refetch: store.refetch };
}
