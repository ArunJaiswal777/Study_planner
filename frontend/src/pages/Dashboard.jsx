import { Link } from 'react-router-dom';
import {
  BookOpen,
  Clock,
  Flame,
  Target,
  Plus,
  CalendarDays,
  Bot,
  ArrowRight,
} from 'lucide-react';
import { useStudy } from '../context/StudyContext';
import { calculateStreak, formatMinutes } from '../utils/studyAlgorithms';
import StatCard from '../components/StatCard';
import DifficultyBadge from '../components/DifficultyBadge';

export default function Dashboard() {
  const { user, subjects, sessions, goal } = useStudy();
  const totalMinutes = sessions.reduce((acc, s) => acc + Number(s.duration || 0), 0);
  const { currentStreak, longestStreak } = calculateStreak(sessions);

  const progressPercent =
    goal && goal.totalRequiredMinutes > 0
      ? Math.min(100, Math.round((totalMinutes / goal.totalRequiredMinutes) * 1000) / 10)
      : 0;

  const recentSessions = sessions.slice(0, 5);
  const getSubject = (id) => subjects.find((s) => s.id === id);

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-accent">
            Welcome back, {user?.username}
          </h1>
          <p className="mt-1 text-sm text-accent-muted">
            Here is your study momentum and AI goal progress.
          </p>
        </div>
        <div className="flex flex-wrap gap-3">
          <Link to="/sessions" className="btn-primary">
            <Plus className="h-4 w-4" />
            <span>Log Study Session</span>
          </Link>
          <Link to="/timetable" className="btn-secondary">
            <CalendarDays className="h-4 w-4" />
            <span>View Timetable</span>
          </Link>
        </div>
      </div>

      {/* KPI Grid */}
      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          title="Total Study Time"
          value={formatMinutes(totalMinutes)}
          subtitle={`${totalMinutes} minutes logged`}
          icon={Clock}
          highlight
        />
        <StatCard
          title="Active Subjects"
          value={subjects.length}
          subtitle="Tracked in planner"
          icon={BookOpen}
        />
        <StatCard
          title="Study Sessions"
          value={sessions.length}
          subtitle="Completed logs"
          icon={Target}
        />
        <StatCard
          title="Current Streak"
          value={`${currentStreak}d`}
          subtitle={`Longest: ${longestStreak} days (≥30m/day)`}
          icon={Flame}
        />
      </div>

      {/* Goal Progress + Quick Actions */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <div className="lg:col-span-2 card p-6 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between gap-4">
              <div>
                <span className="inline-flex items-center gap-1.5 rounded-full bg-primary-light px-3 py-1 text-xs font-semibold text-primary">
                  <Target className="h-3.5 w-3.5" />
                  AI Study Goal
                </span>
                <h2 className="mt-3 text-lg font-bold text-accent">
                  {goal ? `Exam Target: ${goal.examDate}` : 'No Goal Set Yet'}
                </h2>
              </div>
              <Link
                to="/set-goal"
                className="text-sm font-semibold text-primary hover:underline flex items-center gap-1"
              >
                {goal ? 'Update goal' : 'Set goal'}
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>

            {goal ? (
              <div className="mt-6 space-y-3">
                <div className="flex items-end justify-between text-sm">
                  <span className="font-medium text-accent-muted">
                    {formatMinutes(totalMinutes)} of{' '}
                    {formatMinutes(goal.totalRequiredMinutes)} completed
                  </span>
                  <span className="text-lg font-bold text-primary">
                    {progressPercent}%
                  </span>
                </div>
                <div className="h-3 w-full overflow-hidden rounded-full bg-secondary-dark">
                  <div
                    className="h-full rounded-full bg-primary transition-all duration-500"
                    style={{ width: `${progressPercent}%` }}
                  />
                </div>
                <p className="text-xs text-accent-muted">
                  Recommended daily pace:{' '}
                  <strong className="text-accent">
                    {goal.recommendedDailyMinutes} mins/day
                  </strong>
                </p>
              </div>
            ) : (
              <p className="mt-4 text-sm text-accent-muted">
                Set an exam date to let the planner calculate your required total
                hours and daily target based on subject difficulty.
              </p>
            )}
          </div>
        </div>

        {/* AI Assistant Promo Card */}
        <div className="rounded-2xl bg-accent p-6 text-secondary flex flex-col justify-between shadow-sm">
          <div>
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary text-secondary mb-4">
              <Bot className="h-5 w-5" />
            </div>
            <h2 className="text-lg font-bold">AI Study Coach</h2>
            <p className="mt-2 text-sm text-secondary/75 leading-relaxed">
              Need help breaking down a tough chapter or adjusting your weekly
              revision? Chat with your AI assistant anytime.
            </p>
          </div>
          <Link
            to="/assistant"
            className="mt-6 inline-flex items-center justify-center gap-2 rounded-xl bg-primary px-4 py-2.5 text-sm font-semibold text-secondary transition hover:bg-primary-dark"
          >
            <span>Open AI Assistant</span>
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      </div>

      {/* Recent Sessions */}
      <div className="card overflow-hidden">
        <div className="flex items-center justify-between border-b border-[#E5EAE6] px-6 py-4">
          <h2 className="text-base font-bold text-accent">Recent Study Sessions</h2>
          <Link
            to="/sessions"
            className="text-xs font-semibold text-primary hover:underline"
          >
            View all
          </Link>
        </div>
        {recentSessions.length === 0 ? (
          <div className="p-8 text-center text-sm text-accent-muted">
            No sessions logged yet. Start by logging your first study block!
          </div>
        ) : (
          <div className="divide-y divide-[#E5EAE6]">
            {recentSessions.map((sess) => {
              const subj = getSubject(sess.subjectId);
              return (
                <div
                  key={sess.id}
                  className="flex items-center justify-between px-6 py-4 hover:bg-secondary/60 transition"
                >
                  <div className="flex items-center gap-3">
                    <div className="h-2.5 w-2.5 rounded-full bg-primary" />
                    <div>
                      <p className="text-sm font-semibold text-accent">
                        {subj?.name || 'Unknown Subject'}
                      </p>
                      <p className="text-xs text-accent-muted">{sess.date}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-3">
                    {subj && <DifficultyBadge difficulty={subj.difficulty} />}
                    <span className="rounded-lg bg-secondary-dark px-2.5 py-1 text-xs font-bold text-accent">
                      {sess.duration} min
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
