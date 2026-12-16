/**
 * Serviço de Gerenciamento do AdMob
 * 
 * Este serviço centraliza toda a lógica relacionada ao AdMob,
 * facilitando manutenção e reutilização em diferentes componentes.
 */

import { AdMob } from '@capacitor-community/admob';
import { ADMOB_CONFIG } from '../config/admobConfig';

class AdMobService {
  private bannerTimeout: NodeJS.Timeout | null = null;
  private isInitialized = false;

  /**
   * Inicializa o AdMob
   */
  async initialize(): Promise<void> {
    if (this.isInitialized) {
      console.log('AdMob já foi inicializado');
      return;
    }

    try {
      await AdMob.initialize({
        requestIdFactory: () => '1',
      });
      this.isInitialized = true;
      console.log('AdMob inicializado com sucesso');
    } catch (error) {
      console.error('Erro ao inicializar AdMob:', error);
      throw error;
    }
  }

  /**
   * Exibe o banner no rodapé
   */
  async showBanner(): Promise<void> {
    if (!this.isInitialized) {
      await this.initialize();
    }

    try {
      // Limpar timeout anterior se existir
      if (this.bannerTimeout) {
        clearTimeout(this.bannerTimeout);
        this.bannerTimeout = null;
      }

      await AdMob.showBanner({
        adId: ADMOB_CONFIG.bannerAdId,
        adSize: 'ADAPTIVE_BANNER',
        position: 'BOTTOM',
      });
      console.log('Banner exibido com sucesso');
    } catch (error) {
      console.error('Erro ao exibir banner:', error);
      throw error;
    }
  }

  /**
   * Oculta o banner
   */
  async hideBanner(): Promise<void> {
    try {
      await AdMob.hideBanner();
      console.log('Banner ocultado com sucesso');
    } catch (error) {
      console.error('Erro ao ocultar banner:', error);
      throw error;
    }
  }

  /**
   * Oculta o banner por um período determinado
   * @param durationMs Duração em milissegundos (padrão: 2 minutos)
   */
  async hideBannerForDuration(durationMs: number = 120000): Promise<void> {
    try {
      await this.hideBanner();

      // Limpar timeout anterior se existir
      if (this.bannerTimeout) {
        clearTimeout(this.bannerTimeout);
      }

      // Agendar reaparição do banner
      this.bannerTimeout = setTimeout(() => {
        this.showBanner().catch((error) => {
          console.error('Erro ao reexibir banner:', error);
        });
      }, durationMs);

      console.log(`Banner ocultado por ${durationMs}ms`);
    } catch (error) {
      console.error('Erro ao ocultar banner por duração:', error);
      throw error;
    }
  }

  /**
   * Carrega e exibe um vídeo de recompensa
   * @param onComplete Callback executado ao concluir
   */
  async showRewardVideo(onComplete?: () => void): Promise<void> {
    if (!this.isInitialized) {
      await this.initialize();
    }

    try {
      // Preparar o anúncio intersticial (vídeo)
      await AdMob.prepareInterstitial({
        adId: ADMOB_CONFIG.rewardVideoAdId,
      });
      console.log('Vídeo preparado com sucesso');

      // Exibir o vídeo
      await AdMob.showInterstitial();
      console.log('Vídeo exibido com sucesso');

      // Executar callback se fornecido
      if (onComplete) {
        onComplete();
      }
    } catch (error) {
      console.error('Erro ao exibir vídeo de recompensa:', error);
      throw error;
    }
  }

  /**
   * Exibe um vídeo de recompensa e oculta o banner
   * @param bannerHideDurationMs Duração para ocultar o banner (padrão: 2 minutos)
   */
  async showRewardVideoWithBannerHide(
    bannerHideDurationMs: number = 120000
  ): Promise<void> {
    try {
      // Ocultar banner por duração determinada
      await this.hideBannerForDuration(bannerHideDurationMs);

      // Mostrar vídeo de recompensa
      await this.showRewardVideo();
    } catch (error) {
      console.error('Erro ao exibir vídeo com ocultação de banner:', error);
      throw error;
    }
  }

  /**
   * Remove o timer pendente e garante que o banner está visível
   */
  cleanupAndShow(): void {
    if (this.bannerTimeout) {
      clearTimeout(this.bannerTimeout);
      this.bannerTimeout = null;
    }
    this.showBanner().catch((error) => {
      console.error('Erro ao limpar e exibir banner:', error);
    });
  }

  /**
   * Destroi o serviço (cleanup)
   */
  async destroy(): Promise<void> {
    if (this.bannerTimeout) {
      clearTimeout(this.bannerTimeout);
      this.bannerTimeout = null;
    }
    try {
      await this.hideBanner();
    } catch (error) {
      console.error('Erro ao destruir serviço AdMob:', error);
    }
  }
}

// Exportar instância singleton
export const admobService = new AdMobService();
