import { useEffect, useRef, useState, type FormEvent } from 'react'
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

type Errors = Partial<Record<keyof Values, string>>

const FIELD_IDS: Record<keyof Values, string> = {
  requestTypeId: 'tipo-solicitud',
  subject: 'asunto',
  description: 'descripcion',
}

const EMPTY: Values = { requestTypeId: '', subject: '', description: '' }

function validate(values: Values): Errors {
  const errors: Errors = {}
  if (!values.requestTypeId) errors.requestTypeId = 'Selecciona el tipo de solicitud.'
  const subject = values.subject.trim()
  if (!subject) errors.subject = 'Escribe el asunto de tu solicitud.'
  else if (subject.length > SUBJECT_MAX_LENGTH)
    errors.subject = `El asunto no puede superar los ${SUBJECT_MAX_LENGTH} caracteres. Ahora tiene ${subject.length}.`
  if (!values.description.trim()) errors.description = 'Describe tu solicitud para que podamos tramitarla.'
  return errors
}

/** Dirección adaptativa: la de la interfaz si está vacío; la del contenido si hay texto. */
const adaptiveDir = (value: string) => (value ? 'auto' : undefined)

export default function NewRequest() {
  useDocumentTitle('Nueva solicitud')

  const [types, setTypes] = useState<RequestTypeOption[] | null>(null)
  const [loadError, setLoadError] = useState(false)
  const [values, setValues] = useState<Values>(EMPTY)
  const [errors, setErrors] = useState<Errors>({})
  const [submitted, setSubmitted] = useState(false)
  const [saving, setSaving] = useState(false)
  const [saveError, setSaveError] = useState('')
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

  const update = (field: keyof Values, value: string) => {
    const next = { ...values, [field]: value }
    setValues(next)
    // Tras el primer intento, los errores se actualizan mientras se corrige.
    if (submitted) setErrors(validate(next))
  }

  const onSubmit = async (event: FormEvent) => {
    event.preventDefault()
    setSubmitted(true)
    setSaveError('')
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
      setSaveError('No hemos podido guardar el borrador. Revisa los datos e inténtalo de nuevo.')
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
  const selectedType = types?.find((t) => t.id === values.requestTypeId)

  return (
    <div className="container page">
      <header className="page-header">
        <p className="eyebrow">Nueva solicitud</p>
        <h1>Prepara tu solicitud</h1>
        <p className="lead">
          Rellena los datos básicos y guárdala como borrador. Podrás revisarla antes de enviarla.
        </p>
      </header>

      {saved ? (
        <div className="notice notice--success" ref={successRef} tabIndex={-1} role="status">
          <Icon name="check" />
          <div>
            <p>
              <strong>Borrador guardado.</strong> «{saved.subject}» está en «Mis solicitudes» con el estado Borrador.
              Todavía no se ha enviado.
            </p>
            <div className="form-actions">
              <Link className="btn btn-primary" to={`/requests/${saved.id}`}>
                Ver el borrador
              </Link>
              <button type="button" className="btn btn-secondary" onClick={startAnother}>
                Preparar otra solicitud
              </button>
            </div>
          </div>
        </div>
      ) : (
        <div className="form-layout">
          <form className="form card form-card" noValidate onSubmit={onSubmit} aria-describedby="campos-obligatorios">
            <p id="campos-obligatorios" className="muted" style={{ margin: 0 }}>
              Todos los campos son obligatorios.
            </p>

            {errorEntries.length > 0 ? (
              <div className="error-summary" ref={summaryRef} tabIndex={-1} role="alert" aria-labelledby="error-summary-title">
                <h2 id="error-summary-title">Revisa {errorEntries.length === 1 ? 'el siguiente campo' : 'los siguientes campos'}</h2>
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
                        {errors[field]}
                      </a>
                    </li>
                  ))}
                </ul>
              </div>
            ) : null}

            {saveError ? (
              <div className="notice notice--danger" role="alert">
                <Icon name="alert" />
                <p>{saveError}</p>
              </div>
            ) : null}

            <FormField
              id={FIELD_IDS.requestTypeId}
              label="Tipo de solicitud"
              required
              hint={selectedType?.description ?? 'Elige el trámite que quieres solicitar.'}
              error={errors.requestTypeId}
            >
              {loadError ? (
                <p className="field__error">
                  <Icon name="alert" size={18} />
                  No hemos podido cargar los tipos de solicitud. Recarga la página para intentarlo de nuevo.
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
                    aria-describedby={describedBy(FIELD_IDS.requestTypeId, 'hint', errors.requestTypeId)}
                    aria-busy={types === null}
                    disabled={types === null}
                  >
                    <option value="">{types === null ? 'Cargando tipos…' : 'Selecciona un tipo'}</option>
                    {types?.map((t) => (
                      <option key={t.id} value={t.id}>
                        {t.name}
                      </option>
                    ))}
                  </select>
                  <Icon name="chevron" size={18} />
                </div>
              )}
            </FormField>

            <FormField
              id={FIELD_IDS.subject}
              label="Asunto"
              required
              hint="Un título breve que te ayude a reconocer la solicitud."
              error={errors.subject}
              meta={
                <span
                  id="asunto-contador"
                  className="field__counter"
                  data-over={subjectLength > SUBJECT_MAX_LENGTH}
                  aria-live="polite"
                >
                  {subjectLength} de {SUBJECT_MAX_LENGTH} caracteres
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
                aria-describedby={describedBy(FIELD_IDS.subject, 'hint', errors.subject, 'asunto-contador')}
              />
            </FormField>

            <FormField
              id={FIELD_IDS.description}
              label="Descripción"
              required
              hint="Explica qué necesitas, dónde y cualquier dato que ayude a tramitarla."
              error={errors.description}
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
                aria-describedby={describedBy(FIELD_IDS.description, 'hint', errors.description)}
              />
            </FormField>

            <div className="form-actions">
              <button type="submit" className="btn btn-primary" aria-busy={saving} disabled={saving}>
                <Icon name="save" />
                {saving ? 'Guardando…' : 'Guardar borrador'}
              </button>
              <Link to="/requests" className="btn btn-secondary">
                Cancelar
              </Link>
            </div>
          </form>

          <aside className="aside-card" aria-labelledby="borrador-title">
            <h2 id="borrador-title">¿Qué es un borrador?</h2>
            <ol>
              <li>Se guarda solo para ti y no se envía a la administración.</li>
              <li>Aparece en «Mis solicitudes» con el estado Borrador.</li>
              <li>Recibirá su referencia cuando la envíes.</li>
            </ol>
          </aside>
        </div>
      )}
    </div>
  )
}
