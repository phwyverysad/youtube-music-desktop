import { createRenderer } from '@/utils';

import type { CustomOutputPluginConfig } from './index';
import type { RendererContext } from '@/types/contexts';
import type { MusicPlayer } from '@/types/music-player';

const updateDeviceList = async (
  context: RendererContext<CustomOutputPluginConfig>,
) => {
  const newDevices: Record<string, string> = {};
  const devices = await navigator.mediaDevices
    .enumerateDevices()
    .then((devices) =>
      devices.filter((device) => device.kind === 'audiooutput'),
    );
  for (const device of devices) {
    newDevices[device.deviceId] = device.label;
  }
  const options = await context.getConfig();
  options.devices = newDevices;
  context.setConfig(options);
};

const updateSinkId = async (
  audioContext?: AudioContext & {
    setSinkId?: (sinkId: string) => Promise<void>;
  },
  sinkId?: string,
) => {
  if (!audioContext || !sinkId) return;
  if (!('setSinkId' in audioContext)) return;

  if (typeof audioContext.setSinkId === 'function') {
    await audioContext.setSinkId(sinkId);
  }
};

export const renderer = createRenderer<
  {
    options?: CustomOutputPluginConfig;
    audioContext?: AudioContext;
    boundAudioCanPlayHandler?: ((event: Event) => void) | null;
    audioCanPlayHandler: (event: CustomEvent<{ audioContext: AudioContext }>) => Promise<void>;
  },
  CustomOutputPluginConfig
>({
  boundAudioCanPlayHandler: null,
  async audioCanPlayHandler({ detail: { audioContext } }) {
    this.audioContext = audioContext;
    if (this.options?.output) {
      await updateSinkId(audioContext, this.options.output);
    }
  },

  async onPlayerApiReady(_: MusicPlayer, context) {
    this.options = await context.getConfig();
    try {
      await navigator.mediaDevices.getUserMedia({ audio: true, video: false });
    } catch {
      // Ignore if user denies or permission not granted
    }
    navigator.mediaDevices.ondevicechange = async () =>
      await updateDeviceList(context);

    this.boundAudioCanPlayHandler = (e: Event) => {
      this.audioCanPlayHandler(e as CustomEvent<{ audioContext: AudioContext }>);
    };

    document.addEventListener(
      'peard:audio-can-play',
      this.boundAudioCanPlayHandler,
      {
        once: true,
        passive: true,
      },
    );
    await updateDeviceList(context);
  },

  stop() {
    if (this.boundAudioCanPlayHandler) {
      document.removeEventListener(
        'peard:audio-can-play',
        this.boundAudioCanPlayHandler,
      );
      this.boundAudioCanPlayHandler = null;
    }
    navigator.mediaDevices.ondevicechange = null;
  },

  async onConfigChange(config) {
    this.options = config;
    await updateSinkId(this.audioContext, config.output);
  },
});
