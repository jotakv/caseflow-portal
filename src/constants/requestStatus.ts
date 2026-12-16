/**
 * Único lugar del portal con los valores numéricos del choice al_requeststatus
 * y su correspondencia con el texto público (Spec v2, Sec. 6.1 y 14.1).
 *
 * Solo Draft = 120910000 está confirmado (docs/sdd/epic-03/README.md, Sec. 2.1).
 * El resto son marcadores con nombre: verificar en Dataverse antes de la iteración 3.
 * No escribir estos números en ningún otro archivo.
 */
export const RequestStatus = {
  Draft: 120910000,
  Submitted: 120910001, // TODO: verificar en Dataverse
  AssignedToOfficer: 120910002, // TODO: verificar en Dataverse
  InReview: 120910003, // TODO: verificar en Dataverse
  MoreInformationRequired: 120910004, // TODO: verificar en Dataverse
  AssignedToTechnician: 120910005, // TODO: verificar en Dataverse
  InProgress: 120910006, // TODO: verificar en Dataverse
  WorkCompleted: 120910007, // TODO: verificar en Dataverse
  ReturnedToTechnician: 120910008, // TODO: verificar en Dataverse
  PendingFinalDecision: 120910009, // TODO: verificar en Dataverse
  Approved: 120910010, // TODO: verificar en Dataverse
  Rejected: 120910011, // TODO: verificar en Dataverse
  Closed: 120910012, // TODO: verificar en Dataverse
} as const

export type RequestStatusKey = keyof typeof RequestStatus
export type RequestStatusCode = (typeof RequestStatus)[RequestStatusKey]

/** Tono visual; siempre acompañado de icono y texto, nunca solo color. */
export type StatusTone = 'neutral' | 'info' | 'warning' | 'success' | 'danger'

/** Etapa pública usada por el recorrido de estado. */
export type StatusStage = 'draft' | 'submitted' | 'processing' | 'resolved'

/** Icono asociado; cada estado se reconoce sin depender del color. */
export type StatusIcon = 'draft' | 'sent' | 'review' | 'process' | 'action' | 'approved' | 'rejected' | 'closed' | 'unknown'

export interface PublicStatus {
  /** Clave de traducción del texto público (src/i18n/locales/*.json). */
  labelKey: string
  /** Clave de la frase breve que explica qué significa para la persona solicitante. */
  hintKey: string
  icon: StatusIcon
  tone: StatusTone
  stage: StatusStage
}

const status = (id: string, icon: StatusIcon, tone: StatusTone, stage: StatusStage): PublicStatus => ({
  labelKey: `status.${id}.label`,
  hintKey: `status.${id}.hint`,
  icon,
  tone,
  stage,
})

const IN_PROCESS = status('inProcess', 'process', 'info', 'processing')

/**
 * Mapa único estado interno -> texto público. Los textos viven en los recursos
 * de idioma: Draft="Borrador", Submitted="Enviada", In Review="En revisión",
 * More Information Required="Pendiente de tu información", Approved="Aprobada",
 * Rejected="Rechazada", Closed="Cerrada"; el resto, "En tramitación".
 */
export const PUBLIC_STATUS: Record<RequestStatusKey, PublicStatus> = {
  Draft: status('draft', 'draft', 'neutral', 'draft'),
  Submitted: status('submitted', 'sent', 'info', 'submitted'),
  InReview: status('inReview', 'review', 'info', 'processing'),
  MoreInformationRequired: status('moreInfo', 'action', 'warning', 'processing'),
  Approved: status('approved', 'approved', 'success', 'resolved'),
  Rejected: status('rejected', 'rejected', 'danger', 'resolved'),
  Closed: status('closed', 'closed', 'neutral', 'resolved'),
  // Estados técnicos internos: se agrupan para no exponer el proceso interno.
  AssignedToOfficer: IN_PROCESS,
  AssignedToTechnician: IN_PROCESS,
  InProgress: IN_PROCESS,
  WorkCompleted: IN_PROCESS,
  ReturnedToTechnician: IN_PROCESS,
  PendingFinalDecision: IN_PROCESS,
}

const UNKNOWN_STATUS = status('unknown', 'unknown', 'neutral', 'processing')

const KEY_BY_CODE = new Map<number, RequestStatusKey>(
  (Object.keys(RequestStatus) as RequestStatusKey[]).map((key) => [RequestStatus[key], key]),
)

/** Devuelve el estado público para un valor del choice; nunca expone el código. */
export function getPublicStatus(code: number | null | undefined): PublicStatus {
  const key = code == null ? undefined : KEY_BY_CODE.get(code)
  return key ? PUBLIC_STATUS[key] : UNKNOWN_STATUS
}

/** Estados públicos distintos, en orden, para la leyenda de la portada. */
export const PUBLIC_STATUS_LEGEND: PublicStatus[] = [
  PUBLIC_STATUS.Draft,
  PUBLIC_STATUS.Submitted,
  PUBLIC_STATUS.InReview,
  IN_PROCESS,
  PUBLIC_STATUS.MoreInformationRequired,
  PUBLIC_STATUS.Approved,
  PUBLIC_STATUS.Rejected,
  PUBLIC_STATUS.Closed,
]
