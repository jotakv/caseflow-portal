import { useEffect, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Link } from 'react-router-dom'
import Icon from '../components/Icon'
import Reference from '../components/Reference'
import StatusBadge from '../components/StatusBadge'
import { useDocumentTitle } from '../hooks/useDocumentTitle'
import { formatDate } from '../lib/format'
import { requestService, type RequestView } from '../services/requestService'

type LoadState = { status: 'loading' } | { status: 'error' } | { status: 'ready'; items: RequestView[] }

const COLUMNS = ['reference', 'subject', 'type', 'status', 'submittedOn', 'updatedOn'] as const

export default function MyRequests() {
  const { t, i18n } = useTranslation()
  useDocumentTitle(t('myRequests.title'))
  const [state, setState] = useState<LoadState>({ status: 'loading' })
  const col = (c: (typeof COLUMNS)[number]) => t(`myRequests.columns.${c}`)

  useEffect(() => {
    let active = true
    requestService
      .listMyRequests()
      .then((items) => active && setState({ status: 'ready', items }))
      .catch(() => active && setState({ status: 'error' }))
    return () => {
      active = false
    }
  }, [])

  return (
    <div className="container page">
      <header className="page-header page-header__row">
        <div>
          <p className="eyebrow">{t('myRequests.title')}</p>
          <h1 id="mis-solicitudes-titulo">{t('myRequests.heading')}</h1>
          <p className="lead">{t('myRequests.lead')}</p>
        </div>
        <Link to="/requests/new" className="btn btn-primary">
          <Icon name="plus" />
          {t('myRequests.newRequest')}
        </Link>
      </header>

      {state.status === 'error' ? (
        <div className="notice notice--danger" role="alert">
          <Icon name="alert" />
          <p>{t('myRequests.loadError')}</p>
        </div>
      ) : state.status === 'ready' && state.items.length === 0 ? (
        <div className="notice notice--neutral">
          <Icon name="list" />
          <div>
            <p>{t('myRequests.empty')}</p>
            <Link to="/requests/new">{t('myRequests.emptyAction')}</Link>
          </div>
        </div>
      ) : (
        <div className="card table-card" role="region" aria-labelledby="mis-solicitudes-titulo" tabIndex={0}>
          <table className="data-table" aria-busy={state.status === 'loading'} aria-describedby="tabla-resumen">
            <caption id="tabla-resumen" className="visually-hidden">
              {state.status === 'ready'
                ? t('myRequests.caption', { count: state.items.length })
                : t('myRequests.captionLoading')}
            </caption>
            <thead>
              <tr>
                {COLUMNS.map((c) => (
                  <th key={c} scope="col">
                    {col(c)}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {state.status === 'loading'
                ? [0, 1, 2].map((row) => (
                    <tr key={row}>
                      {COLUMNS.map((c) => (
                        <td key={c} data-label={col(c)}>
                          <span className="skeleton" />
                        </td>
                      ))}
                    </tr>
                  ))
                : state.items.map((r) => (
                    <tr key={r.id}>
                      <td data-label={col('reference')}>
                        {r.reference ? <Reference value={r.reference} /> : <span className="muted">{t('common.unassigned')}</span>}
                      </td>
                      <td data-label={col('subject')} className="cell-subject">
                        <Link to={`/requests/${r.id}`} className="subject-link">
                          <bdi>{r.subject}</bdi>
                          <span className="visually-hidden">{t('myRequests.viewDetail')}</span>
                        </Link>
                      </td>
                      <td data-label={col('type')}>
                        {r.requestTypeName ? <bdi>{r.requestTypeName}</bdi> : <span className="muted">{t('common.noType')}</span>}
                      </td>
                      <td data-label={col('status')}>
                        <StatusBadge code={r.statusCode} />
                      </td>
                      <td data-label={col('submittedOn')} className="col-date">
                        {r.submittedOn ? (
                          formatDate(r.submittedOn, i18n.language)
                        ) : (
                          <span className="muted">{t('common.notSubmitted')}</span>
                        )}
                      </td>
                      <td data-label={col('updatedOn')} className="col-date">
                        {r.lastStatusChangeOn ? formatDate(r.lastStatusChangeOn, i18n.language) : t('common.empty')}
                      </td>
                    </tr>
                  ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  )
}
