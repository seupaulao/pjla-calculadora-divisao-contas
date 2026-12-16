/**
 * Configuração do AdMob
 * 
 * Para usar IDs reais:
 * 1. Crie um app no Google AdMob: https://admob.google.com
 * 2. Substitua os IDs de teste pelos IDs reais
 * 3. Atualize também no capacitor.config.ts
 */

// IDs de TESTE do Google AdMob (funcionam em modo desenvolvimento)
export const ADMOB_CONFIG = {
  // Banner (topo/rodapé)
  bannerAdId: 'ca-app-pub-3940256099942544/6300978111',
  
  // Vídeo de Recompensa (Interstitial/Reward Video)
  rewardVideoAdId: 'ca-app-pub-3940256099942544/5224354917',
  
  // Seu App ID (será preenchido no capacitor.config.ts)
  appId: '', // Substitua com seu App ID real
};

/**
 * IMPORTANTE - Como obter seus IDs:
 * 
 * 1. Acesse: https://admob.google.com/home
 * 2. Faça login com sua conta Google
 * 3. Crie um novo app (ou use um existente)
 * 4. Crie unidades publicitárias:
 *    - Banner: Anúncios em faixa
 *    - Interstitial/Rewarded: Vídeo recompensado
 * 5. Copie os IDs e substitua aqui
 * 
 * Nota: Os IDs de teste acima funcionam indefinidamente para desenvolvimento.
 * Quando for publicar, use seus IDs reais!
 */
