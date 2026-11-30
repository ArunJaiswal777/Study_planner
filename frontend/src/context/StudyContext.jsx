import { createContext, useContext, useEffect, useState } from 'react';
import { calculateStudyGoal } from '../utils/studyAlgorithms';

const StudyContext = createContext(null);

const STORAGE_KEY = 'ai_study_planner_state_v1';

const getTodayOffset = (daysOffset = 0) => {
  const d = new Date();
  d.setDate(d.getDate() + daysOffset);
  return d.toISOString().slice(0, 10);
};

const DEFAULT_STATE = {
  user: {
    id: 1,
    username: 'Alex Mercer',
    email: 'alex.mercer@studyplanner.ai',
  },
  isAuthenticated: true,
  subjects: [
    { id: 1, name: 'Data Structures & Algorithms', difficulty: 'Hard' },
    { id: 2, name: 'Operating Systems', difficulty: 'Medium' },
    { id: 3, name: 'Database Management', difficulty: 'Easy' },
  ],
  sessions: [
    { id: 1, subjectId: 1, duration: 90, date: getTodayOffset(0) },
    { id: 2, subjectId: 2, duration: 60, date: getTodayOffset(-1) },
    { id: 3, subjectId: 3, duration: 45, date: getTodayOffset(-2) },
    { id: 4, subjectId: 1, duration: 75, date: getTodayOffset(-3) },
  ],
  goal: {
    examDate: getTodayOffset(30),
    totalRequiredMinutes: 6300,
    recommendedDailyMinutes: 210,
  },
};

export function StudyProvider({ children }) {
  const [state, setState] = useState(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) return JSON.parse(saved);
    } catch {
      // ignore storage errors
    }
    return DEFAULT_STATE;
  });

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // ignore storage errors
    }
  }, [state]);

  const login = (username) => {
    setState((prev) => ({
      ...prev,
      isAuthenticated: true,
      user: {
        ...prev.user,
        username: username.trim() || prev.user.username,
      },
    }));
  };

  const register = ({ username, email }) => {
    setState((prev) => ({
      ...prev,
      isAuthenticated: true,
      user: {
        id: Date.now(),
        username: username.trim(),
        email: email.trim(),
      },
    }));
  };

  const logout = () => {
    setState((prev) => ({ ...prev, isAuthenticated: false }));
  };

  const updateProfile = ({ username, email }) => {
    setState((prev) => ({
      ...prev,
      user: { ...prev.user, username: username.trim(), email: email.trim() },
    }));
  };

  const addSubject = ({ name, difficulty }) => {
    setState((prev) => ({
      ...prev,
      subjects: [
        ...prev.subjects,
        { id: Date.now(), name: name.trim(), difficulty },
      ],
    }));
  };

  const updateSubject = (id, { name, difficulty }) => {
    setState((prev) => ({
      ...prev,
      subjects: prev.subjects.map((s) =>
        s.id === id ? { ...s, name: name.trim(), difficulty } : s
      ),
    }));
  };

  const deleteSubject = (id) => {
    setState((prev) => ({
      ...prev,
      subjects: prev.subjects.filter((s) => s.id !== id),
      sessions: prev.sessions.filter((sess) => sess.subjectId !== id),
    }));
  };

  const addSession = ({ subjectId, duration, date }) => {
    setState((prev) => ({
      ...prev,
      sessions: [
        {
          id: Date.now(),
          subjectId: Number(subjectId),
          duration: Number(duration),
          date,
        },
        ...prev.sessions,
      ],
    }));
  };

  const updateSession = (id, { subjectId, duration, date }) => {
    setState((prev) => ({
      ...prev,
      sessions: prev.sessions.map((s) =>
        s.id === id
          ? { ...s, subjectId: Number(subjectId), duration: Number(duration), date }
          : s
      ),
    }));
  };

  const deleteSession = (id) => {
    setState((prev) => ({
      ...prev,
      sessions: prev.sessions.filter((s) => s.id !== id),
    }));
  };

  const setStudyGoal = (examDate) => {
    setState((prev) => {
      const calc = calculateStudyGoal(prev.subjects, examDate);
      return {
        ...prev,
        goal: {
          examDate,
          totalRequiredMinutes: calc.totalRequiredMinutes,
          recommendedDailyMinutes: calc.recommendedDailyMinutes,
        },
      };
    });
  };

  return (
    <StudyContext.Provider
      value={{
        ...state,
        login,
        register,
        logout,
        updateProfile,
        addSubject,
        updateSubject,
        deleteSubject,
        addSession,
        updateSession,
        deleteSession,
        setStudyGoal,
      }}
    >
      {children}
    </StudyContext.Provider>
  );
}

export function useStudy() {
  const ctx = useContext(StudyContext);
  if (!ctx) throw new Error('useStudy must be used within StudyProvider');
  return ctx;
}
