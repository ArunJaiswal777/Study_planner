import { useState } from 'react';
import { Clock, Plus, Trash2 } from 'lucide-react';
import { useStudy } from '../context/StudyContext';
import DifficultyBadge from '../components/DifficultyBadge';

export default function Sessions() {
  const { subjects, sessions, addSession, deleteSession } = useStudy();
  const [subjectId, setSubjectId] = useState(subjects[0]?.id || '');
  const [duration, setDuration] = useState(45);
  const [date, setDate] = useState(new Date().toISOString().slice(0, 10));
  const [filterSubject, setFilterSubject] = useState('all');

  const handleAdd = (e) => {
    e.preventDefault();
    const chosenId = subjectId || subjects[0]?.id;
    if (!chosenId || !duration || duration <= 0) return;
    addSession({ subjectId: chosenId, duration: Number(duration), date });
  };

  const getSubject = (id) => subjects.find((s) => s.id === Number(id));

  const filteredSessions =
    filterSubject === 'all'
      ? sessions
      : sessions.filter((s) => String(s.subjectId) === String(filterSubject));

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-accent">
          Study Sessions
        </h1>
        <p className="mt-1 text-sm text-accent-muted">
          Log your daily study blocks. Studying ≥ 30 minutes/day keeps your streak alive.
        </p>
      </div>

      {/* Add Session Form */}
      <form
        onSubmit={handleAdd}
        className="card p-5 grid grid-cols-1 gap-4 sm:grid-cols-4 sm:items-end"
      >
        <div>
          <label className="block text-xs font-semibold uppercase tracking-wider text-accent-muted mb-1.5">
            Subject
          </label>
          <select
            value={subjectId || subjects[0]?.id || ''}
            onChange={(e) => setSubjectId(e.target.value)}
            className="input-field"
          >
            {subjects.length === 0 ? (
              <option value="">Add a subject first</option>
            ) : (
              subjects.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.name}
                </option>
              ))
            )}
          </select>
        </div>

        <div>
          <label className="block text-xs font-semibold uppercase tracking-wider text-accent-muted mb-1.5">
            Duration (mins)
          </label>
          <input
            type="number"
            min="5"
            step="5"
            value={duration}
            onChange={(e) => setDuration(e.target.value)}
            className="input-field"
          />
        </div>

        <div>
          <label className="block text-xs font-semibold uppercase tracking-wider text-accent-muted mb-1.5">
            Date
          </label>
          <input
            type="date"
            value={date}
            onChange={(e) => setDate(e.target.value)}
            className="input-field"
          />
        </div>

        <button
          type="submit"
          disabled={subjects.length === 0}
          className="btn-primary w-full"
        >
          <Plus className="h-4 w-4" />
          <span>Log Session</span>
        </button>
      </form>

      {/* Filter & Table */}
      <div className="card overflow-hidden">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between border-b border-[#E5EAE6] px-6 py-4">
          <div className="flex items-center gap-2">
            <Clock className="h-4 w-4 text-primary" />
            <h2 className="text-base font-bold text-accent">
              Session History ({filteredSessions.length})
            </h2>
          </div>
          <select
            value={filterSubject}
            onChange={(e) => setFilterSubject(e.target.value)}
            className="input-field sm:w-56 py-1.5"
          >
            <option value="all">All Subjects</option>
            {subjects.map((s) => (
              <option key={s.id} value={s.id}>
                {s.name}
              </option>
            ))}
          </select>
        </div>

        {filteredSessions.length === 0 ? (
          <div className="p-8 text-center text-sm text-accent-muted">
            No study sessions found.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-secondary text-xs uppercase text-accent-muted">
                <tr>
                  <th className="px-6 py-3 font-semibold">Subject</th>
                  <th className="px-6 py-3 font-semibold">Difficulty</th>
                  <th className="px-6 py-3 font-semibold">Duration</th>
                  <th className="px-6 py-3 font-semibold">Date</th>
                  <th className="px-6 py-3 font-semibold text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E5EAE6]">
                {filteredSessions.map((sess) => {
                  const subj = getSubject(sess.subjectId);
                  return (
                    <tr key={sess.id} className="hover:bg-secondary/50">
                      <td className="px-6 py-4 font-semibold text-accent">
                        {subj?.name || 'Unknown'}
                      </td>
                      <td className="px-6 py-4">
                        {subj && <DifficultyBadge difficulty={subj.difficulty} />}
                      </td>
                      <td className="px-6 py-4 font-medium text-primary">
                        {sess.duration} mins
                      </td>
                      <td className="px-6 py-4 text-accent-muted">{sess.date}</td>
                      <td className="px-6 py-4 text-right">
                        <button
                          onClick={() => deleteSession(sess.id)}
                          className="inline-flex items-center gap-1 rounded-lg px-2.5 py-1 text-xs font-semibold text-rose-700 hover:bg-rose-50"
                        >
                          <Trash2 className="h-3.5 w-3.5" /> Delete
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
