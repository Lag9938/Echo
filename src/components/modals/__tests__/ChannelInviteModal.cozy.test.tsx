import { describe, it, expect, vi, beforeEach } from 'vitest'
import { render, fireEvent, waitFor } from '@testing-library/react'

vi.mock('../../../hooks/useSpaceInviteLink', () => ({
  useSpaceInviteLink: () => ({ code: 'abc123', url: 'https://echo/invite/?code=abc123', loading: false, error: null })
}))

import { ChannelInviteModal } from '../ChannelInviteModal'
import { useVoiceStore } from '../../../stores/useVoiceStore'

const friend = (id: string, name: string) => ({ id: `f-${id}`, status: 'accepted', user: { id, display_name: name } }) as any

describe('convidar para a chamada (estilo novo)', () => {
  beforeEach(() => {
    useVoiceStore.setState({ activeVoiceChannelId: null, participants: [], spaceVoiceUsers: { vc1: [{ userId: 'lucao' }] } } as any)
  })

  it('separa quem está online de quem dorme; quem já está na sala não tem botão e os outros podem ser chamados', async () => {
    const onSend = vi.fn().mockResolvedValue(undefined)
    const { container, getAllByText } = render(
      <ChannelInviteModal
        channel={{ id: 'vc1', name: 'bate-papo', type: 'voice' } as any}
        space={{ id: 's1', name: 'Trupe Fantasma' } as any}
        onClose={() => {}}
        friendships={[friend('lucao', 'Lucão'), friend('nadya', 'nadya linda'), friend('bag', 'Bag')]}
        onlineUsers={new Set(['lucao', 'bag'])}
        onSendDMInvite={onSend}
        showToast={() => {}}
      />
    )
    expect(container.querySelector('.call-invite-titles p')?.textContent).toBe('bate-papo · 1 na call')
    const names = [...container.querySelectorAll('.call-invite-name')].map(n => n.textContent)
    expect(names).toEqual(['Bag', 'Lucão', 'nadya linda'])
    expect([...container.querySelectorAll('.call-invite-list h4')].map(n => n.textContent)).toEqual(['Online 2', 'Dormindo 1'])
    expect(container.querySelector('.call-invite-in')?.textContent).toBe('já está aí')

    fireEvent.click(getAllByText('Chamar')[1])
    await waitFor(() => expect(container.querySelector('.call-invite-sent')?.textContent).toContain('Enviado'))
    expect(onSend).toHaveBeenCalledWith('nadya', expect.stringContaining('https://echo/invite/?code=abc123'))
  })
})
