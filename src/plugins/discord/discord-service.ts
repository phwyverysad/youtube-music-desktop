import { Client as DiscordClient } from '@xhayper/discord-rpc';
import { ActivityType } from 'discord-api-types/v10';
import is from 'electron-is';

import { APPLICATION_NAME, t } from '@/i18n';
import { getSongInfo, type SongInfo } from '@/providers/song-info';
import { LoggerPrefix } from '@/utils';

import { DEFAULT_CLIENT_ID, DEFAULT_YTM_LOGO_URL, TimerKey } from './constants';
import { TimerManager } from './timer-manager';
import {
  buildDiscordButtons,
  formatStateText,
  padHangulFields,
  sanitizeActivityText,
  isSeek,
} from './utils';

import type { DiscordPluginConfig } from './index';
import type { SetActivity } from '@xhayper/discord-rpc/dist/structures/ClientUser';

// Public API definition for the Discord Service
export class DiscordService {
  /**
   * Discord RPC client instance.
   */
  rpc!: DiscordClient;
  /**
   * Indicates if the service is ready to send activity updates.
   */
  ready = false;
  /**
   * Indicates if the service should attempt to reconnect automatically.
   */
  autoReconnect = true;
  /**
   * Cached song information from the last activity update.
   */
  lastSongInfo?: SongInfo;
  /**
   * Timestamp of the last progress update sent to Discord.
   */
  lastProgressUpdate = 0;
  /**
   * Plugin configuration.
   */
  config?: DiscordPluginConfig;
  refreshCallbacks: (() => void)[] = [];
  timerManager = new TimerManager();

  mainWindow: Electron.BrowserWindow;

  /**
   * Initializes the Discord service with configuration and main window reference.
   * Sets up RPC event listeners.
   * @param mainWindow - Electron BrowserWindow instance.
   * @param config - Plugin configuration.
   */
  constructor(
    mainWindow: Electron.BrowserWindow,
    config?: DiscordPluginConfig,
  ) {
    this.config = config;
    this.mainWindow = mainWindow;
    this.autoReconnect = config?.autoReconnect ?? true; // Default autoReconnect to true

    this.initializeRpc();
  }

  private initializeRpc() {
    if (this.rpc) {
      try {
        this.rpc.destroy();
      } catch {
        // ignored
      }
      this.rpc.removeAllListeners();
    }

    const effectiveClientId =
      this.config?.customClientId?.trim() || DEFAULT_CLIENT_ID;

    this.rpc = new DiscordClient({ clientId: effectiveClientId });

    this.rpc.on('connected', () => {
      if (is.dev()) {
        console.log(LoggerPrefix, t('plugins.discord.backend.connected'));
      }
      this.refreshCallbacks.forEach((cb) => cb());
    });

    this.rpc.on('ready', () => {
      this.ready = true;
      const currentSong = this.lastSongInfo ?? getSongInfo();
      if (currentSong && this.config) {
        this.updateActivity(currentSong);
      }
    });

    this.rpc.on('disconnected', () => {
      this.resetInfo();
      if (this.autoReconnect) {
        this.connectRecursive();
      }
    });
  }

  /**
   * Builds the SetActivity payload for Discord Rich Presence.
   * @param songInfo - Current song information.
   * @param config - Plugin configuration.
   * @returns The SetActivity object.
   */
  private buildActivityInfo(
    songInfo: SongInfo,
    config: DiscordPluginConfig,
  ): SetActivity {
    padHangulFields(songInfo);

    const rawDetails = sanitizeActivityText(
      songInfo.alternativeTitle ?? songInfo.title,
    );
    const rawState = formatStateText(songInfo, config.showAlbumInState);

    const details = rawDetails;
    const state = rawState;

    let largeImageText: string | undefined;
    if (songInfo.album && songInfo.album.trim()) {
      largeImageText = sanitizeActivityText(songInfo.album);
    } else if (songInfo.title && songInfo.title.trim()) {
      largeImageText = sanitizeActivityText(songInfo.title);
    }

    const activityInfo: SetActivity = {
      type: config.activityType ?? ActivityType.Listening,
      statusDisplayType: config.statusDisplayType,
      details,
      detailsUrl: songInfo.url ?? undefined,
      state,
      stateUrl: songInfo.artistUrl ?? undefined,
      largeImageKey: songInfo.imageSrc || DEFAULT_YTM_LOGO_URL,
      largeImageText,
      buttons: buildDiscordButtons(config, songInfo),
    };

    if (config.showSmallImage !== false) {
      activityInfo.smallImageKey = DEFAULT_YTM_LOGO_URL;
      activityInfo.smallImageText = APPLICATION_NAME;
    }

    const timeDisplayMode =
      config.timeDisplay ?? (config.hideDurationLeft ? 'none' : 'elapsed');

    if (
      timeDisplayMode !== 'none' &&
      typeof songInfo.elapsedSeconds === 'number'
    ) {
      const elapsedMs = songInfo.elapsedSeconds * 1000;
      const songStartTime = Date.now() - elapsedMs;
      activityInfo.startTimestamp = Math.floor(songStartTime / 1000);

      if (
        timeDisplayMode === 'remaining' &&
        typeof songInfo.songDuration === 'number' &&
        songInfo.songDuration > 0
      ) {
        const durationMs = songInfo.songDuration * 1000;
        const endMs = songStartTime + durationMs;
        activityInfo.endTimestamp = Math.floor(endMs / 1000);
      }
    }

    return activityInfo;
  }

  /**
   * Sets a timer to clear Discord activity if the music is paused for too long,
   * based on the plugin configuration.
   */
  private setActivityTimeout() {
    this.timerManager.clear(TimerKey.ClearActivity); // Clear any existing timeout

    if (
      this.lastSongInfo?.isPaused === true && // Music must be paused
      this.config?.activityTimeoutEnabled && // Timeout must be enabled in config
      this.config?.activityTimeoutTime && // Timeout duration must be set
      this.config.activityTimeoutTime > 0 // Timeout duration must be positive
    ) {
      this.timerManager.set(
        TimerKey.ClearActivity,
        () => {
          this.clearActivity();
        },
        this.config.activityTimeoutTime,
      );
    }
  }

  /**
   * Resets the internal state (except config and mainWindow), clears timers, and logs disconnection.
   */
  private resetInfo() {
    this.ready = false;
    this.lastSongInfo = undefined;
    this.lastProgressUpdate = 0;
    this.timerManager.clearAll();
    if (is.dev()) {
      console.log(LoggerPrefix, t('plugins.discord.backend.disconnected'));
    }
  }

  /**
   * Attempts to connect to Discord RPC after a delay, used for retries.
   * @returns Promise that resolves on successful login or rejects on failure/cancellation.
   */
  private connectWithRetry(): Promise<void> {
    return new Promise((resolve, reject) => {
      this.timerManager.set(
        TimerKey.DiscordConnectRetry,
        () => {
          // Stop retrying if auto-reconnect is disabled or already connected
          if (!this.autoReconnect || this.rpc.isConnected) {
            this.timerManager.clear(TimerKey.DiscordConnectRetry);
            if (this.rpc.isConnected) resolve();
            else
              reject(
                new Error('Auto-reconnect disabled or already connected.'),
              );
            return;
          }

          // Attempt to login
          this.rpc
            .login()
            .then(() => {
              this.timerManager.clear(TimerKey.DiscordConnectRetry); // Success, stop retrying
              resolve();
            })
            .catch(() => {
              this.initializeRpc();
              this.connectRecursive();
            });
        },
        5000, // 5-second delay before retrying
      );
    });
  }

  /**
   * Recursively attempts to connect to Discord RPC if auto-reconnect is enabled and not connected.
   */
  private connectRecursive = () => {
    if (!this.autoReconnect || this.rpc.isConnected) {
      this.timerManager.clear(TimerKey.DiscordConnectRetry);
      return;
    }
    this.connectWithRetry();
  };

  /**
   * Connects to Discord RPC. Shows an error dialog on failure if specified and not auto-reconnecting.
   * @param showErrorDialog - Whether to show an error dialog on initial connection failure.
   */
  connect(showErrorDialog = false): void {
    if (this.rpc.isConnected) {
      if (is.dev()) {
        console.log(
          LoggerPrefix,
          t('plugins.discord.backend.already-connected'),
        );
      }
      return;
    }
    if (!this.config) {
      return;
    }

    this.ready = false;
    this.timerManager.clear(TimerKey.DiscordConnectRetry);

    this.rpc.login().catch(() => {
      this.resetInfo();

      if (this.autoReconnect) {
        // For some reason @xhayper/discord-rpc leaves a dangling listener on connection failure
        // so we destroy and recreate the RPC client before reconnecting.
        this.initializeRpc();
        this.connectRecursive();
      } else if (showErrorDialog && this.mainWindow) {
        // connection failed
      }
    });
  }

  /**
   * Disconnects from Discord RPC, prevents auto-reconnection, and clears timers.
   */
  disconnect(): void {
    this.autoReconnect = false;
    this.timerManager.clear(TimerKey.DiscordConnectRetry);
    this.timerManager.clear(TimerKey.ClearActivity);
    try {
      this.rpc.removeAllListeners();
      this.rpc.destroy();
    } catch {
      // ignored
    }
    this.resetInfo(); // Reset internal state
  }

  /**
   * Updates the Discord Rich Presence based on the current song information.
   * Handles throttling logic to avoid excessive updates.
   * Detects changes in song, pause state, or seeks for immediate updates.
   * @param songInfo - The current song information.
   * @param forceUpdate - When true, forces immediate activity update (e.g. on seek).
   */
  updateActivity(songInfo: SongInfo, forceUpdate: boolean = false): void {
    if (!this.config) return;

    if (!songInfo.title && !songInfo.artist) {
      if (this.lastSongInfo?.videoId) {
        this.clearActivity();
        this.lastSongInfo = undefined;
      }
      return;
    }

    // Cache the latest song info
    this.timerManager.clear(TimerKey.ClearActivity);

    if (!this.rpc || !this.ready) {
      // skip update if not ready
      return;
    }

    // When paused, clear Discord presence or schedule timeout if enabled
    if (songInfo.isPaused) {
      if (!this.config.activityTimeoutEnabled) {
        this.clearActivity();
        this.lastSongInfo = { ...songInfo };
        this.timerManager.clear(TimerKey.ClearActivity);
        return;
      }
      this.setActivityTimeout();
      this.lastSongInfo = { ...songInfo };
      return;
    }

    const now = Date.now();
    const elapsedSeconds = songInfo.elapsedSeconds ?? 0;

    const isFirstUpdate = this.lastSongInfo === undefined;
    const songChanged = songInfo.videoId !== this.lastSongInfo?.videoId;
    const pauseChanged = songInfo.isPaused !== this.lastSongInfo?.isPaused;
    const seeked =
      !isFirstUpdate &&
      !songChanged &&
      !songInfo.isPaused &&
      (forceUpdate ||
        isSeek(
          this.lastSongInfo?.elapsedSeconds ?? 0,
          elapsedSeconds,
          this.lastProgressUpdate,
          now,
        ));

    if (isFirstUpdate || songChanged || pauseChanged || seeked || forceUpdate) {
      this.timerManager.clear(TimerKey.UpdateTimeout);

      const activityInfo = this.buildActivityInfo(songInfo, this.config);
      this.rpc.user
        ?.setActivity(activityInfo)
        .catch((err) =>
          console.error(LoggerPrefix, 'Failed to set activity:', err),
        );

      this.lastSongInfo = { ...songInfo };
      this.lastProgressUpdate = now;

      this.setActivityTimeout();
    } else {
      // Normal playback progress: update local cache without sending redundant RPC packets
      if (this.lastSongInfo) {
        this.lastSongInfo.elapsedSeconds = elapsedSeconds;
      }
    }
  }

  /**
   * Clears the Discord Rich Presence activity.
   */
  clearActivity(): void {
    if (this.rpc.isConnected && this.ready) {
      this.rpc.user?.clearActivity();
    }
    this.lastProgressUpdate = 0;
    this.lastSongInfo = undefined;
    this.timerManager.clear(TimerKey.ClearActivity);
    this.timerManager.clear(TimerKey.UpdateTimeout);
  }

  /**
   * Updates the configuration used by the service and re-evaluates activity/timeouts.
   * @param newConfig - The new plugin configuration.
   */
  onConfigChange(newConfig: DiscordPluginConfig): void {
    const previousClientId =
      this.config?.customClientId?.trim() || DEFAULT_CLIENT_ID;
    const newClientId = newConfig.customClientId?.trim() || DEFAULT_CLIENT_ID;

    this.config = newConfig;
    this.autoReconnect = newConfig.autoReconnect ?? true;

    if (previousClientId !== newClientId) {
      this.disconnect();
      this.initializeRpc();
      if (newConfig.enabled) {
        this.connect(!newConfig.autoReconnect);
      }
      return;
    }

    if (this.ready && this.rpc.isConnected) {
      const currentSong = this.lastSongInfo ?? getSongInfo();
      if (currentSong) {
        this.updateActivity(currentSong);
      }
    }

    this.setActivityTimeout();
  }

  /**
   * Registers a callback function to be called when the RPC connection status changes (connected/disconnected).
   * @param cb - The callback function.
   */
  registerRefreshCallback(cb: () => void): void {
    this.refreshCallbacks.push(cb);
  }

  /**
   * Checks if the Discord RPC client is currently connected and ready.
   * @returns True if connected and ready, false otherwise.
   */
  isConnected(): boolean {
    // Consider both connection and readiness state
    return this.rpc.isConnected && this.ready;
  }

  /**
   * Cleans up resources: disconnects RPC, clears all timers, and clears callbacks.
   * Should be called when the plugin stops or the application quits.
   */
  cleanup(): void {
    this.disconnect();
    this.refreshCallbacks = [];
  }
}
