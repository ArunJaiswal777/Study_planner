export default function DifficultyBadge({ difficulty }) {
  const styles = {
    Easy: 'bg-primary-light text-primary border-primary/20',
    Medium: 'bg-amber-50 text-amber-800 border-amber-200',
    Hard: 'bg-rose-50 text-rose-800 border-rose-200',
  };

  return (
    <span
      className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-semibold ${
        styles[difficulty] || styles.Easy
      }`}
    >
      {difficulty}
    </span>
  );
}
