import type { ReactNode } from "react";

type MetricCardProps = {
  icon: ReactNode;
  label: string;
  value: string;
  detail: string;
  tone?: "river" | "moss" | "clay" | "ink";
};

const toneClass = {
  river: "bg-river/10 text-river",
  moss: "bg-moss/10 text-moss",
  clay: "bg-clay/10 text-clay",
  ink: "bg-ink/10 text-ink",
};

export function MetricCard({ icon, label, value, detail, tone = "moss" }: MetricCardProps) {
  return (
    <article className="min-h-[116px] rounded-lg border border-ink/10 bg-white p-4 shadow-soft">
      <div className="flex items-center gap-3">
        <div className={`grid h-10 w-10 place-items-center rounded-lg ${toneClass[tone]}`}>
          {icon}
        </div>
        <p className="text-sm font-medium text-ink/65">{label}</p>
      </div>
      <p className="mt-4 text-2xl font-semibold leading-none text-ink">{value}</p>
      <p className="mt-2 text-sm leading-snug text-ink/60">{detail}</p>
    </article>
  );
}
