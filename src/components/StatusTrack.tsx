import { getPublicStatus, type StatusStage } from '../constants/requestStatus'
import Icon from './Icon'

const STEPS: { stage: StatusStage; label: string }[] = [
  { stage: 'draft', label: 'Borrador' },
  { stage: 'submitted', label: 'Enviada' },
  { stage: 'processing', label: 'En tramitación' },
  { stage: 'resolved', label: 'Resuelta' },
]

const STATE_TEXT = { done: 'Completado', current: 'Paso actual', todo: 'Pendiente' } as const

/** Recorrido de estado: cada hito se describe con texto e icono, no solo con color. */
export default function StatusTrack({ code, label = 'Recorrido de la solicitud' }: { code: number; label?: string }) {
  const current = STEPS.findIndex((s) => s.stage === getPublicStatus(code).stage)
  return (
    <ol className="status-track" aria-label={label}>
      {STEPS.map((step, index) => {
        const state = index < current ? 'done' : index === current ? 'current' : 'todo'
        return (
          <li
            key={step.stage}
            className="status-track__step"
            data-state={state}
            aria-current={state === 'current' ? 'step' : undefined}
          >
            <span className="status-track__dot">
              {state === 'done' ? <Icon name="check" size={16} /> : <span aria-hidden="true">{index + 1}</span>}
            </span>
            <span className="status-track__text">
              {step.label}
              <span className="status-track__state">{STATE_TEXT[state]}</span>
            </span>
          </li>
        )
      })}
    </ol>
  )
}
