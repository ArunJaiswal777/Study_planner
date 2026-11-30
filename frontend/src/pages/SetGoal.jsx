import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Target, CheckCircle2, AlertCircle } from 'lucide-react';
import { useStudy } from '../context/StudyContext';
import { calculateStudyGoal, formatMinutes } from '../utils/studyAlgorithms';

export default function SetGoal() {
  const { subjects, goal, setStudyGoal } = useStudy();
  const navigate = useNavigate();
  const [examDate, setExamDate] = useState(
    goal?.examDate || new Date(Date.now() + 30 * 86400000).toISOString().slice(0, 10)
  );
  const [saved, setSaved] = useState(false);

  const preview = subjects.length > 0 ? calculateStudyGoal(subjects, examDate) : null;

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!subjects.length || !examDate) return;
    setStudyGoal(examDate);
    setSaved(true);
    setTimeout(() => navigate('/dashboard'), 800);
  };

  return (
    <div className="max-w-2xl space-y-8">
      <div>
        <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-accent">
          AI Study Goal
        </h1>
        <p className="mt-1 text-sm text-accent-muted">
          Set your upcoming exam date to automatically calculate total required study
          hours and recommended daily pace.
        </p>
      </div>

      {subjects.length === 0 ? (
        <div className="card p-6 flex items-center gap-3 text-amber-800 bg-amber-50 border-amber-200">
          <AlertCircle className="h-5 w-5 shrink-0" />
          <p className="text-sm font-medium">
            Please add at least one subject before setting an AI study goal.
          </p>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="card p-6 space-y-6">
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-accent-muted mb-2">
              Target Exam Date
            </label>
            <input
              type="date"
              value={examDate}
              onChange={(e) => setExamDate(e.target.value)}
              className="input-field max-w-xs"
              required
            />
          </div>

          {preview && (
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-3 rounded-2xl bg-secondary p-4 border border-[#E5EAE6]">
              <div>
                <p className="text-xs font-semibold uppercase text-accent-muted">
                  Days Remaining
                </p>
                <p className="mt-1 text-xl font-bold text-accent">
                  {preview.daysLeft} days
                </p>
              </div>
              <div>
                <p className="text-xs font-semibold uppercase text-accent-muted">
                  Total Required
                </p>
                <p className="mt-1 text-xl font-bold text-accent">
                  {formatMinutes(preview.totalRequiredMinutes)}
                </p>
              </div>
              <div>
                <p className="text-xs font-semibold uppercase text-accent-muted">
                  Daily Target
                </p>
                <p className="mt-1 text-xl font-bold text-primary">
                  {preview.recommendedDailyMinutes} mins/day
                </p>
              </div>
            </div>
          )}

          {saved && (
            <div className="flex items-center gap-2 rounded-xl bg-primary-light px-4 py-3 text-sm font-semibold text-primary">
              <CheckCircle2 className="h-4 w-4" />
              <span>AI study goal updated! Redirecting to dashboard...</span>
            </div>
          )}

          <button type="submit" className="btn-primary">
            <Target className="h-4 w-4" />
            <span>Save AI Study Goal</span>
          </button>
        </form>
      )}
    </div>
  );
}
