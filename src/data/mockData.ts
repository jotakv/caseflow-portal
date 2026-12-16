/**
 * SAMPLE CONTENT: único módulo de datos simulados del portal (iteración 1).
 * Usa los nombres lógicos de Dataverse y la forma de Power Pages Web API.
 * Se eliminará cuando la iteración 3 conecte el servicio con Dataverse.
 * Los GUID son ficticios y no corresponden a ningún entorno.
 */
import { FORMATTED_VALUE, type AlRequest, type AlRequestType } from '../types/dataverse'
import { RequestStatus } from '../constants/requestStatus'

export const mockRequestTypes: AlRequestType[] = [
  {
    al_requesttypeid: '00000000-0000-4000-8000-000000000001',
    al_name: 'Licencia de actividad',
    al_description: 'Autorización para iniciar o modificar una actividad en un local.',
    al_isactive: true,
    al_portalenabled: true,
    al_validfrom: '2026-01-01T00:00:00Z',
    al_validto: null,
  },
  {
    al_requesttypeid: '00000000-0000-4000-8000-000000000002',
    al_name: 'Licencia de obra menor',
    al_description: 'Obras sencillas de reforma o mantenimiento sin cambios estructurales.',
    al_isactive: true,
    al_portalenabled: true,
    al_validfrom: null,
    al_validto: null,
  },
  {
    // No habilitado para el portal: no debe aparecer en el selector.
    al_requesttypeid: '00000000-0000-4000-8000-000000000003',
    al_name: 'Ocupación de vía pública',
    al_description: 'Uso temporal del espacio público. Solo se tramita de forma presencial.',
    al_isactive: true,
    al_portalenabled: false,
    al_validfrom: null,
    al_validto: null,
  },
]

const typeName = (id: string) => mockRequestTypes.find((t) => t.al_requesttypeid === id)?.al_name

function lookup(id: string): Pick<AlRequest, '_al_requesttypeid_value'> & Record<string, string> {
  return {
    _al_requesttypeid_value: id,
    [`_al_requesttypeid_value${FORMATTED_VALUE}`]: typeName(id) ?? '',
  }
}

export const mockRequests: AlRequest[] = [
  {
    al_requestid: '10000000-0000-4000-8000-000000000001',
    al_requestnumber: null,
    al_name: 'Apertura de cafetería en la calle Mayor',
    ...lookup('00000000-0000-4000-8000-000000000001'),
    al_description:
      'Quiero abrir una cafetería con 20 plazas en un local que antes era una tienda de ropa. Todavía estoy reuniendo los planos.',
    al_requeststatus: RequestStatus.Draft,
    al_submittedon: null,
    al_laststatuschangedon: '2026-12-14T17:20:00Z',
  },
  {
    al_requestid: '10000000-0000-4000-8000-000000000002',
    al_requestnumber: 'CF-000123',
    al_name: 'Cambio de suelo en cocina y baño',
    ...lookup('00000000-0000-4000-8000-000000000002'),
    al_description:
      'Sustitución del pavimento de cocina y baño en una vivienda de 70 m². No se modifican tabiques ni instalaciones.',
    al_requeststatus: RequestStatus.Submitted,
    al_submittedon: '2026-12-10T09:42:00Z',
    al_laststatuschangedon: '2026-12-10T09:42:00Z',
  },
  {
    al_requestid: '10000000-0000-4000-8000-000000000003',
    al_requestnumber: 'CF-000118',
    al_name: 'Ampliación de horario de la librería',
    ...lookup('00000000-0000-4000-8000-000000000001'),
    al_description:
      'Solicito ampliar el horario de apertura de la librería hasta las 22:00 los viernes y sábados.',
    al_requeststatus: RequestStatus.MoreInformationRequired,
    al_submittedon: '2026-11-28T11:05:00Z',
    al_laststatuschangedon: '2026-12-12T08:30:00Z',
  },
  {
    al_requestid: '10000000-0000-4000-8000-000000000004',
    al_requestnumber: 'CF-000097',
    al_name: 'Sustitución de ventanas en fachada interior',
    ...lookup('00000000-0000-4000-8000-000000000002'),
    al_description:
      'Cambio de cuatro ventanas de aluminio por otras de PVC en el patio interior, manteniendo huecos y color.',
    al_requeststatus: RequestStatus.Approved,
    al_submittedon: '2026-11-03T15:10:00Z',
    al_laststatuschangedon: '2026-11-25T12:00:00Z',
  },
]
