import prompt from 'custom-electron-prompt';
import { ActivityType, StatusDisplayType } from 'discord-api-types/v10';

import { setMenuOptions } from '@/config/plugins';
import { APPLICATION_NAME, t } from '@/i18n';
import { singleton } from '@/providers/decorators';
import promptOptions from '@/providers/prompt-options';

import { discordService } from './main';

import type { DiscordPluginConfig, TimeDisplayType } from './index';
import type { MenuTemplate } from '@/menu';
import type { MenuContext } from '@/types/contexts';

const registerRefreshOnce = singleton((refreshMenu: () => void) => {
  discordService?.registerRefreshCallback(refreshMenu);
});

const DiscordStatusDisplayTypeLabels: Record<StatusDisplayType, string> = {
  [StatusDisplayType.Name]:
    'plugins.discord.menu.set-status-display-type.submenu.application',
  [StatusDisplayType.State]:
    'plugins.discord.menu.set-status-display-type.submenu.artist',
  [StatusDisplayType.Details]:
    'plugins.discord.menu.set-status-display-type.submenu.title',
};

export const onMenu = async ({
  window,
  getConfig,
  setConfig,
  refresh,
}: MenuContext<DiscordPluginConfig>): Promise<MenuTemplate> => {
  const config = await getConfig();
  registerRefreshOnce(refresh);

  const currentTimeDisplay: TimeDisplayType =
    config.timeDisplay ?? (config.hideDurationLeft ? 'none' : 'elapsed');

  const currentActivityType = config.activityType ?? ActivityType.Playing;

  return [
    {
      label: discordService?.isConnected()
        ? t('plugins.discord.menu.connected')
        : t('plugins.discord.menu.disconnected'),
      enabled: !discordService?.isConnected(),
      click: () => discordService?.connect(true),
    },
    {
      label: t('plugins.discord.menu.auto-reconnect'),
      type: 'checkbox',
      checked: config.autoReconnect,
      click(item: Electron.MenuItem) {
        setConfig({
          autoReconnect: item.checked,
        });
      },
    },
    {
      label: t('plugins.discord.menu.activity-type.label'),
      submenu: [
        {
          label: t('plugins.discord.menu.activity-type.submenu.playing'),
          type: 'radio',
          checked: currentActivityType === ActivityType.Playing,
          click() {
            setConfig({
              activityType: ActivityType.Playing,
            });
          },
        },
        {
          label: t('plugins.discord.menu.activity-type.submenu.listening'),
          type: 'radio',
          checked: currentActivityType === ActivityType.Listening,
          click() {
            setConfig({
              activityType: ActivityType.Listening,
            });
          },
        },
      ],
    },
    {
      label: t('plugins.discord.menu.time-display.label'),
      submenu: [
        {
          label: t('plugins.discord.menu.time-display.submenu.elapsed'),
          type: 'radio',
          checked: currentTimeDisplay === 'elapsed',
          click() {
            setConfig({
              timeDisplay: 'elapsed',
              hideDurationLeft: false,
            });
          },
        },
        {
          label: t('plugins.discord.menu.time-display.submenu.remaining'),
          type: 'radio',
          checked: currentTimeDisplay === 'remaining',
          click() {
            setConfig({
              timeDisplay: 'remaining',
              hideDurationLeft: false,
            });
          },
        },
        {
          label: t('plugins.discord.menu.time-display.submenu.none'),
          type: 'radio',
          checked: currentTimeDisplay === 'none',
          click() {
            setConfig({
              timeDisplay: 'none',
              hideDurationLeft: true,
            });
          },
        },
      ],
    },
    {
      label: t('plugins.discord.menu.show-small-image'),
      type: 'checkbox',
      checked: config.showSmallImage !== false,
      click(item: Electron.MenuItem) {
        setConfig({
          showSmallImage: item.checked,
        });
      },
    },
    {
      label: t('plugins.discord.menu.show-album-in-state'),
      type: 'checkbox',
      checked: config.showAlbumInState ?? false,
      click(item: Electron.MenuItem) {
        setConfig({
          showAlbumInState: item.checked,
        });
      },
    },
    {
      label: t('plugins.discord.menu.buttons.label'),
      submenu: [
        {
          label: t('plugins.discord.menu.play-on-application', {
            applicationName: APPLICATION_NAME,
          }),
          type: 'checkbox',
          checked:
            config[
              'playOn\u0059\u006f\u0075\u0054\u0075\u0062\u0065\u004d\u0075\u0073\u0069\u0063'
            ],
          click(item: Electron.MenuItem) {
            setConfig({
              'playOn\u0059\u006f\u0075\u0054\u0075\u0062\u0065\u004d\u0075\u0073\u0069\u0063':
                item.checked,
            });
          },
        },
        {
          label: t('plugins.discord.menu.show-artist-button'),
          type: 'checkbox',
          checked: config.showArtistButton ?? false,
          click(item: Electron.MenuItem) {
            setConfig({
              showArtistButton: item.checked,
            });
          },
        },
        {
          label: t('plugins.discord.menu.show-github-button'),
          type: 'checkbox',
          checked: !config.hideGitHubButton,
          click(item: Electron.MenuItem) {
            setConfig({
              hideGitHubButton: !item.checked,
            });
          },
        },
      ],
    },
    {
      label: t('plugins.discord.menu.set-status-display-type.label'),
      submenu: Object.values(StatusDisplayType)
        .filter(
          (v) => typeof StatusDisplayType[v as StatusDisplayType] !== 'number',
        )
        .map((statusDisplayType) => ({
          label: t(
            DiscordStatusDisplayTypeLabels[
              statusDisplayType as StatusDisplayType
            ],
            {
              applicationName: APPLICATION_NAME,
            },
          ),
          type: 'radio',
          checked: config.statusDisplayType === statusDisplayType,
          click() {
            setConfig({
              statusDisplayType: statusDisplayType as StatusDisplayType,
            });
          },
        })),
    },
    {
      label: t('plugins.discord.menu.clear-activity-after-timeout'),
      type: 'checkbox',
      checked: config.activityTimeoutEnabled,
      click(item: Electron.MenuItem) {
        setConfig({
          activityTimeoutEnabled: item.checked,
        });
      },
    },
    {
      label: t('plugins.discord.menu.set-inactivity-timeout'),
      click: () => setInactivityTimeout(window, config),
    },
    {
      label: t('plugins.discord.menu.set-custom-client-id'),
      click: () => setCustomClientId(window, config, setConfig),
    },
    {
      label: t('plugins.discord.menu.clear-activity'),
      click: () => discordService?.clearActivity(),
    },
  ];
};

async function setInactivityTimeout(
  win: Electron.BrowserWindow,
  options: DiscordPluginConfig,
) {
  const output = await prompt(
    {
      title: t('plugins.discord.prompt.set-inactivity-timeout.title'),
      label: t('plugins.discord.prompt.set-inactivity-timeout.label'),
      value: String(Math.round((options.activityTimeoutTime ?? 0) / 1e3)),
      type: 'counter',
      counterOptions: { minimum: 0, multiFire: true },
      width: 450,
      ...promptOptions(),
    },
    win,
  );

  if (output) {
    options.activityTimeoutTime = Math.round(~~output * 1e3);
    setMenuOptions('discord', options);
  }
}

async function setCustomClientId(
  win: Electron.BrowserWindow,
  options: DiscordPluginConfig,
  setConfig: (conf: Partial<DiscordPluginConfig>) => void,
) {
  const output = await prompt(
    {
      title: t('plugins.discord.prompt.set-custom-client-id.title'),
      label: t('plugins.discord.prompt.set-custom-client-id.label'),
      value: options.customClientId ?? '',
      type: 'input',
      width: 450,
      ...promptOptions(),
    },
    win,
  );

  if (output !== null) {
    setConfig({
      customClientId: output.trim(),
    });
  }
}
