import { useState, useEffect, useMemo, type ReactNode } from 'react'
import {
  AVATAR_DECORATIONS,
  PROFILE_EFFECTS,
  CARD_FINISHES,
  NAME_EFFECTS,
  getUserInventory,
  hasUserAcquired,
  type UserInventory
} from '../lib/cosmeticsData'
import { NAME_FONTS, getNameFont, nameFontStyle } from '../lib/nameFonts'
import { useNameFontStore } from '../stores/useNameFontStore'
import { DecoratedAvatar } from './DecoratedAvatar'
import { ProfileEffect } from './ProfileEffect'
import { ShopLookPanel, type ShopLookSlot } from './shop/ShopLookPanel'
import { ShowSegment, type ShowFilter } from './shop/AlbumControls'
import { Album, AlbumSelection, Sticker } from './shop/Album'

export interface CosmeticsInventoryProps {
  userId: string
  displayName: string
  avatarUrl?: string | null
  currentDecoration: string
  currentProfileEffect: string
  currentCardFinish: string
  currentNameEffect?: string
  clanTag?: string
  clanTagColor?: string
  bio?: string
  bannerPreset?: string
  bannerCustom?: string
  onEquipDecoration: (id: string) => Promise<void> | void
  onEquipProfileEffect: (id: string) => Promise<void> | void
  onEquipCardFinish: (id: string) => void
  onEquipNameEffect?: (id: string) => void
  onEquipNameFont?: (id: string) => void
  onOpenShop: (initialTab?: 'decorations' | 'profile_effects' | 'finishes' | 'name_effects' | 'name_fonts') => void
}

type InventoryTab = 'decorations' | 'effects' | 'finishes' | 'name_effects' | 'name_fonts'

export function CosmeticsInventory({
  userId,
  displayName,
  avatarUrl,
  currentDecoration,
  currentProfileEffect,
  currentCardFinish,
  currentNameEffect = 'none',
  clanTag,
  clanTagColor = '#00f2fe',
  bio = '🎮 Jogador ativo no Echo • Pronto para squad e clutch.',
  bannerCustom,
  onEquipDecoration,
  onEquipProfileEffect,
  onEquipCardFinish,
  onEquipNameEffect,
  onEquipNameFont,
  onOpenShop
}: CosmeticsInventoryProps) {
  // A fonte do meu nome vem da store (a mesma que desenha o nome nas mensagens e na lista de membros)
  const currentNameFont = useNameFontStore((s) => s.fontId)
  const [activeTab, setActiveTab] = useState<InventoryTab>('decorations')
  const [inventory, setInventory] = useState<UserInventory>(() => getUserInventory(userId))
  const [show, setShow] = useState<ShowFilter>('all')
  const [toastMessage, setToastMessage] = useState<string | null>(null)

  // Live Stage Preview States
  const [previewDeco, setPreviewDeco] = useState<string>(currentDecoration || 'none')
  const [previewEffect, setPreviewEffect] = useState<string>(currentProfileEffect || 'none')
  const [previewFinish, setPreviewFinish] = useState<string>(currentCardFinish || 'none')
  const [previewNameEffect, setPreviewNameEffect] = useState<string>(currentNameEffect || 'none')
  const [previewNameFont, setPreviewNameFont] = useState<string>(currentNameFont || 'none')

  // Keep preview in sync with incoming props when equipped externally
  useEffect(() => {
    setPreviewDeco(currentDecoration || 'none')
  }, [currentDecoration])

  useEffect(() => {
    setPreviewEffect(currentProfileEffect || 'none')
  }, [currentProfileEffect])

  useEffect(() => {
    setPreviewFinish(currentCardFinish || 'none')
  }, [currentCardFinish])

  useEffect(() => {
    setPreviewNameEffect(currentNameEffect || 'none')
  }, [currentNameEffect])

  useEffect(() => {
    setPreviewNameFont(currentNameFont || 'none')
  }, [currentNameFont])

  // Sync inventory
  useEffect(() => {
    setInventory(getUserInventory(userId))
  }, [userId, activeTab])

  const showToast = (msg: string) => {
    setToastMessage(msg)
    setTimeout(() => {
      setToastMessage(null)
    }, 2800)
  }

  // Calculate owned counts
  const ownedCounts = useMemo(() => {
    return {
      decorations: AVATAR_DECORATIONS.filter(d => inventory.decorations.includes(d.id)).length,
      effects: PROFILE_EFFECTS.filter(e => inventory.effects.includes(e.id)).length,
      finishes: CARD_FINISHES.filter(f => inventory.finishes.includes(f.id)).length,
      name_effects: NAME_EFFECTS.filter(n => (inventory.name_effects || []).includes(n.id)).length,
      name_fonts: NAME_FONTS.filter(f => (inventory.name_fonts || []).includes(f.id)).length
    }
  }, [inventory])

  // Handle equipping from inventory
  const handleEquipItem = async (category: InventoryTab, itemId: string) => {
    try {
      if (category === 'decorations') {
        setPreviewDeco(itemId)
        await onEquipDecoration(itemId)
        showToast(itemId === 'none' ? 'Decoração desequipada.' : 'Decoração de Avatar equipada!')
      } else if (category === 'effects') {
        setPreviewEffect(itemId)
        await onEquipProfileEffect(itemId)
        showToast(itemId === 'none' ? 'Efeito de perfil desequipado.' : 'Efeito de Perfil equipado!')
      } else if (category === 'finishes') {
        setPreviewFinish(itemId)
        onEquipCardFinish(itemId)
        showToast('Acabamento do Cartão atualizado!')
      } else if (category === 'name_effects') {
        setPreviewNameEffect(itemId)
        onEquipNameEffect?.(itemId)
        showToast(itemId === 'none' ? 'Efeito de nome desequipado.' : 'Efeito de Nome equipado!')
      } else if (category === 'name_fonts') {
        setPreviewNameFont(itemId)
        onEquipNameFont?.(itemId)
        showToast(itemId === 'none' ? 'Fonte do nome removida.' : 'Fonte do nome equipada!')
      }
    } catch (e) {
      console.error('Error equipping cosmetic:', e)
    }
  }

  // Handle unequipping
  const handleUnequipItem = async (category: InventoryTab) => {
    if (category === 'decorations') {
      await handleEquipItem('decorations', 'none')
    } else if (category === 'effects') {
      await handleEquipItem('effects', 'none')
    } else if (category === 'finishes') {
      await handleEquipItem('finishes', 'none')
    } else if (category === 'name_effects') {
      await handleEquipItem('name_effects', 'none')
    } else if (category === 'name_fonts') {
      await handleEquipItem('name_fonts', 'none')
    }
  }

  const handleOpenStore = () => {
    onOpenShop(activeTab === 'effects' ? 'profile_effects' : activeTab)
  }

  type Entry = { id: string; name: string; description?: string; category?: string; badge?: string }
  const sections: Record<InventoryTab, {
    label: string
    list: readonly Entry[]
    preview: string
    equipped: string
    select: (id: string) => void
    /** Figurinha do "sem nada", onde existe */
    none?: { name: string; description: string }
    art: (item: Entry) => ReactNode
  }> = {
    decorations: {
      label: 'Molduras', list: AVATAR_DECORATIONS, preview: previewDeco, equipped: currentDecoration || 'none', select: setPreviewDeco,
      none: { name: 'Padrão (sem moldura)', description: 'Avatar natural, sem molduras nem animações por cima.' },
      art: (item) => <DecoratedAvatar avatarUrl={avatarUrl} displayName={displayName} decorationId={item.id} size={60} status="online" />
    },
    name_fonts: {
      label: 'Fontes', list: NAME_FONTS, preview: previewNameFont, equipped: currentNameFont || 'none', select: setPreviewNameFont,
      art: (item) => <span className="alb-name-art" style={{ ...nameFontStyle(item.id), fontSize: `${22 * (getNameFont(item.id)?.scale ?? 1)}px` }}>{displayName || 'Jogador'}</span>
    },
    name_effects: {
      label: 'Cores de nome', list: NAME_EFFECTS, preview: previewNameEffect, equipped: currentNameEffect || 'none', select: setPreviewNameEffect,
      art: (item) => <span className={`alb-name-art name-effect-${item.id}`}>{displayName || 'Jogador'}</span>
    },
    effects: {
      label: 'Efeitos', list: PROFILE_EFFECTS, preview: previewEffect, equipped: currentProfileEffect || 'none', select: setPreviewEffect,
      none: { name: 'Sem efeito de fundo', description: 'Perfil limpo, sem partículas nem animações.' },
      art: (item) => <span className="alb-mini-card">{item.id !== 'none' && <ProfileEffect effectId={item.id} />}</span>
    },
    finishes: {
      label: 'Cartão', list: CARD_FINISHES, preview: previewFinish, equipped: currentCardFinish || 'none', select: setPreviewFinish,
      art: (item) => (
        <span className={`alb-finish-art preview-${item.id}`}>
          <DecoratedAvatar avatarUrl={avatarUrl} displayName={displayName} size={38} status="online" />
        </span>
      )
    }
  }

  const isOwned = (tab: InventoryTab, id: string) => hasUserAcquired(userId, tab, id) || (inventory[tab] || []).includes(id)
  const tabIds: InventoryTab[] = ['decorations', 'name_fonts', 'name_effects', 'effects', 'finishes']
  const tabs = tabIds.map(id => ({ id, label: sections[id].label, owned: ownedCounts[id], total: sections[id].list.length }))
  const section = sections[activeTab]

  const noneEntry: Entry | null = section.none ? { id: 'none', ...section.none, badge: 'Básico' } : null
  const entries: Entry[] = [
    ...(noneEntry && show !== 'missing' ? [noneEntry] : []),
    ...section.list.filter(item => item.id !== 'none' && (show === 'all' || isOwned(activeTab, item.id) === (show === 'owned')))
  ]

  const action = (item: Entry) => {
    if (section.equipped === item.id) return <button type="button" className="alb-act on" disabled>✓ Equipado</button>
    if (item.id === 'none' || isOwned(activeTab, item.id)) {
      return <button type="button" className="alb-act" onClick={() => handleEquipItem(activeTab, item.id)}>Equipar</button>
    }
    return <button type="button" className="alb-act get" onClick={handleOpenStore}>Obter na Loja</button>
  }

  const selected = [...(noneEntry ? [noneEntry] : []), ...section.list].find(item => item.id === section.preview)
  const trying = section.preview !== section.equipped
  const restore = () => {
    setPreviewDeco(currentDecoration || 'none')
    setPreviewEffect(currentProfileEffect || 'none')
    setPreviewNameEffect(currentNameEffect || 'none')
    setPreviewNameFont(currentNameFont || 'none')
    setPreviewFinish(currentCardFinish || 'none')
  }

  const slot = (kind: ShopLookSlot['kind'], tab: InventoryTab, id: string): ShopLookSlot => {
    const name = sections[tab].list.find(item => item.id === id)?.name
    const filled = Boolean(name) && (kind === 'finish' || id !== 'none')
    return {
      kind,
      id,
      name: filled ? name : undefined,
      onOpen: () => setActiveTab(tab),
      onRemove: filled && kind !== 'finish' ? () => { void handleUnequipItem(tab) } : undefined
    }
  }

  return (
    <Album
      title="Minha coleção"
      toast={toastMessage}
      headerAction={<button type="button" className="alb-btn" onClick={handleOpenStore}>Loja Echo</button>}
      tabs={tabs}
      activeTab={activeTab}
      onTab={(id) => setActiveTab(id as InventoryTab)}
      side={
        <ShopLookPanel
          displayName={displayName || 'Jogador'}
          avatarUrl={avatarUrl}
          decorationId={previewDeco}
          nameEffectId={previewNameEffect}
          nameFontId={previewNameFont}
          profileEffectId={previewEffect}
          cardFinishId={previewFinish}
          clanTag={clanTag}
          clanTagColor={clanTagColor}
          bio={bio}
          bannerCustom={bannerCustom}
          slots={[
            slot('decoration', 'decorations', currentDecoration),
            slot('font', 'name_fonts', currentNameFont),
            slot('color', 'name_effects', currentNameEffect),
            slot('effect', 'effects', currentProfileEffect),
            slot('finish', 'finishes', currentCardFinish)
          ]}
          selection={selected && (
            <AlbumSelection title={`${trying ? 'Provando' : 'Equipado'}: ${selected.name}`} description={selected.description}>
              {trying && (
                <>
                  {action(selected)}
                  <button type="button" className="alb-act plain" onClick={restore} title="Restaurar visual atual do perfil">Desfazer</button>
                </>
              )}
            </AlbumSelection>
          )}
        />
      }
      toolbar={
        <>
          <span className="alb-spacer" />
          <ShowSegment value={show} onChange={setShow} />
        </>
      }
    >
      {entries.map(item => (
        <Sticker
          key={item.id}
          name={item.name}
          description={item.description}
          tag={item.badge || item.category}
          owned={item.id === 'none' || isOwned(activeTab, item.id)}
          selected={section.preview === item.id}
          onSelect={() => section.select(item.id)}
          art={section.art(item)}
          action={action(item)}
        />
      ))}
      {entries.length === 0 && <p className="alb-empty">{show === 'missing' ? 'Você já tem tudo desta coleção.' : 'Você ainda não tem itens nesta coleção.'}</p>}
    </Album>
  )
}
