/**
 * Hook customizado para gerenciar AdMob
 * 
 * Facilita o uso do AdMob em componentes React com gerenciamento
 * automático de ciclo de vida.
 */

import { useEffect, useCallback } from 'react';
import { admobService } from '../services/AdMobService';

interface UseAdMobOptions {
  autoInitialize?: boolean;
  autoShowBanner?: boolean;
}

export const useAdMob = (options: UseAdMobOptions = {}) => {
  const { autoInitialize = true, autoShowBanner = true } = options;

  useEffect(() => {
    const initializeAdMob = async () => {
      try {
        if (autoInitialize) {
          await admobService.initialize();
          if (autoShowBanner) {
            await admobService.showBanner();
          }
        }
      } catch (error) {
        console.error('Erro ao inicializar AdMob no hook:', error);
      }
    };

    initializeAdMob();

    // Cleanup ao desmontar o componente
    return () => {
      admobService.destroy().catch((error) => {
        console.error('Erro ao fazer cleanup do AdMob no hook:', error);
      });
    };
  }, [autoInitialize, autoShowBanner]);

  const showBanner = useCallback(async () => {
    try {
      await admobService.showBanner();
    } catch (error) {
      console.error('Erro ao exibir banner:', error);
      throw error;
    }
  }, []);

  const hideBanner = useCallback(async () => {
    try {
      await admobService.hideBanner();
    } catch (error) {
      console.error('Erro ao ocultar banner:', error);
      throw error;
    }
  }, []);

  const hideBannerForDuration = useCallback(
    async (durationMs: number = 120000) => {
      try {
        await admobService.hideBannerForDuration(durationMs);
      } catch (error) {
        console.error('Erro ao ocultar banner por duração:', error);
        throw error;
      }
    },
    []
  );

  const showRewardVideo = useCallback(async (onComplete?: () => void) => {
    try {
      await admobService.showRewardVideo(onComplete);
    } catch (error) {
      console.error('Erro ao exibir vídeo de recompensa:', error);
      throw error;
    }
  }, []);

  const showRewardVideoWithBannerHide = useCallback(
    async (bannerHideDurationMs: number = 120000) => {
      try {
        await admobService.showRewardVideoWithBannerHide(bannerHideDurationMs);
      } catch (error) {
        console.error('Erro ao exibir vídeo com ocultação de banner:', error);
        throw error;
      }
    },
    []
  );

  return {
    showBanner,
    hideBanner,
    hideBannerForDuration,
    showRewardVideo,
    showRewardVideoWithBannerHide,
  };
};
