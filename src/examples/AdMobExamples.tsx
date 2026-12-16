/**
 * Exemplo de como usar o AdMob em diferentes componentes
 * 
 * Este arquivo mostra as diferentes formas de integrar AdMob
 * no seu app Ionic React.
 */

import { IonButton } from '@ionic/react';
import { useAdMob } from '../hooks/useAdMob';

/**
 * Exemplo 1: Componente básico com hook useAdMob
 */
export const BasicExample: React.FC = () => {
  const { showRewardVideo } = useAdMob();

  const handleShow = async () => {
    await showRewardVideo();
  };

  return <IonButton onClick={handleShow}>Mostrar Vídeo</IonButton>;
};

/**
 * Exemplo 2: Usar o serviço direto
 */
import { admobService } from '../services/AdMobService';

export const DirectServiceExample: React.FC = () => {
  const handleShow = async () => {
    try {
      await admobService.initialize();
      await admobService.showBanner();
      // ... usar outras funções do serviço
    } catch (error) {
      console.error('Erro:', error);
    }
  };

  return <IonButton onClick={handleShow}>Usar Serviço Direto</IonButton>;
};

/**
 * Exemplo 3: Componente sem inicializar automaticamente
 */
export const ManualInitExample: React.FC = () => {
  const { showBanner, hideBanner } = useAdMob({
    autoInitialize: false,
    autoShowBanner: false,
  });

  const handleShowBanner = async () => {
    await showBanner();
  };

  const handleHideBanner = async () => {
    await hideBanner();
  };

  return (
    <>
      <IonButton onClick={handleShowBanner}>Mostrar Banner</IonButton>
      <IonButton onClick={handleHideBanner}>Ocultar Banner</IonButton>
    </>
  );
};

/**
 * Exemplo 4: Usar todas as funcionalidades
 */
export const FullFeaturedExample: React.FC = () => {
  const {
    showBanner,
    hideBanner,
    hideBannerForDuration,
    showRewardVideo,
    showRewardVideoWithBannerHide,
  } = useAdMob();

  return (
    <>
      <IonButton onClick={showBanner}>Mostrar Banner</IonButton>
      <IonButton onClick={hideBanner}>Ocultar Banner</IonButton>
      <IonButton onClick={() => hideBannerForDuration(60000)}>
        Ocultar por 1 min
      </IonButton>
      <IonButton onClick={() => showRewardVideo()}>
        Mostrar Vídeo
      </IonButton>
      <IonButton onClick={() => showRewardVideoWithBannerHide()}>
        Vídeo + Ocultar Banner
      </IonButton>
    </>
  );
};
