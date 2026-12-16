/**
 * Tipos TypeScript para AdMob
 * 
 * Definições de tipos para melhor suporte ao desenvolvimento
 */

export interface AdMobBannerOptions {
  adId: string;
  adSize: 'BANNER' | 'ADAPTIVE_BANNER' | 'LARGE_BANNER';
  position: 'BOTTOM' | 'TOP';
}

export interface AdMobInterstitialOptions {
  adId: string;
}

export interface AdMobConfig {
  bannerAdId: string;
  rewardVideoAdId: string;
  appId?: string;
}

export interface AdMobHookOptions {
  autoInitialize?: boolean;
  autoShowBanner?: boolean;
}

export interface AdMobHookReturn {
  showBanner: () => Promise<void>;
  hideBanner: () => Promise<void>;
  hideBannerForDuration: (durationMs?: number) => Promise<void>;
  showRewardVideo: (onComplete?: () => void) => Promise<void>;
  showRewardVideoWithBannerHide: (bannerHideDurationMs?: number) => Promise<void>;
}
