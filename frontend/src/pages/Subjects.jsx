import { useState } from 'react';
import { BookOpen, Plus, Pencil, Trash2, Check, X } from 'lucide-react';
import { useStudy } from '../context/StudyContext';
import DifficultyBadge from '../components/DifficultyBadge';
import { DIFFICULTY_HOURS, formatMinutes } from '../utils/studyAlgorithms';

export default function Subjects() {
  const { subjects, sessions, addSubject, updateSubject, deleteSubject } = useStudy();
  const [name, setName] = useState('');
  const [difficulty, setDifficulty] = useState('Medium');
  const [editingId, setEditingId] = useState(null);
  const [editName, setEditName] = useState('');
  const [editDifficulty, setEditDifficulty] = useState('Easy');

  const handleAdd = (e) => {
    e.preventDefault();
    if (!name.trim()) return;
    addSubject({ name, difficulty });
    setName('');
    setDifficulty('Medium');
  };

  const startEdit = (subj) => {
    setEditingId(subj.id);
    setEditName(subj.name);
    setEditDifficulty(subj.difficulty);
  };

  const saveEdit = (id) => {
    if (!editName.trim()) return;
    updateSubject(id, { name: editName, difficulty: editDifficulty });
    setEditingId(null);
  };

  const getStudiedMinutes = (subjectId) =>
    sessions
      .filter((s) => s.subjectId === subjectId)
      .reduce((acc, s) => acc + Number(s.duration || 0), 0);

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-accent">
          Subjects
        </h1>
        <p className="mt-1 text-sm text-accent-muted">
          Manage your courses and difficulty weights (Easy: 20h, Medium: 35h, Hard: 50h).
        </p>
      </div>

      {/* Add Subject Form */}
      <form
        onSubmit={handleAdd}
        className="card p-5 flex flex-col gap-4 sm:flex-row sm:items-end"
      >
        <div className="flex-1">
          <label className="block text-xs font-semibold uppercase tracking-wider text-accent-muted mb-1.5">
            Subject Name
          </label>
          <input
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="e.g. Linear Algebra"
            className="input-field"
          />
        </div>
        <div className="sm:w-48">
          <label className="block text-xs font-semibold uppercase tracking-wider text-accent-muted mb-1.5">
            Difficulty
          </label>
          <select
            value={difficulty}
            onChange={(e) => setDifficulty(e.target.value)}
            className="input-field"
          >
            <option value="Easy">Easy (20h)</option>
            <option value="Medium">Medium (35h)</option>
            <option value="Hard">Hard (50h)</option>
          </select>
        </div>
        <button type="submit" className="btn-primary shrink-0">
          <Plus className="h-4 w-4" />
          <span>Add Subject</span>
        </button>
      </form>

      {/* Subjects Grid */}
      {subjects.length === 0 ? (
        <div className="card p-10 text-center text-sm text-accent-muted">
          No subjects added yet. Add your first subject above!
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
          {subjects.map((subj) => {
            const studied = getStudiedMinutes(subj.id);
            const target = (DIFFICULTY_HOURS[subj.difficulty] || 20) * 60;
            const pct = Math.min(100, Math.round((studied / target) * 100));
            const isEditing = editingId === subj.id;

            return (
              <div key={subj.id} className="card p-5 flex flex-col justify-between">
                {isEditing ? (
                  <div className="space-y-3">
                    <input
                      type="text"
                      value={editName}
                      onChange={(e) => setEditName(e.target.value)}
                      className="input-field"
                    />
                    <select
                      value={editDifficulty}
                      onChange={(e) => setEditDifficulty(e.target.value)}
                      className="input-field"
                    >
                      <option value="Easy">Easy</option>
                      <option value="Medium">Medium</option>
                      <option value="Hard">Hard</option>
                    </select>
                    <div className="flex gap-2">
                      <button
                        onClick={() => saveEdit(subj.id)}
                        className="btn-primary flex-1 py-2"
                      >
                        <Check className="h-4 w-4" /> Save
                      </button>
                      <button
                        onClick={() => setEditingId(null)}
                        className="btn-secondary py-2"
                      >
                        <X className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
                ) : (
                  <>
                    <div>
                      <div className="flex items-start justify-between gap-2">
                        <div className="flex items-center gap-2.5">
                          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-primary-light text-primary">
                            <BookOpen className="h-4 w-4" />
                          </div>
                          <h3 className="font-bold text-accent">{subj.name}</h3>
                        </div>
                        <DifficultyBadge difficulty={subj.difficulty} />
                      </div>

                      <div className="mt-5 space-y-2">
                        <div className="flex justify-between text-xs text-accent-muted">
                          <span>Logged: {formatMinutes(studied)}</span>
                          <span>Target: {formatMinutes(target)}</span>
                        </div>
                        <div className="h-2 w-full rounded-full bg-secondary-dark overflow-hidden">
                          <div
                            className="h-full rounded-full bg-primary transition-all"
                            style={{ width: `${pct}%` }}
                          />
                        </div>
                      </div>
                    </div>

                    <div className="mt-5 pt-4 border-t border-[#E5EAE6] flex justify-end gap-2">
                      <button
                        onClick={() => startEdit(subj)}
                        className="inline-flex items-center gap-1 rounded-lg px-2.5 py-1.5 text-xs font-semibold text-accent-muted hover:bg-secondary-dark hover:text-accent"
                      >
                        <Pencil className="h-3.5 w-3.5" /> Edit
                      </button>
                      <button
                        onClick={() => deleteSubject(subj.id)}
                        className="inline-flex items-center gap-1 rounded-lg px-2.5 py-1.5 text-xs font-semibold text-rose-700 hover:bg-rose-50"
                      >
                        <Trash2 className="h-3.5 w-3.5" /> Delete
                      </button>
                    </div>
                  </>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
