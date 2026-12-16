import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Link } from 'react-router-dom'
import Icon from '../components/Icon'
import Reference from '../components/Reference'
import StatusBadge from '../components/StatusBadge'
import StatusTrack from '../components/StatusTrack'
import { PUBLIC_STATUS_LEGEND, RequestStatus } from '../constants/requestStatus'
import { useDocumentTitle } from '../hooks/useDocumentTitle'
import { formatDate } from '../lib/format'
import './Home.css'

const STEP_KEYS = ['prepare', 'submit', 'follow'] as const

export default function Home() {
  const { t, i18n } = useTranslation()
  useDocumentTitle()
  const [showLoginMessage, setShowLoginMessage] = useState(false)

  return (
    <>
      <section className="hero" aria-labelledby="hero-title">
        <div className="container hero__inner">
          <div className="hero__copy">
            <p className="eyebrow">{t('home.eyebrow')}</p>
            <h1 id="hero-title" className="hero__title">
              {t('home.title')}
            </h1>
            <p className="lead">{t('home.lead')}</p>
            <div className="hero__actions">
              <button type="button" className="btn btn-primary" onClick={() => setShowLoginMessage(true)}>
                <Icon name="login" />
                {t('home.login')}
              </button>
              <Link to="/requests/new" className="btn btn-secondary">
                {t('home.prepare')}
              </Link>
            </div>
            <p className="hero__login-message" role="status">
              {showLoginMessage ? t('home.loginMessage') : ''}
            </p>
          </div>

          <figure className="hero__visual">
            <div className="sample-stack">
              {/* SAMPLE CONTENT: ficha de ejemplo; asunto y tipo son datos ilustrativos, no textos de interfaz. */}
              <div className="sample-card card" aria-hidden="true">
                <div className="sample-card__top">
                  <Reference value="CF-000118" />
                  <StatusBadge code={RequestStatus.MoreInformationRequired} />
                </div>
                <p className="sample-card__title">Ampliación de horario de la librería</p>
                <p className="sample-card__type">Licencia de actividad</p>
                <StatusTrack code={RequestStatus.MoreInformationRequired} label={t('track.sampleLabel')} />
                <dl className="sample-card__dates">
                  <div>
                    <dt>{t('home.sampleSubmitted')}</dt>
                    <dd>{formatDate('2026-11-28T11:05:00Z', i18n.language)}</dd>
                  </div>
                  <div>
                    <dt>{t('home.sampleUpdated')}</dt>
                    <dd>{formatDate('2026-12-12T08:30:00Z', i18n.language)}</dd>
                  </div>
                </dl>
              </div>
            </div>
            <figcaption>{t('home.sampleCaption')}</figcaption>
          </figure>
        </div>
      </section>

      <section className="band" aria-labelledby="how-title">
        <div className="container">
          <h2 id="how-title">{t('home.howTitle')}</h2>
          <ol className="steps">
            {STEP_KEYS.map((key, i) => (
              <li key={key} className="steps__item">
                <span className="steps__number" aria-hidden="true">
                  {i + 1}
                </span>
                <h3>{t(`home.steps.${key}.title`)}</h3>
                <p>{t(`home.steps.${key}.text`)}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section className="container legend-section" aria-labelledby="legend-title">
        <div className="legend-section__intro">
          <h2 id="legend-title">{t('home.legendTitle')}</h2>
          <p className="muted">{t('home.legendText')}</p>
        </div>
        <ul className="legend">
          {PUBLIC_STATUS_LEGEND.map((status) => (
            <li key={status.labelKey} className="legend__item">
              <StatusBadge status={status} />
              <span>{t(status.hintKey)}</span>
            </li>
          ))}
        </ul>
      </section>

      <div className="container">
        <div className="notice notice--neutral">
          <Icon name="info" />
          <p>{t('home.demoNotice')}</p>
        </div>
      </div>
    </>
  )
}
