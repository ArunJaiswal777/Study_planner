export default function StatCard({ title, value, subtitle, icon: Icon, highlight = false }) {
  return (
    <div
      className={`rounded-2xl p-6 transition-all duration-200 hover:-translate-y-0.5 ${
        highlight
          ? 'bg-accent text-secondary shadow-md'
          : 'bg-white border border-[#E5EAE6] text-accent shadow-sm'
      }`}
    >
      <div className="flex items-start justify-between gap-4">
        <div>
          <p
            className={`text-xs font-semibold uppercase tracking-wider ${
              highlight ? 'text-secondary/70' : 'text-accent-muted'
            }`}
          >
            {title}
          </p>
          <p className="mt-2 text-3xl font-bold tracking-tight">{value}</p>
          {subtitle && (
            <p
              className={`mt-1.5 text-xs ${
                highlight ? 'text-secondary/80' : 'text-accent-muted'
              }`}
            >
              {subtitle}
            </p>
          )}
        </div>
        {Icon && (
          <div
            className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl ${
              highlight
                ? 'bg-primary text-secondary'
                : 'bg-primary-light text-primary'
            }`}
          >
            <Icon className="h-5 w-5" />
          </div>
        )}
      </div>
    </div>
  );
}
