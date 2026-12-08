import { EchoLogo } from '../icons'

export function Brand() {
  return (
    <div className="brand">
      <div className="brand-mark" title="Echo">
        <EchoLogo size={32} />
      </div>
      <span className="brand-name">echo</span>
    </div>
  )
}
