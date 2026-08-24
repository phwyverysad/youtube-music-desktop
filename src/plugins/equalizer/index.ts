import { t } from '@/i18n';
import { createPlugin } from '@/utils';

import {
  defaultPresets,
  presetConfigs,
  type Preset,
  type FilterConfig,
} from './presets';

import type { MenuTemplate } from '@/menu';
import type { MenuContext } from '@/types/contexts';

export type EqualizerPluginConfig = {
  enabled: boolean;
  filters: FilterConfig[];
  presets: { [preset in Preset]: boolean };
};

let appliedFilters: BiquadFilterNode[] = [];
let lastSource: MediaElementAudioSourceNode | null = null;
let lastContext: AudioContext | null = null;
let audioCanPlayHandler:
  | ((
      e: CustomEvent<{
        audioSource: MediaElementAudioSourceNode;
        audioContext: AudioContext;
      }>,
    ) => void)
  | null = null;

export default createPlugin({
  name: () => t('plugins.equalizer.name'),
  description: () => t('plugins.equalizer.description'),
  restartNeeded: false,
  addedVersion: '3.7.X',
  config: {
    enabled: false,
    filters: [],
    presets: { 'bass-booster': false },
  } as EqualizerPluginConfig,
  menu: async ({
    getConfig,
    setConfig,
  }: MenuContext<EqualizerPluginConfig>): Promise<MenuTemplate> => {
    const config = await getConfig();

    return [
      {
        label: t('plugins.equalizer.menu.presets.label'),
        type: 'submenu',
        submenu: defaultPresets.map((preset) => ({
          label: t(`plugins.equalizer.menu.presets.list.${preset}`),
          type: 'radio',
          checked: config.presets[preset],
          click() {
            setConfig({
              presets: { ...config.presets, [preset]: !config.presets[preset] },
            });
          },
        })),
      },
    ];
  },
  renderer: {
    async start({ getConfig }) {
      const config = await getConfig();

      const applyEqualizer = (
        audioSource: MediaElementAudioSourceNode,
        audioContext: AudioContext,
      ) => {
        appliedFilters.forEach((filter) => filter.disconnect());
        appliedFilters = [];

        const filtersToApply = config.filters.concat(
          defaultPresets
            .filter((preset) => config.presets[preset])
            .map((preset) => presetConfigs[preset]),
        );

        if (filtersToApply.length === 0) {
          try {
            audioSource.connect(audioContext.destination);
          } catch {
            // Ignore
          }
          return;
        }

        try {
          audioSource.disconnect(audioContext.destination);
        } catch {
          // Ignore if already disconnected
        }

        let previousNode: AudioNode = audioSource;
        filtersToApply.forEach((filter) => {
          const biquadFilter = audioContext.createBiquadFilter();
          biquadFilter.type = filter.type;
          biquadFilter.frequency.value = filter.frequency; // filter frequency in Hz
          biquadFilter.Q.value = filter.Q;
          biquadFilter.gain.value = filter.gain; // filter gain in dB

          previousNode.connect(biquadFilter);
          previousNode = biquadFilter;
          appliedFilters.push(biquadFilter);
        });

        previousNode.connect(audioContext.destination);
      };

      audioCanPlayHandler = ({ detail: { audioSource, audioContext } }) => {
        lastSource = audioSource;
        lastContext = audioContext;
        applyEqualizer(audioSource, audioContext);
      };

      document.addEventListener(
        'peard:audio-can-play',
        audioCanPlayHandler as EventListener,
        { passive: true },
      );
    },
    stop() {
      if (audioCanPlayHandler) {
        document.removeEventListener(
          'peard:audio-can-play',
          audioCanPlayHandler as EventListener,
        );
        audioCanPlayHandler = null;
      }
      appliedFilters.forEach((filter) => filter.disconnect());
      appliedFilters = [];

      if (lastSource && lastContext) {
        try {
          lastSource.connect(lastContext.destination);
        } catch {
          // Ignore
        }
      }
    },
  },
});
