import { t } from '@/i18n';
import { createPlugin } from '@/utils';

import type { MusicPlayer } from '@/types/music-player';
import type { VideoDataChanged } from '@/types/video-data-changed';

export type DisableAutoPlayPluginConfig = {
  enabled: boolean;
  applyOnce: boolean;
};

export default createPlugin<
  unknown,
  unknown,
  {
    config: DisableAutoPlayPluginConfig | null;
    api: MusicPlayer | null;
    boundEventListener: ((event: Event) => void) | null;
    boundTimeUpdateListener: ((e: Event) => void) | null;
    eventListener: (event: CustomEvent<VideoDataChanged>) => void;
    timeUpdateListener: (e: Event) => void;
  },
  DisableAutoPlayPluginConfig
>({
  name: () => t('plugins.disable-autoplay.name'),
  description: () => t('plugins.disable-autoplay.description'),
  restartNeeded: false,
  config: {
    enabled: false,
    applyOnce: false,
  },
  menu: async ({ getConfig, setConfig }) => {
    const config = await getConfig();

    return [
      {
        label: t('plugins.disable-autoplay.menu.apply-once'),
        type: 'checkbox',
        checked: config.applyOnce,
        async click() {
          const nowConfig = await getConfig();
          setConfig({
            applyOnce: !nowConfig.applyOnce,
          });
        },
      },
    ];
  },
  renderer: {
    config: null,
    api: null,
    boundEventListener: null,
    boundTimeUpdateListener: null,
    eventListener(event: CustomEvent<VideoDataChanged>) {
      if (this.config?.applyOnce && this.boundEventListener) {
        document.removeEventListener('videodatachange', this.boundEventListener);
      }

      if (event.detail.name === 'dataloaded') {
        this.api?.pauseVideo();
        if (this.boundTimeUpdateListener) {
          document
            .querySelector<HTMLVideoElement>('video')
            ?.addEventListener('timeupdate', this.boundTimeUpdateListener, {
              once: true,
            });
        }
      }
    },
    timeUpdateListener(e: Event) {
      if (e.target instanceof HTMLVideoElement) {
        e.target.pause();
      }
    },
    async start({ getConfig }) {
      this.config = await getConfig();
    },
    onPlayerApiReady(api) {
      this.api = api;
      this.boundEventListener = (e: Event) =>
        this.eventListener(e as CustomEvent<VideoDataChanged>);
      this.boundTimeUpdateListener = (e: Event) => this.timeUpdateListener(e);

      document.addEventListener('videodatachange', this.boundEventListener);
    },
    stop() {
      if (this.boundEventListener) {
        document.removeEventListener('videodatachange', this.boundEventListener);
        this.boundEventListener = null;
      }
    },
    onConfigChange(newConfig) {
      this.config = newConfig;
    },
  },
});
