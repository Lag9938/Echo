import { useEffect } from 'react'

/**
 * Libera a memória da tela quando o Echo está fora de vista (bandeja, minimizado ou coberto por um jogo).
 *
 * A janela é criada com backgroundThrottling desligado porque a chamada precisa continuar viva, e com isso o
 * Chromium nunca a considera escondida: mantém imagens decodificadas e camadas desenhadas na bandeja. Medido:
 * a tela caía de ~108 MB para ~60 MB quando marcada como escondida. Por isso só liberamos quando não há
 * chamada nem transmissão (`busy` falso); com alguma, tudo fica como antes.
 */
export function useEchoBackgroundRelease(busy: boolean) {
  useEffect(() => {
    window.electronAPI?.setBackgroundRelease?.(!busy)?.catch((error) => {
      console.warn('[Segundo plano] Não foi possível ajustar o uso de memória:', error)
    })
  }, [busy])
}
