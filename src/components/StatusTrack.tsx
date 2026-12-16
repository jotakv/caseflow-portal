import { useTranslation } from 'react-i18next'
import { getPublicStatus, type StatusStage } from '../constants/requestStatus'
import Icon from './Icon'

const STEPS: { stage: StatusStage; key: string }[] = [
  { stage: 'draft', key: 'track.steps.draft' },
  { stage: 'submitted', key: 'track.steps.submitted' },
  { stage: 'processing', key: 'track.steps.processing' },
  { stage: 'resolved', key: 'track.steps.resolved' },
]

/** Recorrido de estado: cada hito se describe con texto e icono, no solo con color. */
export default function StatusTrack({ code, label }: { code: number; label?: string }) {
  const { t } = useTranslation()
  const current = STEPS.findIndex((s) => s.stage === getPublicStatus(code).stage)
  return (
    <ol className="status-track" aria-label={label ?? t('track.label')}>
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
              {t(step.key)}
              <span className="status-track__state">{t(`track.state.${state}`)}</span>
            </span>
          </li>
        )
      })}
    </ol>
  )
}
