export function Switch({ checked, onChange, label, disabled, title }: {
  checked: boolean
  onChange: (value: boolean) => void
  label: string
  disabled?: boolean
  title?: string
}) {
  return (
    <label className="ea-switch" title={title}>
      <input type="checkbox" checked={checked} disabled={disabled} aria-label={label} onChange={e => onChange(e.target.checked)} />
      <span aria-hidden="true" />
    </label>
  )
}
