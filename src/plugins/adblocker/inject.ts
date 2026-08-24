import type { ContextBridge } from 'electron';

interface PrunableResponse {
  playerAds?: unknown;
  adPlacements?: unknown;
  adSlots?: unknown;
  playerResponse?: PrunableResponse;
  ytInitialPlayerResponse?: PrunableResponse;
  [key: string]: unknown;
}

let injected = false;

export const isInjected = (): boolean => injected;

export const inject = (contextBridge: ContextBridge): void => {
  injected = true;
  const pruner = (o: PrunableResponse): PrunableResponse => {
    if (!o || typeof o !== 'object') return o;
    delete o.playerAds;
    delete o.adPlacements;
    delete o.adSlots;
    if (o.playerResponse) {
      delete o.playerResponse.playerAds;
      delete o.playerResponse.adPlacements;
      delete o.playerResponse.adSlots;
    }
    if (o.ytInitialPlayerResponse) {
      delete o.ytInitialPlayerResponse.playerAds;
      delete o.ytInitialPlayerResponse.adPlacements;
      delete o.ytInitialPlayerResponse.adSlots;
    }

    return o;
  };

  contextBridge.exposeInMainWorld('_adPruner', pruner);
};
