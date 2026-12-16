import { useTranslation } from 'react-i18next'
import { getPublicStatus, type PublicStatus } from '../constants/requestStatus'
import Icon from './Icon'

/** Estado público con icono y texto; el color nunca es el único indicador. */
export default function StatusBadge({ code, status }: { code?: number; status?: PublicStatus }) {
  const { t } = useTranslation()
  const s = status ?? getPublicStatus(code)
  return (
    <span className={`status-badge status-badge--${s.tone}`} title={t(s.hintKey)}>
      <Icon name={s.icon} size={16} />
      {t(s.labelKey)}
    </span>
  )
}
