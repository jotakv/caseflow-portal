import { getPublicStatus } from '../constants/requestStatus'
import Icon from './Icon'

/** Estado público con icono y texto; el color nunca es el único indicador. */
export default function StatusBadge({ code }: { code: number }) {
  const status = getPublicStatus(code)
  return (
    <span className={`status-badge status-badge--${status.tone}`} title={status.hint}>
      <Icon name={status.icon} size={16} />
      {status.label}
    </span>
  )
}
