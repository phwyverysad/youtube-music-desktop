let adObserver: MutationObserver | null = null;
let adInterval: NodeJS.Timeout | null = null;

const skipSelectors = [
  '.ytp-ad-skip-button',
  '.ytp-ad-skip-button-modern',
  '.ytp-ad-skip-button-slot',
  'button.ytp-skip-ad-button',
  '.ytp-ad-overlay-close-button',
  'tp-yt-paper-button.ytmusic-mealbar-promo-renderer#dismiss-button',
];

const checkAndSkipAds = () => {
  // 1. Click any available skip buttons
  for (const selector of skipSelectors) {
    const buttons = document.querySelectorAll<HTMLElement>(selector);
    for (const btn of buttons) {
      try {
        btn.click();
      } catch {
        // ignored
      }
    }
  }

  // 2. Detect if video player is currently playing an ad
  const moviePlayer = document.querySelector<HTMLElement>('#movie_player');
  const isAdShowing =
    moviePlayer?.classList.contains('ad-showing') ||
    moviePlayer?.classList.contains('ad-interrupting') ||
    Boolean(document.querySelector('.video-ads > .ytp-ad-player-overlay'));

  if (isAdShowing) {
    const video = document.querySelector<HTMLVideoElement>('video');
    if (video) {
      video.muted = true;
      if (
        !isNaN(video.duration) &&
        isFinite(video.duration) &&
        video.duration > 0
      ) {
        video.currentTime = video.duration;
      }
      video.playbackRate = 16.0;
    }
  }
};

export const startAdSkipper = () => {
  stopAdSkipper();

  // Polling check every 500ms as fallback
  adInterval = setInterval(checkAndSkipAds, 500);

  // Fast reactive check via MutationObserver
  const target = document.body;
  adObserver = new MutationObserver(() => {
    checkAndSkipAds();
  });

  adObserver.observe(target, {
    childList: true,
    subtree: true,
    attributes: true,
    attributeFilter: ['class', 'style'],
  });
};

export const stopAdSkipper = () => {
  if (adInterval) {
    clearInterval(adInterval);
    adInterval = null;
  }
  if (adObserver) {
    adObserver.disconnect();
    adObserver = null;
  }
};
