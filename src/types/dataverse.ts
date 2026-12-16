/**
 * Forma de los registros de Dataverse que usa el portal (publisher Allsetic, prefijo al_).
 * Fuente: docs/sdd/epic-03/README.md, Sec. 2.1 (repositorio de conocimiento CaseFlow).
 *
 * Los tipos reproducen la forma de respuesta de Power Pages Web API (OData):
 * un lookup llega como `_<columna>_value` y su nombre visible como anotación
 * `@OData.Community.Display.V1.FormattedValue`. Así, la iteración 3 solo
 * sustituye la implementación del servicio, no estos tipos ni la UI.
 *
 * Solo se declaran las columnas autorizadas para el portal. No añadir
 * ownerid, al_routingkey, al_priority, al_sourcechannel,
 * al_defaultofficerteamid, al_defaultapproverteamid ni tablas internas.
 */

import type { RequestStatusCode } from '../constants/requestStatus'

/** Anotación OData con el valor formateado (nombre visible) de un lookup. */
export const FORMATTED_VALUE = '@OData.Community.Display.V1.FormattedValue'

/** Tabla al_requesttype (entity set al_requesttypes): tipo de solicitud. */
export interface AlRequestType {
  al_requesttypeid: string
  al_name: string
  al_description: string | null
  al_isactive: boolean
  al_portalenabled: boolean
  /** ISO 8601; null si no está informada. */
  al_validfrom: string | null
  /** ISO 8601; null si no está informada. */
  al_validto: string | null
}

/** Tabla al_request (entity set al_requests): solicitud. */
export interface AlRequest {
  al_requestid: string
  /** Referencia pública (p. ej. "CF-000123"); null mientras es borrador. */
  al_requestnumber: string | null
  /** Asunto. */
  al_name: string
  /** Lookup a al_requesttype (forma Web API). */
  _al_requesttypeid_value: string | null
  '_al_requesttypeid_value@OData.Community.Display.V1.FormattedValue'?: string
  al_description: string | null
  /** Choice al_requeststatus. Valores en constants/requestStatus.ts. */
  al_requeststatus: RequestStatusCode | number
  /** ISO 8601; null si aún no se ha enviado. */
  al_submittedon: string | null
  /** ISO 8601. */
  al_laststatuschangedon: string | null
}

/*
 * contact: la persona solicitante se enlaza desde al_request.al_applicantcontactid
 * (relación al_contact_request_applicant). En esta iteración no se muestra ni se
 * edita, y su asociación se hará siempre en servidor (US-04.2), nunca desde el cliente.
 */
