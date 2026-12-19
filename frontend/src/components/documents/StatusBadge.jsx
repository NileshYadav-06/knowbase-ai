const statuses = {
  uploading: { label: "Uploading", classes: "bg-warning/10 text-warning" },
  processing: { label: "Processing", classes: "bg-warning/10 text-warning" },
  ready: { label: "Ready", classes: "bg-primary-soft text-primary-hover" },
  failed: { label: "Failed", classes: "bg-danger-soft text-danger" },
  deleting: { label: "Deleting", classes: "bg-border text-muted" },
};

export function StatusBadge({ status }) {
  const { label, classes } = statuses[status];
  return <span className={`rounded-full px-2.5 py-1 text-xs font-medium ${classes}`}>{label}</span>;
}
