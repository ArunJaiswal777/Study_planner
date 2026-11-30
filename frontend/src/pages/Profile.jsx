import { useState } from 'react';
import { UserCircle, CheckCircle2 } from 'lucide-react';
import { useStudy } from '../context/StudyContext';

export default function Profile() {
  const { user, updateProfile } = useStudy();
  const [username, setUsername] = useState(user?.username || '');
  const [email, setEmail] = useState(user?.email || '');
  const [saved, setSaved] = useState(false);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!username.trim()) return;
    updateProfile({ username, email });
    setSaved(true);
    setTimeout(() => setSaved(false), 2500);
  };

  return (
    <div className="max-w-xl space-y-8">
      <div>
        <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-accent">
          Profile Settings
        </h1>
        <p className="mt-1 text-sm text-accent-muted">
          Manage your StudyFlow AI account details.
        </p>
      </div>

      <form onSubmit={handleSubmit} className="card p-6 space-y-5">
        <div className="flex items-center gap-4 pb-4 border-b border-[#E5EAE6]">
          <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-primary text-secondary text-xl font-bold">
            {username?.charAt(0)?.toUpperCase() || 'U'}
          </div>
          <div>
            <h2 className="font-bold text-accent">{user?.username}</h2>
            <p className="text-xs text-accent-muted">{user?.email}</p>
          </div>
        </div>

        <div>
          <label className="block text-xs font-semibold uppercase tracking-wider text-accent-muted mb-1.5">
            Username
          </label>
          <input
            type="text"
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            className="input-field"
            required
          />
        </div>

        <div>
          <label className="block text-xs font-semibold uppercase tracking-wider text-accent-muted mb-1.5">
            Email
          </label>
          <input
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="input-field"
          />
        </div>

        {saved && (
          <div className="flex items-center gap-2 rounded-xl bg-primary-light px-4 py-3 text-sm font-semibold text-primary">
            <CheckCircle2 className="h-4 w-4" />
            <span>Profile updated successfully.</span>
          </div>
        )}

        <button type="submit" className="btn-primary">
          <UserCircle className="h-4 w-4" />
          <span>Save Changes</span>
        </button>
      </form>
    </div>
  );
}
