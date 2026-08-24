import { contextBridge, webFrame, type BrowserWindow } from 'electron';

import { t } from '@/i18n';
import { createPlugin } from '@/utils';

import {
  isAdBlockerEnabled,
  loadAdBlockerEngine,
  unloadAdBlockerEngine,
} from './blocker';
import { inject, isInjected } from './inject';
import { startAdSkipper, stopAdSkipper } from './renderer';
import style from './style.css?inline';

export interface AdBlockerConfig {
  enabled: boolean;
  autoSkipAds: boolean;
  blockNetworkAds: boolean;
}

export default createPlugin({
  name: () => t('plugins.adblocker.name'),
  description: () => t('plugins.adblocker.description'),
  restartNeeded: false,
  config: {
    enabled: true,
    autoSkipAds: true,
    blockNetworkAds: true,
  } as AdBlockerConfig,
  stylesheets: [style],
  menu: async ({ getConfig, setConfig }) => {
    const config = await getConfig();

    return [
      {
        label: t('plugins.adblocker.menu.auto-skip'),
        type: 'checkbox',
        checked: config.autoSkipAds,
        click(item) {
          setConfig({ autoSkipAds: item.checked });
        },
      },
      {
        label: t('plugins.adblocker.menu.block-network'),
        type: 'checkbox',
        checked: config.blockNetworkAds,
        click(item) {
          setConfig({ blockNetworkAds: item.checked });
        },
      },
    ];
  },
  backend: {
    mainWindow: null as BrowserWindow | null,
    async start({ getConfig, window }) {
      this.mainWindow = window;
      const config = await getConfig();
      if (config.blockNetworkAds) {
        await loadAdBlockerEngine(window.webContents.session);
      }
    },
    stop({ window }) {
      if (isAdBlockerEnabled(window.webContents.session)) {
        unloadAdBlockerEngine(window.webContents.session);
      }
    },
    async onConfigChange(newConfig: AdBlockerConfig) {
      if (!this.mainWindow) return;
      const session = this.mainWindow.webContents.session;
      if (newConfig.blockNetworkAds && !isAdBlockerEnabled(session)) {
        await loadAdBlockerEngine(session);
      } else if (!newConfig.blockNetworkAds && isAdBlockerEnabled(session)) {
        unloadAdBlockerEngine(session);
      }
    },
  },
  preload: {
    script: `const _prunerFn = window._adPruner;
    window._adPruner = undefined;
    if (typeof _prunerFn === 'function') {
      JSON.parse = new Proxy(JSON.parse, {
        apply() {
          return _prunerFn(Reflect.apply(...arguments));
        },
      });
      Response.prototype.json = new Proxy(Response.prototype.json, {
        apply() {
          return Reflect.apply(...arguments).then((o) => _prunerFn(o));
        },
      });
    } 0`,
    async start() {
      if (!isInjected()) {
        inject(contextBridge);
        await webFrame.executeJavaScript(this.script);
      }
    },
  },
  renderer: {
    async start({ getConfig }) {
      const config = await getConfig();
      if (config.autoSkipAds) {
        startAdSkipper();
      }
    },
    stop() {
      stopAdSkipper();
    },
    onConfigChange(newConfig) {
      if (newConfig.autoSkipAds) {
        startAdSkipper();
      } else {
        stopAdSkipper();
      }
    },
  },
});
