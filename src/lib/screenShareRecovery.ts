// Recupera a resolução de uma transmissão que ficou presa em baixa qualidade.
//
// Quando a rede ou o computador apertam, o WebRTC reduz a resolução para manter os quadros (é o esperado).
// O problema é a volta: ele nem sempre sobe de novo, mesmo com banda sobrando. Medido no Electron 44 com
// H.264: depois de 30 s de aperto, a imagem ficou 90 s em 320x180 com o limite já devolvido. Trocar a
// preferência de degradação de/para "balanced" faz o WebRTC descartar as reduções acumuladas, e a resolução
// volta na hora; se o aperto continuar, ele só reduz de novo.

/** Quanto tempo a resolução precisa ficar reduzida antes da primeira tentativa */
export const FIRST_RETRY_MS = 6_000
/** Teto do intervalo entre tentativas, para quando o aperto é permanente */
export const MAX_RETRY_MS = 48_000
/** Com o computador no limite, tentar cedo só causa engasgo: o intervalo nunca fica abaixo disto */
export const CPU_RETRY_MS = 20_000
/** Tempo entre as duas trocas de preferência */
const SWITCH_GAP_MS = 300

export interface RecoverySample {
  now: number
  /** Altura que está sendo enviada */
  sentHeight: number
  /** Altura que a captura entrega */
  sourceHeight: number
  /** Banda de envio estimada pelo WebRTC, em bits por segundo (null = não informada) */
  availableBitrate: number | null
  /** Teto configurado para a transmissão, em bits por segundo */
  maxBitrate: number | null
  /** O WebRTC diz que a redução é por falta de processador ou placa de vídeo */
  cpuLimited?: boolean
}

/**
 * Decide quando tentar recuperar. Só tenta com a resolução reduzida por um tempo seguido e com banda para
 * aproveitar (metade do teto ou mais); a cada tentativa o intervalo dobra, até a resolução cheia voltar.
 * Quando a banda faltou e voltou, a situação mudou: o intervalo recomeça do início.
 */
export function createResolutionRecovery() {
  let reducedSince: number | null = null
  let wait = FIRST_RETRY_MS

  return {
    shouldReset({ now, sentHeight, sourceHeight, availableBitrate, maxBitrate, cpuLimited }: RecoverySample): boolean {
      if (sentHeight <= 0 || sourceHeight <= 0) return false
      if (sentHeight >= sourceHeight * 0.9) {
        reducedSince = null
        wait = FIRST_RETRY_MS
        return false
      }
      if (availableBitrate !== null && maxBitrate && availableBitrate < maxBitrate * 0.5) {
        reducedSince = null
        wait = FIRST_RETRY_MS
        return false
      }
      if (reducedSince === null) reducedSince = now
      if (now - reducedSince < (cpuLimited ? Math.max(wait, CPU_RETRY_MS) : wait)) return false
      reducedSince = now
      wait = Math.min(wait * 2, MAX_RETRY_MS)
      return true
    }
  }
}

/** Banda de envio estimada, lida do par de candidatos em uso */
export function availableOutgoingBitrate(report: { forEach: (callback: (stat: any) => void) => void } | null | undefined): number | null {
  let value: number | null = null
  report?.forEach((stat) => {
    if (stat.type === 'candidate-pair' && stat.nominated && typeof stat.availableOutgoingBitrate === 'number') {
      value = stat.availableOutgoingBitrate
    }
  })
  return value
}

/** Faz o WebRTC esquecer as reduções de resolução e volta à preferência que estava em uso */
export async function resetResolutionAdaptation(sender: RTCRtpSender): Promise<void> {
  const apply = async (preference: RTCDegradationPreference) => {
    const params = sender.getParameters()
    params.degradationPreference = preference
    await sender.setParameters(params)
  }
  const current: RTCDegradationPreference = (sender.getParameters() as any).degradationPreference || 'maintain-framerate'
  await apply(current === 'balanced' ? 'maintain-framerate' : 'balanced')
  await new Promise((resolve) => setTimeout(resolve, SWITCH_GAP_MS))
  await apply(current)
}
