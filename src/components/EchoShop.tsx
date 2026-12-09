import { useState, type ReactNode } from 'react'
import {
  AVATAR_DECORATIONS,
  PROFILE_EFFECTS,
  CARD_FINISHES,
  NAME_EFFECTS,
  getUserInventory,
  hasUserAcquired,
  acquireCosmetic,
  type UserInventory
} from '../lib/cosmeticsData'
import { NAME_FONTS, NAME_FONT_CATEGORIES, nameFontStyle, getNameFont } from '../lib/nameFonts'
import { ShopLookPanel, type ShopLookSlot } from './shop/ShopLookPanel'
import { Album, AlbumSelection, Sticker } from './shop/Album'
import { ProfileEffect } from './ProfileEffect'
import { DecoratedAvatar } from './DecoratedAvatar'
import { CollectionButton, ShowSegment, SortMenu, type ShowFilter } from './shop/AlbumControls'

interface EchoShopProps {
  userId: string
  displayName: string
  avatarUrl?: string | null
  currentDecoration: string
  currentProfileEffect?: string
  currentCardFinish?: string
  currentNameEffect?: string
  currentNameFont?: string
  /** Só quem tem o Echo VIP pode equipar as fontes marcadas como VIP */
  isPremiumUser?: boolean
  onEquipDecoration: (decorationId: string) => Promise<void> | void
  onEquipProfileEffect?: (effectId: string) => Promise<void> | void
  onEquipCardFinish?: (finishId: string) => void
  onEquipNameEffect?: (nameEffectId: string) => void
  onEquipNameFont?: (fontId: string) => void
  initialTab?: ShopTab
  onOpenInventory?: () => void
  onClose?: () => void
}

type ShopTab = 'decorations' | 'profile_effects' | 'finishes' | 'name_effects' | 'name_fonts'

export function EchoShop({
  userId,
  displayName,
  avatarUrl,
  currentDecoration,
  currentProfileEffect = '',
  currentCardFinish = 'none',
  currentNameEffect = 'resonance_cyan',
  currentNameFont = '',
  isPremiumUser = false,
  onEquipDecoration,
  onEquipProfileEffect,
  onEquipCardFinish,
  onEquipNameEffect,
  onEquipNameFont,
  initialTab,
  onOpenInventory,
  onClose
}: EchoShopProps) {
  const [shopSection, setShopSection] = useState<ShopTab>(initialTab || 'decorations')
  const [, setUserInventory] = useState<UserInventory>(() => getUserInventory(userId))

  // Sync section if initialTab changes
  useState(() => {
    if (initialTab && initialTab !== shopSection) {
      setShopSection(initialTab)
    }
  })

  // Preview States
  const [selectedDecoPreview, setSelectedDecoPreview] = useState<string>(currentDecoration || AVATAR_DECORATIONS[0]?.id || '')
  const [selectedEffectPreview, setSelectedEffectPreview] = useState<string>(currentProfileEffect || 'echo_resonance')
  const [selectedFinishPreview, setSelectedFinishPreview] = useState<string>(currentCardFinish || 'holographic')
  const [selectedNamePreview, setSelectedNamePreview] = useState<string>(currentNameEffect || 'resonance_cyan')
  const [selectedFontPreview, setSelectedFontPreview] = useState<string>(currentNameFont || NAME_FONTS[0]?.id || '')

  // Categories Filter
  const [activeDecoCategory, setActiveDecoCategory] = useState<string>('Todos')
  const [activeEffectCategory, setActiveEffectCategory] = useState<string>('Todos')
  const [activeNameCategory, setActiveNameCategory] = useState<string>('Todos')
  const [activeFontCategory, setActiveFontCategory] = useState<string>('Todos')

  const [toastMessage, setToastMessage] = useState<string | null>(null)
  const [isEquipping, setIsEquipping] = useState(false)

  // Busca, "todos / faltam / tenho" e ordenação: valem para todas as seções
  const [shopQuery, setShopQuery] = useState('')
  const [show, setShow] = useState<ShowFilter>('all')
  const [sortAZ, setSortAZ] = useState(false)

  const decoCategories = ['Todos', 'Aura', 'Fantasia', 'Animais', 'Sazonal']
  const nameCategories = ['Todos', 'Ressonância', 'Energia', 'Cyber', 'Cósmico', 'Prestígio']
  const effectCategories = ['Todos', 'Áudio & Som', 'Fogo & Energia', 'Natureza', 'Sci-Fi', 'Místico', 'Prestígio']

  const shopFilter = <T extends { id: string; name: string; category?: string }>(category: 'decorations' | 'effects' | 'finishes' | 'name_effects' | 'name_fonts', items: T[]): T[] => {
    const q = shopQuery.trim().toLowerCase()
    const list = items.filter(item =>
      (!q || `${item.name} ${item.category ?? ''}`.toLowerCase().includes(q)) &&
      (show === 'all' || hasUserAcquired(userId, category, item.id) === (show === 'owned'))
    )
    return sortAZ ? [...list].sort((a, b) => a.name.localeCompare(b.name, 'pt-BR')) : list
  }

  const filteredDecos = shopFilter('decorations', activeDecoCategory === 'Todos'
    ? AVATAR_DECORATIONS
    : AVATAR_DECORATIONS.filter(item => item.category === activeDecoCategory))

  const filteredEffects = shopFilter('effects', activeEffectCategory === 'Todos'
    ? PROFILE_EFFECTS
    : PROFILE_EFFECTS.filter(item => item.category === activeEffectCategory))

  const filteredNameEffects = shopFilter('name_effects', activeNameCategory === 'Todos'
    ? NAME_EFFECTS
    : NAME_EFFECTS.filter(item => item.category === activeNameCategory))

  const filteredFonts = shopFilter('name_fonts', activeFontCategory === 'Todos'
    ? NAME_FONTS
    : NAME_FONTS.filter(item => item.category === activeFontCategory))

  const filteredFinishes = shopFilter('finishes', CARD_FINISHES)

  const showToast = (msg: string) => {
    setToastMessage(msg)
    setTimeout(() => setToastMessage(null), 3500)
  }

  // Acquisition Handlers
  const handleAcquireItem = (category: 'decorations' | 'effects' | 'finishes' | 'name_effects' | 'name_fonts', itemId: string, itemName: string) => {
    const updated = acquireCosmetic(userId, category, itemId)
    setUserInventory({ ...updated })
    showToast(`Parabéns! "${itemName}" foi adicionado ao seu Inventário.`)
  }

  // Equip Handlers
  const handleEquipDeco = async (decoId: string) => {
    setIsEquipping(true)
    try {
      await onEquipDecoration(decoId)
      setSelectedDecoPreview(decoId)
      showToast(decoId === 'none' ? 'Decoração de avatar removida.' : 'Decoração equipada com sucesso!')
    } finally {
      setIsEquipping(false)
    }
  }

  const handleEquipEffect = async (effId: string) => {
    if (!onEquipProfileEffect) return
    setIsEquipping(true)
    try {
      await onEquipProfileEffect(effId)
      setSelectedEffectPreview(effId)
      showToast(effId === 'none' ? 'Efeito de perfil removido.' : 'Efeito de perfil ativado com sucesso!')
    } finally {
      setIsEquipping(false)
    }
  }

  const handleEquipFinish = (finishId: string) => {
    if (!onEquipCardFinish) return
    onEquipCardFinish(finishId)
    setSelectedFinishPreview(finishId)
    showToast('Acabamento do card aplicado!')
  }

  const handleEquipName = (nameId: string) => {
    if (!onEquipNameEffect) return
    onEquipNameEffect(nameId)
    setSelectedNamePreview(nameId)
    showToast(nameId === 'none' ? 'Efeito de nome desequipado.' : 'Efeito de nome equipado com sucesso!')
  }

  const handleEquipFont = (fontId: string) => {
    if (!onEquipNameFont) return
    onEquipNameFont(fontId)
    if (fontId !== 'none') setSelectedFontPreview(fontId)
    showToast(fontId === 'none' ? 'Fonte do nome removida.' : 'Fonte equipada no seu nome!')
  }

  // "Seu visual": o item selecionado na seção aberta é aplicado na foto antes de equipar
  const lookDeco = shopSection === 'decorations' ? selectedDecoPreview : currentDecoration
  const lookFont = shopSection === 'name_fonts' ? selectedFontPreview : currentNameFont
  const lookEffect = shopSection === 'name_effects' ? selectedNamePreview : currentNameEffect
  const lookProfileEffect = shopSection === 'profile_effects' ? selectedEffectPreview : currentProfileEffect
  const lookFinish = shopSection === 'finishes' ? selectedFinishPreview : currentCardFinish

  type Entry = { id: string; name: string; description?: string; category?: string; badge?: string; vip?: boolean }
  const sections: Record<ShopTab, {
    category: 'decorations' | 'effects' | 'finishes' | 'name_effects' | 'name_fonts'
    all: readonly Entry[]
    list: readonly Entry[]
    selected: string
    equipped: string
    select: (id: string) => void
    equip: (id: string) => void
    undo: () => void
    art: (item: Entry) => ReactNode
  }> = {
    decorations: {
      category: 'decorations', all: AVATAR_DECORATIONS, list: filteredDecos, selected: selectedDecoPreview, equipped: currentDecoration,
      select: setSelectedDecoPreview, equip: (id) => { void handleEquipDeco(id) }, undo: () => setSelectedDecoPreview(currentDecoration),
      art: (item) => <DecoratedAvatar avatarUrl={avatarUrl} displayName={displayName} decorationId={item.id} size={60} status="online" />
    },
    name_fonts: {
      category: 'name_fonts', all: NAME_FONTS, list: filteredFonts, selected: selectedFontPreview, equipped: currentNameFont,
      select: setSelectedFontPreview, equip: handleEquipFont, undo: () => setSelectedFontPreview(currentNameFont || NAME_FONTS[0]?.id || ''),
      art: (item) => <span className="alb-name-art" style={{ ...nameFontStyle(item.id), fontSize: `${22 * (getNameFont(item.id)?.scale ?? 1)}px` }}>{displayName}</span>
    },
    name_effects: {
      category: 'name_effects', all: NAME_EFFECTS, list: filteredNameEffects, selected: selectedNamePreview, equipped: currentNameEffect,
      select: setSelectedNamePreview, equip: handleEquipName, undo: () => setSelectedNamePreview(currentNameEffect || 'resonance_cyan'),
      art: (item) => <span className={`alb-name-art name-effect-${item.id}`}>{displayName}</span>
    },
    profile_effects: {
      category: 'effects', all: PROFILE_EFFECTS, list: filteredEffects, selected: selectedEffectPreview, equipped: currentProfileEffect,
      select: setSelectedEffectPreview, equip: (id) => { void handleEquipEffect(id) }, undo: () => setSelectedEffectPreview(currentProfileEffect || PROFILE_EFFECTS[0].id),
      art: (item) => <span className="alb-mini-card"><ProfileEffect effectId={item.id} /></span>
    },
    finishes: {
      category: 'finishes', all: CARD_FINISHES, list: filteredFinishes, selected: selectedFinishPreview, equipped: currentCardFinish,
      select: setSelectedFinishPreview, equip: handleEquipFinish, undo: () => setSelectedFinishPreview(currentCardFinish || CARD_FINISHES[0].id),
      art: (item) => (
        <span className={`alb-finish-art preview-${item.id}`}>
          <DecoratedAvatar avatarUrl={avatarUrl} displayName={displayName} size={38} status="online" />
        </span>
      )
    }
  }

  const tabOrder: Array<[ShopTab, string]> = [
    ['decorations', 'Molduras'],
    ['name_fonts', 'Fontes'],
    ['name_effects', 'Cores de nome'],
    ['profile_effects', 'Efeitos'],
    ['finishes', 'Cartão']
  ]
  const tabs = tabOrder.map(([id, label]) => ({
    id,
    label,
    total: sections[id].all.length,
    owned: sections[id].all.filter(item => hasUserAcquired(userId, sections[id].category, item.id)).length
  }))

  const section = sections[shopSection]
  const categoryFilter: Partial<Record<ShopTab, [readonly string[], string, (category: string) => void]>> = {
    decorations: [decoCategories, activeDecoCategory, setActiveDecoCategory],
    name_fonts: [NAME_FONT_CATEGORIES, activeFontCategory, setActiveFontCategory],
    name_effects: [nameCategories, activeNameCategory, setActiveNameCategory],
    profile_effects: [effectCategories, activeEffectCategory, setActiveEffectCategory]
  }
  const categories = categoryFilter[shopSection]

  const action = (item: Entry) => {
    if (section.equipped === item.id) return <button type="button" className="alb-act on" disabled>✓ Equipado</button>
    if (item.vip && !isPremiumUser) return <button type="button" className="alb-act locked" disabled title="Disponível para quem tem o Echo VIP">Exclusiva VIP</button>
    if (hasUserAcquired(userId, section.category, item.id)) {
      return <button type="button" className="alb-act" onClick={() => section.equip(item.id)} disabled={isEquipping}>Equipar</button>
    }
    return <button type="button" className="alb-act get" onClick={() => handleAcquireItem(section.category, item.id, item.name)}>Adquirir (Grátis)</button>
  }

  const selected = section.all.find(item => item.id === section.selected)
  const trying = section.selected !== section.equipped

  const slot = (kind: ShopLookSlot['kind'], tab: ShopTab, id: string, remove?: () => void): ShopLookSlot => {
    const name = sections[tab].all.find(item => item.id === id)?.name
    const filled = Boolean(name) && (kind === 'finish' || id !== 'none')
    return { kind, id, name: filled ? name : undefined, onOpen: () => setShopSection(tab), onRemove: filled ? remove : undefined }
  }
  const lookSlots = [
    slot('decoration', 'decorations', currentDecoration, () => { void handleEquipDeco('none') }),
    slot('font', 'name_fonts', currentNameFont, onEquipNameFont && (() => handleEquipFont('none'))),
    slot('color', 'name_effects', currentNameEffect, onEquipNameEffect && (() => handleEquipName('none'))),
    slot('effect', 'profile_effects', currentProfileEffect, onEquipProfileEffect && (() => { void handleEquipEffect('none') })),
    slot('finish', 'finishes', currentCardFinish)
  ]

  return (
    <Album
      title="Álbum do Echo"
      toast={toastMessage}
      onClose={onClose}
      headerAction={onOpenInventory && (
        <CollectionButton
          owned={tabs.reduce((sum, tab) => sum + tab.owned, 0)}
          total={tabs.reduce((sum, tab) => sum + tab.total, 0)}
          onClick={onOpenInventory}
        />
      )}
      tabs={tabs}
      activeTab={shopSection}
      onTab={(id) => setShopSection(id as ShopTab)}
      side={
        <ShopLookPanel
          displayName={displayName}
          avatarUrl={avatarUrl}
          decorationId={lookDeco}
          nameEffectId={lookEffect}
          nameFontId={lookFont}
          profileEffectId={lookProfileEffect}
          cardFinishId={lookFinish}
          slots={lookSlots}
          selection={selected && (
            <AlbumSelection
              title={`${trying ? 'Provando' : 'Equipado'}: ${selected.name}`}
              description={selected.description}
              hint={trying && selected.vip && !isPremiumUser ? 'Disponível para quem tem o Echo VIP.' : undefined}
            >
              {trying && (
                <>
                  {action(selected)}
                  <button type="button" className="alb-act plain" onClick={section.undo}>Desfazer</button>
                </>
              )}
            </AlbumSelection>
          )}
        />
      }
      toolbar={
        <>
          {categories && categories[0].map(cat => (
            <button key={cat} type="button" className={`alb-chip ${categories[1] === cat ? 'active' : ''}`} onClick={() => categories[2](cat)}>
              {cat}
            </button>
          ))}
          <div className="alb-filters">
            <label className="alb-search">
              <span aria-hidden="true">⌕</span>
              <input value={shopQuery} onChange={e => setShopQuery(e.target.value)} placeholder="Buscar nesta coleção…" aria-label="Buscar nesta categoria" />
            </label>
            <ShowSegment value={show} onChange={setShow} />
            <SortMenu az={sortAZ} onChange={setSortAZ} />
          </div>
        </>
      }
    >
      {section.list.map(item => (
        <Sticker
          key={item.id}
          name={item.name}
          description={item.description}
          tag={item.vip ? 'VIP' : item.badge || item.category}
          owned={hasUserAcquired(userId, section.category, item.id)}
          selected={section.selected === item.id}
          onSelect={() => section.select(item.id)}
          art={section.art(item)}
          action={action(item)}
        />
      ))}
      {section.list.length === 0 && <p className="alb-empty">Nada por aqui com esse filtro.</p>}
    </Album>
  )
}
