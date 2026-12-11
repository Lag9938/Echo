// Supressão de ruído por IA do microfone.
//
// Usa o GTCRN, um modelo mais novo que o RNNoise. Medido com voz misturada a ruído (Electron 44, 48 kHz),
// nível do ruído que sobra quando a pessoa está calada / qualidade da voz (SI-SDR, maior é melhor):
//   vento:      RNNoise -46 dB / 2,6 dB   GTCRN -60 dB / 6,3 dB
//   ventilador: RNNoise -69 dB / 5,5 dB   GTCRN -74 dB / 8,3 dB
//   teclado:    RNNoise -41 dB / 5,6 dB   GTCRN -82 dB / 9,2 dB
// Custa cerca de 3,5% de um núcleo (o RNNoise, 1,3%) e 12 ms a mais de atraso. Se o GTCRN não carregar, vale o
// RNNoise; se nenhum carregar, quem chama liga a supressão do navegador.
import { GtcrnWorkletNode, RnnoiseWorkletNode, loadGtcrn, loadRnnoise } from '@sapphi-red/web-noise-suppressor'
import gtcrnWorkletPath from '@sapphi-red/web-noise-suppressor/gtcrnWorklet.js?url'
import gtcrnWasmPath from '@sapphi-red/web-noise-suppressor/gtcrn.wasm?url'
import rnnoiseWorkletPath from '@sapphi-red/web-noise-suppressor/rnnoiseWorklet.js?url'
import rnnoiseWasmPath from '@sapphi-red/web-noise-suppressor/rnnoise.wasm?url'
import rnnoiseSimdWasmPath from '@sapphi-red/web-noise-suppressor/rnnoise_simd.wasm?url'

export interface AiDenoiseNode extends AudioWorkletNode {
  destroy(): void
}

let gtcrnBinary: Promise<ArrayBuffer> | null = null
let rnnoiseBinary: Promise<ArrayBuffer> | null = null

async function createGtcrn(ctx: AudioContext): Promise<AiDenoiseNode> {
  gtcrnBinary ??= loadGtcrn({ url: gtcrnWasmPath })
  const wasmBinary = await gtcrnBinary.catch((err) => { gtcrnBinary = null; throw err })
  await ctx.audioWorklet.addModule(gtcrnWorkletPath)
  return new GtcrnWorkletNode(ctx, { wasmBinary, maxChannels: 1 })
}

async function createRnnoise(ctx: AudioContext): Promise<AiDenoiseNode> {
  rnnoiseBinary ??= loadRnnoise({ url: rnnoiseWasmPath, simdUrl: rnnoiseSimdWasmPath })
  const wasmBinary = await rnnoiseBinary.catch((err) => { rnnoiseBinary = null; throw err })
  await ctx.audioWorklet.addModule(rnnoiseWorkletPath)
  return new RnnoiseWorkletNode(ctx, { wasmBinary, maxChannels: 1 })
}

/** O melhor filtro que carregar neste contexto de áudio (48 kHz), ou null */
export async function createAiDenoiseNode(ctx: AudioContext): Promise<AiDenoiseNode | null> {
  try {
    return await createGtcrn(ctx)
  } catch (err) {
    console.warn('[IA de ruído] GTCRN não carregou, usando RNNoise:', err)
  }
  try {
    return await createRnnoise(ctx)
  } catch (err) {
    console.warn('[IA de ruído] RNNoise também não carregou:', err)
    return null
  }
}
