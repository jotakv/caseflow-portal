import type { ReactNode } from 'react'
import { useTranslation } from 'react-i18next'
import Icon from './Icon'

interface FormFieldProps {
  id: string
  label: string
  required?: boolean
  hint?: string
  error?: string
  /** Contenido adicional bajo el control (p. ej. contador). */
  meta?: ReactNode
  children: ReactNode
}

/**
 * Etiqueta, ayuda, control y error en un solo bloque.
 * El control debe usar aria-describedby={describedBy(id, hint, error)}.
 */
export default function FormField({ id, label, required, hint, error, meta, children }: FormFieldProps) {
  const { t } = useTranslation()
  return (
    <div className="field">
      <label className="field__label" htmlFor={id}>
        {label} {required ? <span className="field__required">{t('common.required')}</span> : null}
      </label>
      {hint ? (
        <p className="field__hint" id={`${id}-hint`}>
          {hint}
        </p>
      ) : null}
      {children}
      {error ? (
        <p className="field__error" id={`${id}-error`}>
          <Icon name="alert" size={18} />
          <span>
            <span className="visually-hidden">{t('common.errorPrefix')}</span>
            {error}
          </span>
        </p>
      ) : null}
      {meta ? <div className="field__meta">{meta}</div> : null}
    </div>
  )
}

export function describedBy(id: string, hint?: string, error?: string, extra?: string): string | undefined {
  const ids = [hint ? `${id}-hint` : null, error ? `${id}-error` : null, extra ?? null].filter(Boolean)
  return ids.length ? ids.join(' ') : undefined
}
