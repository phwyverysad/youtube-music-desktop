import { APPLICATION_NAME } from '@/i18n';

import { HANGUL_FILLER } from './constants';

import type { DiscordPluginConfig } from './index';
import type { SongInfo } from '@/providers/song-info';
import type { GatewayActivityButton } from 'discord-api-types/v10';

/**
 * Formats a duration in seconds into MM:SS string.
 * @param seconds - Number of seconds.
 * @returns Formatted time string (e.g. "01:23").
 */
export const formatTime = (seconds: number | undefined): string => {
  if (typeof seconds !== 'number' || Number.isNaN(seconds) || seconds < 0) {
    return '00:00';
  }
  const mins = Math.floor(seconds / 60);
  const secs = Math.floor(seconds % 60);
  const formattedMins = mins < 10 ? `0${mins}` : `${mins}`;
  const formattedSecs = secs < 10 ? `0${secs}` : `${secs}`;
  return `${formattedMins}:${formattedSecs}`;
};

/**
 * Truncates a string to a specified length, adding ellipsis if truncated.
 * @param str - The string to truncate.
 * @param length - The maximum allowed length.
 * @returns The truncated string.
 */
export const truncateString = (str: string, length: number): string => {
  if (str.length > length) {
    return `${str.substring(0, length - 3)}...`;
  }
  return str;
};

/**
 * Sanitizes a string for Discord Rich Presence activity, ensuring it meets length requirements.
 * @param input - The string to sanitize.
 * @param fallback - A fallback string to use if the input is empty or whitespace. Defaults to 'undefined'.
 * @returns The sanitized string, compliant with Discord's requirements.
 */
export function sanitizeActivityText(
  input: string | undefined,
  fallback: string = 'undefined',
): string {
  const text = input && input.trim() ? input.trim() : fallback.trim();
  let safeString = truncateString(text, 128);

  if (safeString.length === 0) {
    return fallback;
  }

  if (safeString.length < 2) {
    safeString = safeString.padEnd(2, '⠀'); // change if necessary
  }

  return safeString;
}

/**
 * Formats the state text (Line 2 in Discord Presence), optionally appending album info.
 * @param songInfo - The song information.
 * @param showAlbumInState - Whether to include the album title.
 * @returns The formatted and sanitized state string.
 */
export const formatStateText = (
  songInfo: SongInfo,
  showAlbumInState?: boolean,
): string => {
  const artist = songInfo.tags?.at(0) ?? songInfo.artist;
  if (showAlbumInState && songInfo.album && songInfo.album.trim()) {
    return sanitizeActivityText(`${artist} • ${songInfo.album}`);
  }
  return sanitizeActivityText(artist);
};

/**
 * Builds the array of buttons for the Discord Rich Presence activity (max 2 buttons).
 * @param config - The plugin configuration.
 * @param songInfo - The current song information.
 * @returns An array of buttons or undefined if no buttons are configured.
 */
export const buildDiscordButtons = (
  config: DiscordPluginConfig,
  songInfo: SongInfo,
): GatewayActivityButton[] | undefined => {
  const buttons: GatewayActivityButton[] = [];

  // Button 1: Play on YouTube Music
  if (
    config[
      'playOn\u0059\u006f\u0075\u0054\u0075\u0062\u0065\u004d\u0075\u0073\u0069\u0063'
    ] &&
    songInfo.url
  ) {
    buttons.push({
      label: `Play on ${APPLICATION_NAME}`,
      url: songInfo.url,
    });
  }

  // Button 2: Artist Link or GitHub Link
  if (config.showArtistButton && songInfo.artistUrl) {
    buttons.push({
      label: 'Artist Channel',
      url: songInfo.artistUrl,
    });
  } else if (!config.hideGitHubButton) {
    buttons.push({
      label: 'View App On GitHub',
      url: 'https://github.com/pear-devs/pear-desktop',
    });
  }

  const validButtons = buttons.slice(0, 2);
  return validButtons.length ? validButtons : undefined;
};

/**
 * Pads Hangul fields (title, artist, album) in SongInfo if they are less than 2 characters long.
 * Discord requires fields to be at least 2 characters.
 * @param songInfo - The song information object (will be mutated).
 */
export const padHangulFields = (songInfo: SongInfo): void => {
  (['title', 'artist', 'album'] as const).forEach((key) => {
    const value = songInfo[key];
    if (typeof value === 'string' && value.length > 0 && value.length < 2) {
      songInfo[key] = value + HANGUL_FILLER.repeat(2 - value.length);
    }
  });
};

/**
 * Checks if the difference between actual elapsed time and expected elapsed time indicates a seek operation.
 * @param oldSeconds - The previous elapsed time in seconds.
 * @param newSeconds - The current elapsed time in seconds.
 * @param lastUpdateTime - The timestamp of the last activity update in milliseconds.
 * @param currentTime - The current timestamp in milliseconds (defaults to Date.now()).
 * @returns True if the time difference suggests a seek, false otherwise.
 */
export const isSeek = (
  oldSeconds: number,
  newSeconds: number,
  lastUpdateTime?: number,
  currentTime: number = Date.now(),
): boolean => {
  if (typeof lastUpdateTime !== 'number' || lastUpdateTime === 0) {
    return Math.abs(newSeconds - oldSeconds) > 2;
  }

  const elapsedSinceLastUpdate = Math.max(
    0,
    Math.round((currentTime - lastUpdateTime) / 1000),
  );
  const expectedSeconds = oldSeconds + elapsedSinceLastUpdate;

  return Math.abs(newSeconds - expectedSeconds) > 2;
};
