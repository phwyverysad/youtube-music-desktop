import { app } from 'electron';

import { registerCallback, SongInfoEvent } from '@/providers/song-info';
import { createBackend } from '@/utils';

import { DiscordService } from './discord-service';

import type { DiscordPluginConfig } from './index';

export let discordService = null as DiscordService | null;

export const backend = createBackend<
  {
    config?: DiscordPluginConfig;
    lastTimeUpdateSent: number;
  },
  DiscordPluginConfig
>({
  lastTimeUpdateSent: 0,

  async start(ctx) {
    // Get initial configuration from the context
    const config = await ctx.getConfig();
    discordService = new DiscordService(ctx.window, config);

    // Always register callback so song changes update whenever Discord is connected
    registerCallback((songInfo, event) => {
      if (!discordService?.isConnected()) return;
      const shouldForce =
        event === SongInfoEvent.Seeked ||
        event === SongInfoEvent.PlayOrPaused ||
        event === SongInfoEvent.VideoSrcChanged;
      discordService?.updateActivity(songInfo, shouldForce);
      this.lastTimeUpdateSent = Date.now();
    });

    if (config.enabled) {
      if (ctx.window.isVisible()) {
        discordService?.connect(!config.autoReconnect);
      } else {
        ctx.window.once('ready-to-show', () => {
          discordService?.connect(!config.autoReconnect);
        });
      }
    }

    ctx.ipc.on('peard:player-api-loaded', () => {
      ctx.ipc.send('peard:setup-time-changed-listener');
    });

    app.on('before-quit', () => {
      discordService?.cleanup();
    });
  },

  stop() {
    discordService?.cleanup();
  },

  onConfigChange(newConfig) {
    discordService?.onConfigChange(newConfig);

    const currentlyConnected = discordService?.isConnected() ?? false;
    if (newConfig.enabled && !currentlyConnected) {
      discordService?.connect(!newConfig.autoReconnect);
    } else if (!newConfig.enabled && currentlyConnected) {
      discordService?.disconnect();
    }
  },
});
