import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import Icon from '../components/Icon'
import StatusBadge from '../components/StatusBadge'
import { useDocumentTitle } from '../hooks/useDocumentTitle'
import { formatDate } from '../lib/format'
import { requestService, type RequestView } from '../services/requestService'

type LoadState = { status: 'loading' } | { status: 'error' } | { status: 'ready'; items: RequestView[] }

const COLUMNS = ['Referencia', 'Asunto', 'Tipo', 'Estado', 'Fecha de envío', 'Última actualización'] as const

export default function MyRequests() {
  useDocumentTitle('Mis solicitudes')
  const [state, setState] = useState<LoadState>({ status: 'loading' })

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
          <p className="eyebrow">Mis solicitudes</p>
          <h1>Tus solicitudes</h1>
          <p className="lead">Consulta el estado de cada solicitud y abre su detalle para ver toda la información.</p>
        </div>
        <Link to="/requests/new" className="btn btn-primary">
          <Icon name="plus" />
          Nueva solicitud
        </Link>
      </header>

      {state.status === 'error' ? (
        <div className="notice notice--danger" role="alert">
          <Icon name="alert" />
          <p>No hemos podido cargar tus solicitudes. Recarga la página o inténtalo de nuevo más tarde.</p>
        </div>
      ) : state.status === 'ready' && state.items.length === 0 ? (
        <div className="notice notice--neutral">
          <Icon name="list" />
          <div>
            <p>Todavía no tienes solicitudes.</p>
            <Link to="/requests/new">Prepara tu primera solicitud</Link>
          </div>
        </div>
      ) : (
        <div className="card table-card">
          <table className="data-table" aria-busy={state.status === 'loading'} aria-describedby="tabla-resumen">
            <caption id="tabla-resumen" className="visually-hidden">
              {state.status === 'ready'
                ? `Tus solicitudes: ${state.items.length}. La más reciente primero.`
                : 'Cargando tus solicitudes'}
            </caption>
            <thead>
              <tr>
                {COLUMNS.map((c) => (
                  <th key={c} scope="col">
                    {c}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {state.status === 'loading'
                ? [0, 1, 2].map((row) => (
                    <tr key={row}>
                      {COLUMNS.map((c) => (
                        <td key={c} data-label={c}>
                          <span className="skeleton" />
                        </td>
                      ))}
                    </tr>
                  ))
                : state.items.map((r) => (
                    <tr key={r.id}>
                      <td data-label="Referencia">
                        {r.reference ? (
                          /* bidi-fixed: la referencia es un identificador de máquina; verify=ltr,rtl */
                          <span className="ref" dir="ltr">
                            {r.reference}
                          </span>
                        ) : (
                          <span className="muted">Sin asignar</span>
                        )}
                      </td>
                      <td data-label="Asunto" className="cell-subject">
                        <Link to={`/requests/${r.id}`} className="subject-link">
                          <bdi>{r.subject}</bdi>
                          <span className="visually-hidden">, ver detalle</span>
                        </Link>
                      </td>
                      <td data-label="Tipo">{r.requestTypeName ?? <span className="muted">Sin tipo</span>}</td>
                      <td data-label="Estado">
                        <StatusBadge code={r.statusCode} />
                      </td>
                      <td data-label="Fecha de envío" className="col-date">
                        {r.submittedOn ? formatDate(r.submittedOn) : <span className="muted">Sin enviar</span>}
                      </td>
                      <td data-label="Última actualización" className="col-date">
                        {formatDate(r.lastStatusChangeOn, '—')}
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
