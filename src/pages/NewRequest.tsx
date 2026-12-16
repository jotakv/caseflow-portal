import { useEffect, useRef, useState, type FormEvent } from 'react'
import { useTranslation } from 'react-i18next'
import { Link } from 'react-router-dom'
import FormField, { describedBy } from '../components/FormField'
import Icon from '../components/Icon'
import { useDocumentTitle } from '../hooks/useDocumentTitle'
import {
  requestService,
  SUBJECT_MAX_LENGTH,
  type RequestTypeOption,
  type RequestView,
} from '../services/requestService'

interface Values {
  requestTypeId: string
  subject: string
  description: string
}

/** Errores como claves de traducción + parámetros, para que cambien con el idioma. */
type FieldError = { key: string; params?: Record<string, number> }
type Errors = Partial<Record<keyof Values, FieldError>>

const FIELD_IDS: Record<keyof Values, string> = {
  requestTypeId: 'tipo-solicitud',
  subject: 'asunto',
  description: 'descripcion',
}

const EMPTY: Values = { requestTypeId: '', subject: '', description: '' }

function validate(values: Values): Errors {
  const errors: Errors = {}
  if (!values.requestTypeId) errors.requestTypeId = { key: 'newRequest.errors.typeRequired' }
  const subject = values.subject.trim()
  if (!subject) errors.subject = { key: 'newRequest.errors.subjectRequired' }
  else if (subject.length > SUBJECT_MAX_LENGTH)
    errors.subject = { key: 'newRequest.errors.subjectTooLong', params: { max: SUBJECT_MAX_LENGTH, count: subject.length } }
  if (!values.description.trim()) errors.description = { key: 'newRequest.errors.descriptionRequired' }
  return errors
}

/** Dirección adaptativa: la de la interfaz si está vacío; la del contenido si hay texto. */
const adaptiveDir = (value: string) => (value ? 'auto' : undefined)

export default function NewRequest() {
  const { t } = useTranslation()
  useDocumentTitle(t('newRequest.title'))

  const [types, setTypes] = useState<RequestTypeOption[] | null>(null)
  const [loadError, setLoadError] = useState(false)
  const [values, setValues] = useState<Values>(EMPTY)
  const [errors, setErrors] = useState<Errors>({})
  const [submitted, setSubmitted] = useState(false)
  const [saving, setSaving] = useState(false)
  const [saveError, setSaveError] = useState(false)
  const [saved, setSaved] = useState<RequestView | null>(null)
  const summaryRef = useRef<HTMLDivElement>(null)
  const successRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    let active = true
    requestService
      .listPortalRequestTypes()
      .then((list) => active && setTypes(list))
      .catch(() => active && setLoadError(true))
    return () => {
      active = false
    }
  }, [])

  useEffect(() => {
    if (saved) successRef.current?.focus()
  }, [saved])

  const errorText = (field: keyof Values) => {
    const e = errors[field]
    return e ? t(e.key, e.params ?? {}) : undefined
  }

  const update = (field: keyof Values, value: string) => {
    const next = { ...values, [field]: value }
    setValues(next)
    // Tras el primer intento, los errores se actualizan mientras se corrige.
    if (submitted) setErrors(validate(next))
  }

  const onSubmit = async (event: FormEvent) => {
    event.preventDefault()
    setSubmitted(true)
    setSaveError(false)
    const found = validate(values)
    setErrors(found)
    if (Object.keys(found).length) {
      requestAnimationFrame(() => summaryRef.current?.focus())
      return
    }
    setSaving(true)
    try {
      setSaved(await requestService.saveDraft(values))
    } catch {
      setSaveError(true)
    } finally {
      setSaving(false)
    }
  }

  const startAnother = () => {
    setSaved(null)
    setValues(EMPTY)
    setErrors({})
    setSubmitted(false)
  }

  const errorEntries = (Object.keys(errors) as (keyof Values)[]).filter((k) => errors[k])
  const subjectLength = values.subject.trim().length
  const selectedType = types?.find((type) => type.id === values.requestTypeId)
  const typeHint = selectedType?.description ?? t('newRequest.typeHint')

  return (
    <div className="container page">
      <header className="page-header">
        <p className="eyebrow">{t('newRequest.title')}</p>
        <h1>{t('newRequest.heading')}</h1>
        <p className="lead">{t('newRequest.lead')}</p>
      </header>

      {saved ? (
        <div className="notice notice--success" ref={successRef} tabIndex={-1} role="status">
          <Icon name="check" />
          <div>
            <p>
              <strong>{t('newRequest.savedTitle')}</strong> {t('newRequest.savedText', { subject: saved.subject })}
            </p>
            <div className="form-actions">
              <Link className="btn btn-primary" to={`/requests/${saved.id}`}>
                {t('newRequest.viewDraft')}
              </Link>
              <button type="button" className="btn btn-secondary" onClick={startAnother}>
                {t('newRequest.another')}
              </button>
            </div>
          </div>
        </div>
      ) : (
        <div className="form-layout">
          <form className="form card form-card" noValidate onSubmit={onSubmit} aria-describedby="campos-obligatorios">
            <p id="campos-obligatorios" className="muted form-note">
              {t('newRequest.allRequired')}
            </p>

            {errorEntries.length > 0 ? (
              <div className="error-summary" ref={summaryRef} tabIndex={-1} role="alert" aria-labelledby="error-summary-title">
                <h2 id="error-summary-title">
                  {errorEntries.length === 1 ? t('newRequest.summaryTitleOne') : t('newRequest.summaryTitleOther')}
                </h2>
                <ul>
                  {errorEntries.map((field) => (
                    <li key={field}>
                      <a
                        href={`#${FIELD_IDS[field]}`}
                        onClick={(e) => {
                          e.preventDefault()
                          document.getElementById(FIELD_IDS[field])?.focus()
                        }}
                      >
                        {errorText(field)}
                      </a>
                    </li>
                  ))}
                </ul>
              </div>
            ) : null}

            {saveError ? (
              <div className="notice notice--danger" role="alert">
                <Icon name="alert" />
                <p>{t('newRequest.errors.saveFailed')}</p>
              </div>
            ) : null}

            <FormField
              id={FIELD_IDS.requestTypeId}
              label={t('newRequest.typeLabel')}
              required
              hint={typeHint}
              error={errorText('requestTypeId')}
            >
              {loadError ? (
                <p className="field__error">
                  <Icon name="alert" size={18} />
                  {t('newRequest.typeLoadError')}
                </p>
              ) : (
                <div className="select-wrap">
                  <select
                    id={FIELD_IDS.requestTypeId}
                    name="requestType"
                    className="select"
                    value={values.requestTypeId}
                    onChange={(e) => update('requestTypeId', e.target.value)}
                    aria-invalid={errors.requestTypeId ? true : undefined}
                    aria-describedby={describedBy(FIELD_IDS.requestTypeId, typeHint, errorText('requestTypeId'))}
                    aria-busy={types === null}
                    disabled={types === null}
                  >
                    <option value="">{types === null ? t('newRequest.typeLoading') : t('newRequest.typePlaceholder')}</option>
                    {types?.map((type) => (
                      <option key={type.id} value={type.id}>
                        {type.name}
                      </option>
                    ))}
                  </select>
                  <Icon name="chevron" size={18} />
                </div>
              )}
            </FormField>

            <FormField
              id={FIELD_IDS.subject}
              label={t('newRequest.subjectLabel')}
              required
              hint={t('newRequest.subjectHint')}
              error={errorText('subject')}
              meta={
                <span
                  id="asunto-contador"
                  className="field__counter"
                  data-over={subjectLength > SUBJECT_MAX_LENGTH}
                  aria-live="polite"
                >
                  {t('newRequest.counter', { count: subjectLength, max: SUBJECT_MAX_LENGTH })}
                </span>
              }
            >
              <input
                id={FIELD_IDS.subject}
                name="subject"
                type="text"
                className="input"
                autoComplete="off"
                value={values.subject}
                dir={adaptiveDir(values.subject)}
                onChange={(e) => update('subject', e.target.value)}
                aria-invalid={errors.subject ? true : undefined}
                aria-describedby={describedBy(FIELD_IDS.subject, 'hint', errorText('subject'), 'asunto-contador')}
              />
            </FormField>

            <FormField
              id={FIELD_IDS.description}
              label={t('newRequest.descriptionLabel')}
              required
              hint={t('newRequest.descriptionHint')}
              error={errorText('description')}
            >
              <textarea
                id={FIELD_IDS.description}
                name="description"
                className="textarea"
                rows={7}
                value={values.description}
                dir={adaptiveDir(values.description)}
                onChange={(e) => update('description', e.target.value)}
                aria-invalid={errors.description ? true : undefined}
                aria-describedby={describedBy(FIELD_IDS.description, 'hint', errorText('description'))}
              />
            </FormField>

            <div className="form-actions">
              <button type="submit" className="btn btn-primary" aria-busy={saving} disabled={saving}>
                <Icon name="save" />
                {saving ? t('newRequest.saving') : t('newRequest.save')}
              </button>
              <Link to="/requests" className="btn btn-secondary">
                {t('newRequest.cancel')}
              </Link>
            </div>
          </form>

          <aside className="aside-card" aria-labelledby="borrador-title">
            <h2 id="borrador-title">{t('newRequest.asideTitle')}</h2>
            <ol>
              <li>{t('newRequest.aside1')}</li>
              <li>{t('newRequest.aside2')}</li>
              <li>{t('newRequest.aside3')}</li>
            </ol>
          </aside>
        </div>
      )}
    </div>
  )
}
