type Props = {
  title: string;
  message: string;
  actionLabel: string;
  onAction: () => void;
  /** "alert" makes screen readers announce it straight away, e.g. for errors */
  role?: 'alert' | 'status';
};

/** A centred message with one action, for error, crash and empty states. */
export function StateMessage({
  title,
  message,
  actionLabel,
  onAction,
  role,
}: Props) {
  return (
    <div
      role={role}
      className="rounded-[20px] border border-dashed border-border-strong px-4 py-16 text-center"
    >
      <h2 className="mb-1.5 text-[17px] font-semibold">{title}</h2>
      <p className="mb-4.5 text-sm text-text-muted">{message}</p>
      <button
        type="button"
        onClick={onAction}
        className="h-11 cursor-pointer rounded-xl border border-border-strong bg-surface px-4.5 font-medium hover:bg-muted-surface"
      >
        {actionLabel}
      </button>
    </div>
  );
}
