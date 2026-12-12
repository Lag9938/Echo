import { describe, it, expect, vi } from 'vitest'
import { render, screen, fireEvent } from '@testing-library/react'
import { SpaceChannelsTab } from '../SpaceChannelsTab'
import type { Channel, Space } from '../../../../types'

const SPACE: Space = {
  id: 's1',
  name: 'Echo',
  description: '',
  creator_id: 'u1'
}

const CHANNELS: Channel[] = [
  { id: 'c-text', name: 'boas-vindas', type: 'text', space_id: 's1', position: 0 },
  { id: 'c-voice', name: 'call', type: 'voice', space_id: 's1', position: 1 }
]

function renderTab(overrides: Partial<Parameters<typeof SpaceChannelsTab>[0]> = {}) {
  const props: Parameters<typeof SpaceChannelsTab>[0] = {
    editingSpace: SPACE,
    spaceChannels: { s1: CHANNELS },
    serverRoles: [],
    editingChannelSettingsId: null,
    setEditingChannelSettingsId: vi.fn(),
    setShowNewChannel: vi.fn(),
    setNewChannelCategory: vi.fn(),
    setNewChannelName: vi.fn(),
    setNewChannelTopic: vi.fn(),
    setNewChannelIsWelcome: vi.fn(),
    welcomeChannelId: null,
    onToggleWelcomeChannel: vi.fn(),
    moveChannel: vi.fn(),
    deleteChannel: vi.fn(),
    renameChannel: vi.fn(),
    updateChannelSettings: vi.fn(),
    ...overrides
  }
  return { ...render(<SpaceChannelsTab {...props} />), props }
}

describe('SpaceChannelsTab — canal de boas-vindas', () => {
  it('exibe a tag Boas-vindas apenas no canal configurado', () => {
    renderTab({ welcomeChannelId: 'c-text' })
    expect(screen.getByText('👋 Boas-vindas')).toBeTruthy()
  })

  it('permite ativar e desativar o canal de boas-vindas em canais de texto', () => {
    const onToggleWelcomeChannel = vi.fn()
    renderTab({ editingChannelSettingsId: 'c-text', welcomeChannelId: null, onToggleWelcomeChannel })

    const toggle = screen.getByRole('checkbox', { name: 'Canal de boas-vindas' }) as HTMLInputElement
    expect(toggle.checked).toBe(false)
    fireEvent.click(toggle)
    expect(onToggleWelcomeChannel).toHaveBeenCalledWith('c-text', true)
  })

  it('não exibe a opção de boas-vindas em canais de voz', () => {
    renderTab({ editingChannelSettingsId: 'c-voice' })
    expect(screen.queryByRole('checkbox', { name: 'Canal de boas-vindas' })).toBeNull()
  })
})
