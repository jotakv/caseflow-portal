import { useState } from 'react'
import { Link } from 'react-router-dom'
import Icon from '../components/Icon'
import Reference from '../components/Reference'
import StatusBadge from '../components/StatusBadge'
import StatusTrack from '../components/StatusTrack'
import { PUBLIC_STATUS_LEGEND, RequestStatus } from '../constants/requestStatus'
import { useDocumentTitle } from '../hooks/useDocumentTitle'
import { formatDate } from '../lib/format'
import './Home.css'

const STEPS = [
  {
    title: 'Prepara tu solicitud',
    text: 'Elige el tipo de trámite, escribe el asunto y describe lo que necesitas. Puedes guardarla como borrador y completarla después.',
  },
  {
    title: 'Envíala cuando esté lista',
    text: 'Al enviarla recibirás una referencia para identificarla en cualquier momento.',
  },
  {
    title: 'Sigue su estado',
    text: 'Consulta en «Mis solicitudes» en qué punto está y si necesitamos algo más de ti.',
  },
]

export default function Home() {
  useDocumentTitle()
  const [loginMessage, setLoginMessage] = useState('')

  return (
    <>
      <section className="hero" aria-labelledby="hero-title">
        <div className="container hero__inner">
          <div className="hero__copy">
            <p className="eyebrow">Portal ciudadano</p>
            <h1 id="hero-title" className="hero__title">
              Tus solicitudes, en un solo lugar
            </h1>
            <p className="lead">
              Presenta tu solicitud a la administración y consulta en qué punto está, cuando quieras y sin desplazarte.
            </p>
            <div className="hero__actions">
              <button
                type="button"
                className="btn btn-primary"
                onClick={() =>
                  setLoginMessage(
                    'El inicio de sesión estará disponible en una próxima versión. Mientras tanto puedes recorrer el portal con datos de demostración.',
                  )
                }
              >
                <Icon name="login" />
                Iniciar sesión
              </button>
              <Link to="/requests/new" className="btn btn-secondary">
                Preparar una solicitud
              </Link>
            </div>
            <p className="hero__login-message" role="status">
              {loginMessage}
            </p>
          </div>

          <figure className="hero__visual">
            <div className="sample-stack">
            <div className="sample-card card" aria-hidden="true">
              <div className="sample-card__top">
                <Reference value="CF-000118" />
                <StatusBadge code={RequestStatus.MoreInformationRequired} />
              </div>
              <p className="sample-card__title">Ampliación de horario de la librería</p>
              <p className="sample-card__type">Licencia de actividad</p>
              <StatusTrack code={RequestStatus.MoreInformationRequired} label="Recorrido de ejemplo" />
              <dl className="sample-card__dates">
                <div>
                  <dt>Enviada</dt>
                  <dd>{formatDate('2026-11-28T11:05:00Z')}</dd>
                </div>
                <div>
                  <dt>Última actualización</dt>
                  <dd>{formatDate('2026-12-12T08:30:00Z')}</dd>
                </div>
              </dl>
            </div>
            </div>
            <figcaption>
              Así verás el seguimiento de cada solicitud: referencia, estado explicado con palabras y fechas clave.
            </figcaption>
          </figure>
        </div>
      </section>

      <section className="band" aria-labelledby="how-title">
        <div className="container">
          <h2 id="how-title">Cómo funciona</h2>
          <ol className="steps">
            {STEPS.map((step, i) => (
              <li key={step.title} className="steps__item">
                <span className="steps__number" aria-hidden="true">
                  {i + 1}
                </span>
                <h3>{step.title}</h3>
                <p>{step.text}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section className="container legend-section" aria-labelledby="legend-title">
        <div className="legend-section__intro">
          <h2 id="legend-title">Qué significa cada estado</h2>
          <p className="muted">
            Usamos un lenguaje claro para que sepas siempre qué está pasando y si te toca hacer algo.
          </p>
        </div>
        <ul className="legend">
          {PUBLIC_STATUS_LEGEND.map((status) => (
            <li key={status.label} className="legend__item">
              <span className={`status-badge status-badge--${status.tone}`}>
                <Icon name={status.icon} size={16} />
                {status.label}
              </span>
              <span>{status.hint}</span>
            </li>
          ))}
        </ul>
      </section>

      <div className="container">
        <div className="notice notice--neutral">
          <Icon name="info" />
          <p>
            Esta es una versión de demostración. Las solicitudes que ves son ficticias y lo que guardes se pierde al
            recargar la página.
          </p>
        </div>
      </div>
    </>
  )
}
