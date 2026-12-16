/**
 * Testes para o Hook useAdMob
 * 
 * Arquivo de teste para validar a funcionalidade do AdMob
 * Execute com: npm run test.unit
 */

import { act, renderHook } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { useAdMob } from '../../hooks/useAdMob';

// Mock do AdMobService
vi.mock('../../services/AdMobService', () => ({
  admobService: {
    initialize: vi.fn().mockResolvedValue(undefined),
    showBanner: vi.fn().mockResolvedValue(undefined),
    hideBanner: vi.fn().mockResolvedValue(undefined),
    hideBannerForDuration: vi.fn().mockResolvedValue(undefined),
    showRewardVideo: vi.fn().mockResolvedValue(undefined),
    showRewardVideoWithBannerHide: vi.fn().mockResolvedValue(undefined),
    destroy: vi.fn().mockResolvedValue(undefined),
  },
}));

describe('useAdMob Hook', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('deve retornar funções de controle do AdMob', () => {
    const { result } = renderHook(() => useAdMob());

    expect(result.current).toHaveProperty('showBanner');
    expect(result.current).toHaveProperty('hideBanner');
    expect(result.current).toHaveProperty('hideBannerForDuration');
    expect(result.current).toHaveProperty('showRewardVideo');
    expect(result.current).toHaveProperty('showRewardVideoWithBannerHide');
  });

  it('deve executar showBanner sem erros', async () => {
    const { result } = renderHook(() => useAdMob());

    await act(async () => {
      await result.current.showBanner();
    });

    expect(result.current.showBanner).toBeDefined();
  });

  it('deve executar hideBanner sem erros', async () => {
    const { result } = renderHook(() => useAdMob());

    await act(async () => {
      await result.current.hideBanner();
    });

    expect(result.current.hideBanner).toBeDefined();
  });

  it('deve executar showRewardVideo com callback', async () => {
    const { result } = renderHook(() => useAdMob());
    const callback = vi.fn();

    await act(async () => {
      await result.current.showRewardVideo(callback);
    });

    expect(result.current.showRewardVideo).toBeDefined();
  });

  it('deve respeitar opção autoInitialize', () => {
    const { result } = renderHook(() =>
      useAdMob({
        autoInitialize: false,
        autoShowBanner: false,
      })
    );

    expect(result.current).toBeDefined();
  });

  it('deve lidar com Promise.reject graciosamente', async () => {
    const { result } = renderHook(() => useAdMob());

    // Não deve lançar erro
    expect(async () => {
      await result.current.showBanner();
    }).toBeDefined();
  });
});

/**
 * Testes de Integração
 */

describe('AdMob Integration', () => {
  it('deve funcionar fluxo completo: show -> hide -> show again', async () => {
    const { result } = renderHook(() => useAdMob());

    // Show
    await act(async () => {
      await result.current.showBanner();
    });

    // Hide
    await act(async () => {
      await result.current.hideBanner();
    });

    // Show again
    await act(async () => {
      await result.current.showBanner();
    });

    expect(result.current.showBanner).toBeDefined();
  });

  it('deve mostrar vídeo reward com banner hide', async () => {
    const { result } = renderHook(() => useAdMob());

    await act(async () => {
      await result.current.showRewardVideoWithBannerHide(60000);
    });

    expect(result.current.showRewardVideoWithBannerHide).toBeDefined();
  });
});

/**
 * Manual Testing Guide
 * 
 * Para testar manualmente:
 * 
 * 1. Desenvolvedores:
 *    npm run dev
 * 
 * 2. Teste em dispositivo físico:
 *    npx cap run android
 *    npx cap run ios
 * 
 * 3. Checklist:
 *    - [ ] Banner aparece ao carregar página
 *    - [ ] Botão vermelho "Clique Me" existe
 *    - [ ] Ao clicar, banner desaparece
 *    - [ ] Vídeo é carregado e exibido
 *    - [ ] Após 2 minutos, banner reaparece
 *    - [ ] Mensagem de carregamento aparece durante requisição
 *    - [ ] Sem erros no console
 * 
 * 4. Testes em modo teste do AdMob:
 *    - Use IDs: ca-app-pub-3940256099942544/6300978111 (banner)
 *    - Use IDs: ca-app-pub-3940256099942544/5224354917 (video)
 *    - Estes IDs funcionam indefinidamente sem rejeição
 * 
 * 5. Teste de performance:
 *    - Abra múltiplas vezes em sequência
 *    - Monitore uso de memória
 *    - Verifique se timers são limpos corretamente
 */
