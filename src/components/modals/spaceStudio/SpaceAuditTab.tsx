import { memo } from 'react'
import type { ServerAuditLog } from '../../../types'

export interface SpaceAuditTabProps {
  serverAuditLogs: ServerAuditLog[]
}

// A cor e o sinal de cada linha vêm do que foi feito
const markFor = (action: string): [string, string] => {
  const a = action.toLowerCase()
  if (/expuls|exclu|apag|remov|ban|revog|delet/.test(a)) return ['#ff5d6c', '×']
  if (/convite|link/.test(a)) return ['#6fe0d2', '↗']
  if (/cargo|posse/.test(a)) return ['#a78bfa', '★']
  if (/cri|adicion/.test(a)) return ['#7bd14b', '+']
  return ['#ffd166', '✎']
}

export const SpaceAuditTab = memo(function SpaceAuditTab({
  serverAuditLogs
}: SpaceAuditTabProps) {
  return (
    <div className="ea">
      <div className="ea-head">
        <div>
          <h2>Registro</h2>
          <p>Tudo que a moderação mudou no espaço, do mais novo para o mais antigo.</p>
        </div>
      </div>

      {serverAuditLogs.length === 0 ? (
        <p className="ea-empty">Nenhum evento registrado recentemente neste espaço.</p>
      ) : (
        <ol className="ea-timeline">
          {serverAuditLogs.map(log => {
            const [color, mark] = markFor(log.action)
            return (
              <li key={log.id}>
                <span className="ea-mark" style={{ background: color }} aria-hidden="true">{mark}</span>
                <div>
                  <span>
                    <strong>{log.author_name}</strong> {log.action}
                    {log.details && <em> {log.details}</em>}
                  </span>
                  <time>{new Date(log.timestamp).toLocaleString('pt-BR')}</time>
                </div>
              </li>
            )
          })}
        </ol>
      )}
    </div>
  )
})
