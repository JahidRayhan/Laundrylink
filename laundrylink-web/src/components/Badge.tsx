interface BadgeProps {
  label: string;
  tone?: "success" | "warning" | "danger" | "neutral" | "denim";
}

const toneClasses: Record<string, string> = {
  success: "bg-success/10 text-success border-success/30",
  warning: "bg-warning/10 text-warning border-warning/30",
  danger: "bg-danger/10 text-danger border-danger/30",
  neutral: "bg-ink/5 text-ink-soft border-ink/10",
  denim: "bg-denim-50 text-denim-600 border-denim-100",
};

export default function Badge({ label, tone = "neutral" }: BadgeProps) {
  return (
    <span
      className={`inline-flex items-center px-2.5 py-1 rounded-full text-xs font-medium border ${toneClasses[tone]}`}
    >
      {label}
    </span>
  );
}
