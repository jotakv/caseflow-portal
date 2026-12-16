import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import Icon from '../components/Icon'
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
  const { id = '' } = useParams()
  const [state, setState] = useState<LoadState>({ status: 'loading' })
  useDocumentTitle(
    state.status === 'ready'
      ? state.request.reference
        ? `Solicitud ${state.request.reference}`
        : 'Borrador de solicitud'
      : 'Detalle de solicitud',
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
        Volver a Mis solicitudes
      </Link>

      {state.status === 'loading' ? (
        <div aria-busy="true">
          <h1>Detalle de solicitud</h1>
          <p className="visually-hidden" role="status">
            Cargando la solicitud
          </p>
          <div className="card detail-section">
            <span className="skeleton" style={{ inlineSize: '40%' }} />
            <br />
            <span className="skeleton" style={{ inlineSize: '80%' }} />
          </div>
        </div>
      ) : state.status === 'not-found' ? (
        <>
          <h1>Solicitud no disponible</h1>
          <div className="notice notice--neutral">
            <Icon name="info" />
            <p>
              No encontramos esta solicitud entre las tuyas. Comprueba el enlace o vuelve a{' '}
              <Link to="/requests">Mis solicitudes</Link>.
            </p>
          </div>
        </>
      ) : state.status === 'error' ? (
        <>
          <h1>Detalle de solicitud</h1>
          <div className="notice notice--danger" role="alert">
            <Icon name="alert" />
            <p>No hemos podido cargar la solicitud. Inténtalo de nuevo más tarde.</p>
          </div>
        </>
      ) : (
        <Detail request={state.request} />
      )}
    </div>
  )
}

function Detail({ request }: { request: RequestView }) {
  const status = getPublicStatus(request.statusCode)
  return (
    <>
      <header className="page-header">
        <p className="eyebrow">
          {request.reference ? (
            <>
              Referencia{' '}
              {/* bidi-fixed: la referencia es un identificador de máquina; verify=ltr,rtl */}
              <span className="ref" dir="ltr">
                {request.reference}
              </span>
            </>
          ) : (
            'Borrador sin referencia'
          )}
        </p>
        <div className="title-row">
          <h1 style={{ margin: 0 }}>
            <bdi>{request.subject}</bdi>
          </h1>
          <StatusBadge code={request.statusCode} />
        </div>
      </header>

      <section className="card detail-track" aria-labelledby="estado-title">
        <h2 id="estado-title">
          Estado: {status.label}. <span className="muted">{status.hint}</span>
        </h2>
        <StatusTrack code={request.statusCode} />
      </section>

      <div className="detail-grid">
        <section className="card detail-section" aria-labelledby="descripcion-title">
          <h2 id="descripcion-title">Descripción</h2>
          <p className="description-text" dir="auto">
            {request.description || <span className="muted">Sin descripción.</span>}
          </p>
        </section>

        <section className="card detail-section" aria-labelledby="datos-title">
          <h2 id="datos-title">Datos de la solicitud</h2>
          <dl className="facts">
            <div>
              <dt>Referencia</dt>
              <dd>
                {request.reference ? (
                  /* bidi-fixed: la referencia es un identificador de máquina; verify=ltr,rtl */
                  <span className="ref" dir="ltr">
                    {request.reference}
                  </span>
                ) : (
                  'Se asignará al enviarla'
                )}
              </dd>
            </div>
            <div>
              <dt>Tipo de solicitud</dt>
              <dd>{request.requestTypeName ?? 'Sin tipo'}</dd>
            </div>
            <div>
              <dt>Fecha de envío</dt>
              <dd>{formatDateTime(request.submittedOn, 'Todavía no se ha enviado')}</dd>
            </div>
            <div>
              <dt>Última actualización</dt>
              <dd>{formatDateTime(request.lastStatusChangeOn, '—')}</dd>
            </div>
          </dl>
        </section>
      </div>
    </>
  )
}
