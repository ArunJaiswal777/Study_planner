import { Flame, Trophy, Calendar } from 'lucide-react';
import { useStudy } from '../context/StudyContext';
import { calculateStreak } from '../utils/studyAlgorithms';
import StatCard from '../components/StatCard';

const WEEKDAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];

export default function StreakHistory() {
  const { sessions } = useStudy();
  const { currentStreak, longestStreak, activityMap } = calculateStreak(sessions);

  const now = new Date();
  const year = now.getFullYear();
  const month = now.getMonth();
  const monthName = now.toLocaleString('default', { month: 'long' });
  const todayStr = now.toISOString().slice(0, 10);

  const firstDay = new Date(year, month, 1);
  const startOffset = (firstDay.getDay() + 6) % 7; // Monday = 0
  const daysInMonth = new Date(year, month + 1, 0).getDate();

  const cells = [];
  for (let i = 0; i < startOffset; i++) cells.push(null);
  for (let d = 1; d <= daysInMonth; d++) {
    const dateStr = `${year}-${String(month + 1).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
    cells.push({ day: d, dateStr, minutes: activityMap[dateStr] || 0 });
  }

  const getCellStyle = (minutes, isToday) => {
    let base = 'bg-secondary text-accent-muted border-[#E5EAE6]';
    if (minutes >= 90) base = 'bg-primary text-secondary border-primary font-bold';
    else if (minutes >= 30) base = 'bg-primary/70 text-secondary border-primary/60 font-semibold';
    else if (minutes > 0) base = 'bg-primary-light text-primary border-primary/20 font-medium';

    return `${base} ${isToday ? 'ring-2 ring-accent ring-offset-2' : ''}`;
  };

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-accent">
          Streak History
        </h1>
        <p className="mt-1 text-sm text-accent-muted">
          A valid streak day requires at least 30 minutes of logged study time.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
        <StatCard
          title="Current Streak"
          value={`${currentStreak} days`}
          subtitle="Keep studying ≥ 30 mins today to maintain"
          icon={Flame}
          highlight
        />
        <StatCard
          title="Longest Streak"
          value={`${longestStreak} days`}
          subtitle="Your all-time consistency record"
          icon={Trophy}
        />
      </div>

      {/* Calendar Heatmap */}
      <div className="card p-6">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between mb-6">
          <div className="flex items-center gap-2.5">
            <Calendar className="h-5 w-5 text-primary" />
            <h2 className="text-lg font-bold text-accent">
              {monthName} {year}
            </h2>
          </div>
          <div className="flex items-center gap-3 text-xs text-accent-muted">
            <span className="flex items-center gap-1.5">
              <span className="h-3 w-3 rounded bg-secondary border border-[#E5EAE6]" /> 0m
            </span>
            <span className="flex items-center gap-1.5">
              <span className="h-3 w-3 rounded bg-primary-light" /> &lt;30m
            </span>
            <span className="flex items-center gap-1.5">
              <span className="h-3 w-3 rounded bg-primary/70" /> 30m+
            </span>
            <span className="flex items-center gap-1.5">
              <span className="h-3 w-3 rounded bg-primary" /> 90m+
            </span>
          </div>
        </div>

        <div className="grid grid-cols-7 gap-2 sm:gap-3 text-center">
          {WEEKDAYS.map((w) => (
            <div key={w} className="pb-2 text-xs font-semibold uppercase text-accent-muted">
              {w}
            </div>
          ))}

          {cells.map((cell, idx) =>
            cell === null ? (
              <div key={`empty-${idx}`} className="h-14 sm:h-16" />
            ) : (
              <div
                key={cell.dateStr}
                title={`${cell.dateStr}: ${cell.minutes} mins`}
                className={`h-14 sm:h-16 rounded-xl border flex flex-col items-center justify-center transition ${getCellStyle(
                  cell.minutes,
                  cell.dateStr === todayStr
                )}`}
              >
                <span className="text-sm">{cell.day}</span>
                {cell.minutes > 0 && (
                  <span className="text-[10px] opacity-90">{cell.minutes}m</span>
                )}
              </div>
            )
          )}
        </div>
      </div>
    </div>
  );
}
