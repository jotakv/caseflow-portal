/**
 * Interfaz de servicio del portal. La UI depende solo de `RequestService` y de los
 * modelos de vista; nunca de nombres lógicos de Dataverse.
 *
 * Iteración 1: implementación simulada en memoria (mockRequestService).
 * Iteración 3: sustituir por una implementación con Power Pages Web API
 *   - GET /_api/al_requesttypes?$select=al_requesttypeid,al_name,al_description,
 *         al_isactive,al_portalenabled,al_validfrom,al_validto
 *         &$filter=al_isactive eq true and al_portalenabled eq true
 *   - GET /_api/al_requests?$select=al_requestid,al_requestnumber,al_name,
 *         _al_requesttypeid_value,al_description,al_requeststatus,al_submittedon,
 *         al_laststatuschangedon&$orderby=al_laststatuschangedon desc
 *   - POST /_api/al_requests (al_requesttypeid@odata.bind) para el borrador.
 * La asociación con el contact autenticado (al_applicantcontactid) se hace en
 * servidor; el cliente nunca la envía.
 */
import { FORMATTED_VALUE, type AlRequest, type AlRequestType } from '../types/dataverse'
import { RequestStatus } from '../constants/requestStatus'
import { mockRequests, mockRequestTypes } from '../data/mockData'

/** Tipo de solicitud tal como lo ve el portal. */
export interface RequestTypeOption {
  id: string
  name: string
  description: string | null
}

/** Solicitud tal como la ve el portal. */
export interface RequestView {
  id: string
  /** Referencia pública; null mientras es borrador. */
  reference: string | null
  subject: string
  requestTypeName: string | null
  description: string | null
  /** Valor del choice; traducir siempre con getPublicStatus(). */
  statusCode: number
  submittedOn: string | null
  lastStatusChangeOn: string | null
}

export interface DraftInput {
  requestTypeId: string
  subject: string
  description: string
}

export interface RequestService {
  /** Tipos activos, habilitados para el portal y vigentes. */
  listPortalRequestTypes(): Promise<RequestTypeOption[]>
  /** Solicitudes de la persona autenticada, la más reciente primero. */
  listMyRequests(): Promise<RequestView[]>
  /** Devuelve null si no existe o no es accesible (sin distinguir ambos casos). */
  getMyRequest(id: string): Promise<RequestView | null>
  /** Guarda un borrador (estado Draft). */
  saveDraft(input: DraftInput): Promise<RequestView>
}

export const SUBJECT_MAX_LENGTH = 150

/** Regla de catálogo: activo, habilitado para el portal y vigente si hay fechas. */
export function isAvailableInPortal(type: AlRequestType, now: Date = new Date()): boolean {
  if (!type.al_isactive || !type.al_portalenabled) return false
  if (type.al_validfrom && new Date(type.al_validfrom) > now) return false
  if (type.al_validto && new Date(type.al_validto) < now) return false
  return true
}

export function toRequestView(record: AlRequest): RequestView {
  return {
    id: record.al_requestid,
    reference: record.al_requestnumber,
    subject: record.al_name,
    requestTypeName: record[`_al_requesttypeid_value${FORMATTED_VALUE}`] ?? null,
    description: record.al_description,
    statusCode: record.al_requeststatus,
    submittedOn: record.al_submittedon,
    lastStatusChangeOn: record.al_laststatuschangedon,
  }
}

const byLastChangeDesc = (a: RequestView, b: RequestView) =>
  (b.lastStatusChangeOn ?? '').localeCompare(a.lastStatusChangeOn ?? '')

/** Simula la latencia de red para poder ver los estados de carga. */
const delay = (ms = 250) => new Promise((resolve) => setTimeout(resolve, ms))

function createMockRequestService(): RequestService {
  // Copia en memoria: los borradores guardados se pierden al recargar.
  const requests: AlRequest[] = mockRequests.map((r) => ({ ...r }))

  return {
    async listPortalRequestTypes() {
      await delay()
      return mockRequestTypes
        .filter((t) => isAvailableInPortal(t))
        .map((t) => ({ id: t.al_requesttypeid, name: t.al_name, description: t.al_description }))
        .sort((a, b) => a.name.localeCompare(b.name, 'es'))
    },

    async listMyRequests() {
      await delay()
      return requests.map(toRequestView).sort(byLastChangeDesc)
    },

    async getMyRequest(id) {
      await delay()
      const record = requests.find((r) => r.al_requestid === id)
      return record ? toRequestView(record) : null
    },

    async saveDraft(input) {
      await delay(400)
      const type = mockRequestTypes.find((t) => t.al_requesttypeid === input.requestTypeId)
      if (!type || !isAvailableInPortal(type)) {
        throw new Error('El tipo de solicitud seleccionado no está disponible.')
      }
      const record: AlRequest = {
        al_requestid: crypto.randomUUID(),
        al_requestnumber: null,
        al_name: input.subject.trim(),
        _al_requesttypeid_value: type.al_requesttypeid,
        [`_al_requesttypeid_value${FORMATTED_VALUE}`]: type.al_name,
        al_description: input.description.trim(),
        al_requeststatus: RequestStatus.Draft,
        al_submittedon: null,
        al_laststatuschangedon: new Date().toISOString(),
      }
      requests.push(record)
      return toRequestView(record)
    },
  }
}

/** Instancia usada por la UI. La iteración 3 solo cambia esta línea y su implementación. */
export const requestService: RequestService = createMockRequestService()
