import type { Launch, LaunchOutcome } from '../types';

const OUTCOME_CLASSES: Record<LaunchOutcome, string> = {
  success: 'bg-success-surface text-success',
  'partial-failure': 'bg-partial-failure-surface text-partial-failure',
  failure: 'bg-failure-surface text-failure',
  pending: 'bg-muted-surface text-text-muted',
};

type Props = {
  status: Launch['status'];
};

export function StatusBadge({ status }: Props) {
  return (
    <span
      className={`rounded-full px-[9px] py-[3px] text-xs font-medium ${OUTCOME_CLASSES[status.outcome]}`}
    >
      {status.label}
    </span>
  );
}
