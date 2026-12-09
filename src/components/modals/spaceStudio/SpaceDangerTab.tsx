import { memo } from 'react'

export interface SpaceDangerTabProps {
  handleDeleteSpace: () => void
  spaceName: string
  totals: Array<[number, string, string]>
}

export const SpaceDangerTab = memo(function SpaceDangerTab({
  handleDeleteSpace,
  spaceName,
  totals
}: SpaceDangerTabProps) {
  return (
    <div className="ea">
      <div className="ea-head">
        <div>
          <h2>Encerrar espaço</h2>
          <p>Ação sem volta, só para quem é dono.</p>
        </div>
      </div>

      <div className="ea-danger">
        <h3>Encerrar “{spaceName}” de vez</h3>
        <p>Canais, mensagens, cargos e participantes são apagados para sempre. Não dá para desfazer.</p>
        <ul>
          {totals.filter(([n]) => n > 0).map(([n, one, many]) => <li key={one}>{n} {n === 1 ? one : many}</li>)}
        </ul>
        <button type="button" className="ea-btn ink" onClick={handleDeleteSpace}>Encerrar espaço permanentemente</button>
      </div>
    </div>
  )
})
