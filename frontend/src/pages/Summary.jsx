import { BarChart3, Clock } from 'lucide-react';
import { useStudy } from '../context/StudyContext';
import { formatMinutes } from '../utils/studyAlgorithms';
import DifficultyBadge from '../components/DifficultyBadge';

export default function Summary() {
  const { subjects, sessions } = useStudy();
  const totalMinutes = sessions.reduce((acc, s) => acc + Number(s.duration || 0), 0);

  const breakdown = subjects.map((subj) => {
    const mins = sessions
      .filter((s) => s.subjectId === subj.id)
      .reduce((acc, s) => acc + Number(s.duration || 0), 0);
    const percent = totalMinutes > 0 ? Math.round((mins / totalMinutes) * 100) : 0;
    return { ...subj, mins, percent };
  });

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-accent">
          Study Summary
        </h1>
        <p className="mt-1 text-sm text-accent-muted">
          Breakdown of your total logged time across all subjects.
        </p>
      </div>

      {/* Total Time Banner */}
      <div className="rounded-2xl bg-accent p-6 text-secondary flex items-center justify-between">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-secondary/70">
            Total Accumulated Study Time
          </p>
          <p className="mt-1 text-3xl font-bold">{formatMinutes(totalMinutes)}</p>
        </div>
        <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-primary text-secondary">
          <Clock className="h-6 w-6" />
        </div>
      </div>

      {/* Subject Breakdown */}
      <div className="card p-6 space-y-5">
        <div className="flex items-center gap-2">
          <BarChart3 className="h-5 w-5 text-primary" />
          <h2 className="text-lg font-bold text-accent">Time by Subject</h2>
        </div>

        {breakdown.length === 0 ? (
          <p className="text-sm text-accent-muted">No subjects tracked yet.</p>
        ) : (
          <div className="space-y-4">
            {breakdown.map((item) => (
              <div key={item.id} className="space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2.5">
                    <span className="font-semibold text-sm text-accent">
                      {item.name}
                    </span>
                    <DifficultyBadge difficulty={item.difficulty} />
                  </div>
                  <span className="text-sm font-bold text-primary">
                    {formatMinutes(item.mins)} ({item.percent}%)
                  </span>
                </div>
                <div className="h-2.5 w-full rounded-full bg-secondary-dark overflow-hidden">
                  <div
                    className="h-full rounded-full bg-primary transition-all duration-500"
                    style={{ width: `${item.percent}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
