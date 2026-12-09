import type { ReactNode } from 'react'
import { DecoratedAvatar } from '../DecoratedAvatar'
import { ProfileEffect } from '../ProfileEffect'
import { nameFontStyle } from '../../lib/nameFonts'

export interface ShopLookSlot {
  kind: 'decoration' | 'font' | 'color' | 'effect' | 'finish'
  /** Id do que está em uso; sem `name` o espaço fica vazio */
  id: string
  name?: string
  onOpen: () => void
  /** Presente quando dá para tirar */
  onRemove?: () => void
}

const SLOT_LABEL: Record<ShopLookSlot['kind'], string> = { decoration: 'Moldura', font: 'Fonte', color: 'Cor', effect: 'Efeito', finish: 'Cartão' }

interface ShopLookPanelProps {
  displayName: string
  avatarUrl?: string | null
  decorationId: string
  nameEffectId?: string
  nameFontId?: string
  profileEffectId?: string
  cardFinishId?: string
  clanTag?: string
  clanTagColor?: string
  bio?: string
  bannerCustom?: string
  slots: ShopLookSlot[]
  /** Bilhete do item selecionado na página */
  selection?: ReactNode
}

/**
 * "Seu visual": a foto colada na página do álbum. O item selecionado é aplicado aqui antes de equipar
 * (decoração, fonte, cor do nome, efeito de perfil e acabamento), com os espaços do que está em uso logo abaixo.
 */
export function ShopLookPanel({
  displayName,
  avatarUrl,
  decorationId,
  nameEffectId,
  nameFontId,
  profileEffectId,
  cardFinishId,
  clanTag,
  clanTagColor,
  bio,
  bannerCustom,
  slots,
  selection
}: ShopLookPanelProps) {
  const effectClass = nameEffectId && nameEffectId !== 'none' ? `name-effect-${nameEffectId}` : ''
  const finishClass = cardFinishId && cardFinishId !== 'none' ? `preview-${cardFinishId}` : ''
  const slotArt = (slot: ShopLookSlot) => {
    if (slot.kind === 'decoration') return <DecoratedAvatar avatarUrl={avatarUrl} displayName={displayName} decorationId={slot.id} size={44} />
    if (slot.kind === 'font') return <span className="alb-slot-text" style={nameFontStyle(slot.id)}>{displayName}</span>
    if (slot.kind === 'color') return <span className={`alb-slot-text name-effect-${slot.id}`}>{displayName}</span>
    if (slot.kind === 'effect') return <span className="alb-mini-card"><ProfileEffect effectId={slot.id} /></span>
    return <span className={`alb-slot-finish preview-${slot.id}`} />
  }
  return (
    <aside className="alb-look" aria-label="Seu visual">
      <div className="alb-polaroid">
        <div className={`alb-stage ${finishClass}`}>
          {profileEffectId && profileEffectId !== 'none' && (
            <ProfileEffect effectId={profileEffectId} />
          )}
          {bannerCustom && <div className="alb-stage-banner" style={{ backgroundImage: `url(${bannerCustom})` }} />}
          <div className="alb-stage-avatar">
            <DecoratedAvatar avatarUrl={avatarUrl} displayName={displayName} decorationId={decorationId} size={84} status="online" />
          </div>
          <span className="alb-stage-name">
            {clanTag && <span className="alb-stage-clan" style={{ color: clanTagColor }}>[{clanTag.toUpperCase()}]</span>}
            <span className={effectClass} style={{ display: 'inline-block', ...nameFontStyle(nameFontId) }}>{displayName}</span>
          </span>
          {bio && <span className="alb-stage-bio">{bio}</span>}
        </div>
        <div className="alb-polaroid-caption">Como as outras pessoas veem</div>
      </div>

      {selection}

      <div className="alb-equipped">
        <h2>No seu perfil</h2>
        <div className="alb-slots">
          {slots.map((slot) => {
            const label = SLOT_LABEL[slot.kind]
            return (
              <div className={`alb-slot ${slot.name ? 'filled' : 'empty'}`} key={slot.kind}>
                <button type="button" className="alb-slot-box" onClick={slot.onOpen} aria-label={`Trocar ${label.toLowerCase()}`} title={slot.name ? `${slot.name} (trocar)` : `Escolher ${label.toLowerCase()}`}>
                  <span className="alb-slot-art" aria-hidden="true">{slot.name ? slotArt(slot) : '+'}</span>
                </button>
                {slot.onRemove && <button type="button" className="alb-slot-remove" onClick={slot.onRemove} aria-label={`Tirar ${label.toLowerCase()}`} title="Tirar">×</button>}
                <b>{label}</b>
                <span>{slot.name || 'vazio'}</span>
              </div>
            )
          })}
        </div>
      </div>
    </aside>
  )
}
