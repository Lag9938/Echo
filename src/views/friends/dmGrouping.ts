const GROUP_WINDOW_MS = 5 * 60 * 1000

type Groupable = { sender_id: string; created_at: string }

/** Mensagem que abre um bloco (mostra foto e nome): outro autor, pausa longa, outro dia ou resposta */
export function startsGroup(previous: Groupable | undefined, message: Groupable, isReply: boolean): boolean {
  if (!previous || isReply || previous.sender_id !== message.sender_id) return true
  return new Date(message.created_at).getTime() - new Date(previous.created_at).getTime() > GROUP_WINDOW_MS
}

export const messageTime = (iso: string) => new Date(iso).toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' })
