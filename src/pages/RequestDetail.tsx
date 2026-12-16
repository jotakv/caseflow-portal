import { useEffect, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Link, useParams } from 'react-router-dom'
import Icon from '../components/Icon'
import Reference from '../components/Reference'
import StatusBadge from '../components/StatusBadge'
import StatusTrack from '../components/StatusTrack'
import { getPublicStatus } from '../constants/requestStatus'
import { useDocumentTitle } from '../hooks/useDocumentTitle'
import { formatDateTime } from '../lib/format'
import { requestService, type RequestView } from '../services/requestService'

type LoadState =
  | { status: 'loading' }
  | { status: 'error' }
  | { status: 'not-found' }
  | { status: 'ready'; request: RequestView }

export default function RequestDetail() {
  const { t } = useTranslation()
  const { id = '' } = useParams()
  const [state, setState] = useState<LoadState>({ status: 'loading' })
  useDocumentTitle(
    state.status === 'ready'
      ? state.request.reference
        ? t('detail.titleWithReference', { reference: state.request.reference })
        : t('detail.titleDraft')
      : t('detail.title'),
  )

  useEffect(() => {
    let active = true
    setState({ status: 'loading' })
    requestService
      .getMyRequest(id)
      .then((request) => active && setState(request ? { status: 'ready', request } : { status: 'not-found' }))
      .catch(() => active && setState({ status: 'error' }))
    return () => {
      active = false
    }
  }, [id])

  return (
    <div className="container page">
      <Link to="/requests" className="back-link">
        <Icon name="back" />
        {t('detail.back')}
      </Link>

      {state.status === 'loading' ? (
        <div aria-busy="true">
          <h1>{t('detail.title')}</h1>
          <p className="visually-hidden" role="status">
            {t('detail.loading')}
          </p>
          <div className="card detail-section skeleton-stack">
            <span className="skeleton skeleton--short" />
            <span className="skeleton" />
          </div>
        </div>
      ) : state.status === 'not-found' ? (
        <>
          <h1>{t('detail.notFoundTitle')}</h1>
          <div className="notice notice--neutral">
            <Icon name="info" />
            <p>
              {t('detail.notFoundBefore')} <Link to="/requests">{t('detail.notFoundLink')}</Link>.
            </p>
          </div>
        </>
      ) : state.status === 'error' ? (
        <>
          <h1>{t('detail.title')}</h1>
          <div className="notice notice--danger" role="alert">
            <Icon name="alert" />
            <p>{t('detail.loadError')}</p>
          </div>
        </>
      ) : (
        <Detail request={state.request} />
      )}
    </div>
  )
}

function Detail({ request }: { request: RequestView }) {
  const { t, i18n } = useTranslation()
  const status = getPublicStatus(request.statusCode)
  const dateTime = (iso: string | null, empty: string) => (iso ? formatDateTime(iso, i18n.language) : empty)

  return (
    <>
      <header className="page-header">
        <p className="eyebrow">
          {request.reference ? (
            <>
              {t('detail.referenceLabel')} <Reference value={request.reference} />
            </>
          ) : (
            t('detail.draftNoReference')
          )}
        </p>
        <div className="title-row">
          <h1 className="title-row__heading">
            <bdi>{request.subject}</bdi>
          </h1>
          <StatusBadge code={request.statusCode} />
        </div>
      </header>

      <section className="card detail-track" aria-labelledby="estado-title">
        <h2 id="estado-title">
          {t('detail.statusHeading', { status: t(status.labelKey) })} <span className="muted">{t(status.hintKey)}</span>
        </h2>
        <StatusTrack code={request.statusCode} />
      </section>

      <div className="detail-grid">
        <section className="card detail-section" aria-labelledby="descripcion-title">
          <h2 id="descripcion-title">{t('detail.description')}</h2>
          <p className="description-text" dir="auto">
            {request.description || <span className="muted">{t('common.noDescription')}</span>}
          </p>
        </section>

        <section className="card detail-section" aria-labelledby="datos-title">
          <h2 id="datos-title">{t('detail.data')}</h2>
          <dl className="facts">
            <div>
              <dt>{t('detail.reference')}</dt>
              <dd>{request.reference ? <Reference value={request.reference} /> : t('detail.referencePending')}</dd>
            </div>
            <div>
              <dt>{t('detail.type')}</dt>
              <dd>{request.requestTypeName ? <bdi>{request.requestTypeName}</bdi> : t('common.noType')}</dd>
            </div>
            <div>
              <dt>{t('detail.submittedOn')}</dt>
              <dd>{dateTime(request.submittedOn, t('detail.notSubmittedYet'))}</dd>
            </div>
            <div>
              <dt>{t('detail.updatedOn')}</dt>
              <dd>{dateTime(request.lastStatusChangeOn, t('common.empty'))}</dd>
            </div>
          </dl>
        </section>
      </div>
    </>
  )
}
