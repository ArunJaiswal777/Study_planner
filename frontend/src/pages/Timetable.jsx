import { useMemo, useState } from 'react';
import { CalendarDays, Sparkles, RefreshCw } from 'lucide-react';
import { useStudy } from '../context/StudyContext';
import { generateTimetable } from '../utils/studyAlgorithms';
import DifficultyBadge from '../components/DifficultyBadge';

export default function Timetable() {
  const { subjects, sessions, goal } = useStudy();
  const [dailyMinutes, setDailyMinutes] = useState(
    goal?.recommendedDailyMinutes || 120
  );

  const { schedule, insight } = useMemo(
    () => generateTimetable(subjects, sessions, goal, Number(dailyMinutes)),
    [subjects, sessions, goal, dailyMinutes]
  );

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-accent">
          Smart Timetable
        </h1>
        <p className="mt-1 text-sm text-accent-muted">
          Rule-based daily schedule weighted by subject difficulty and remaining hours,
          with every 7th day reserved for revision.
        </p>
      </div>

      {/* Controls */}
      <div className="card p-6 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div className="flex-1 max-w-md">
          <label className="block text-xs font-semibold uppercase tracking-wider text-accent-muted mb-2">
            Daily Study Capacity:{' '}
            <span className="text-primary font-bold">{dailyMinutes} minutes/day</span>
          </label>
          <input
            type="range"
            min="30"
            max="480"
            step="15"
            value={dailyMinutes}
            onChange={(e) => setDailyMinutes(Number(e.target.value))}
            className="w-full accent-primary cursor-pointer"
          />
          <div className="flex justify-between text-[11px] text-accent-muted mt-1">
            <span>30m</span>
            <span>2h</span>
            <span>4h</span>
            <span>8h</span>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <input
            type="number"
            min="30"
            max="600"
            step="15"
            value={dailyMinutes}
            onChange={(e) => setDailyMinutes(Number(e.target.value) || 60)}
            className="input-field w-28 text-center font-semibold"
          />
          <span className="text-sm text-accent-muted">mins/day</span>
        </div>
      </div>

      {/* Insight Banner */}
      <div className="rounded-2xl border border-primary/25 bg-primary-light/70 p-4 flex items-center gap-3 text-accent">
        <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-primary text-secondary">
          <Sparkles className="h-4 w-4" />
        </div>
        <p className="text-sm font-medium">{insight}</p>
      </div>

      {/* Schedule Grid */}
      {schedule.length === 0 ? (
        <div className="card p-10 text-center text-sm text-accent-muted">
          Add subjects or adjust your requirements to generate a timetable.
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
          {schedule.map((day) => (
            <div
              key={day.day}
              className={`rounded-2xl p-5 border transition ${
                day.type === 'Revision'
                  ? 'bg-accent text-secondary border-accent shadow-md'
                  : 'bg-white border-[#E5EAE6] shadow-sm'
              }`}
            >
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-2">
                  <CalendarDays
                    className={`h-4 w-4 ${
                      day.type === 'Revision' ? 'text-primary-light' : 'text-primary'
                    }`}
                  />
                  <h3 className="font-bold">Day {day.day}</h3>
                </div>
                <span
                  className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                    day.type === 'Revision'
                      ? 'bg-primary text-secondary'
                      : 'bg-primary-light text-primary'
                  }`}
                >
                  {day.type}
                </span>
              </div>

              {day.type === 'Revision' ? (
                <div className="flex items-start gap-2.5 text-sm text-secondary/85">
                  <RefreshCw className="h-4 w-4 shrink-0 mt-0.5 text-primary-light" />
                  <p>{day.note}</p>
                </div>
              ) : (
                <div className="space-y-2.5">
                  {day.subjects.map((sub, idx) => (
                    <div
                      key={idx}
                      className="flex items-center justify-between rounded-xl bg-secondary px-3.5 py-2.5 border border-[#E5EAE6]"
                    >
                      <div className="min-w-0 pr-2">
                        <p className="truncate text-sm font-semibold text-accent">
                          {sub.name}
                        </p>
                        <div className="mt-1">
                          <DifficultyBadge difficulty={sub.difficulty} />
                        </div>
                      </div>
                      <span className="shrink-0 rounded-lg bg-primary-light px-2.5 py-1 text-xs font-bold text-primary">
                        {sub.time}m
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
