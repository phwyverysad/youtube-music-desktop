import { promises } from 'node:fs';
import path from 'node:path';

import { ElectronBlocker } from '@ghostery/adblocker-electron';
import { app, net } from 'electron';

let blocker: ElectronBlocker | undefined;

export const loadAdBlockerEngine = async (session: Electron.Session) => {
  try {
    const cachePath = path.join(
      app.getPath('userData'),
      'adblocker-engine.bin',
    );
    blocker = await ElectronBlocker.fromPrebuiltAdsAndTracking(
      (url: string) => net.fetch(url),
      {
        path: cachePath,
        read: promises.readFile,
        write: promises.writeFile,
      },
    );
    blocker.enableBlockingInSession(session);
  } catch (error) {
    console.error('Failed to load AdBlocker engine:', error);
  }
};

export const unloadAdBlockerEngine = (session: Electron.Session) => {
  if (blocker) {
    blocker.disableBlockingInSession(session);
  }
};

export const isAdBlockerEnabled = (session: Electron.Session) =>
  blocker !== undefined && blocker.isBlockingEnabled(session);
