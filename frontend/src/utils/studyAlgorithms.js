export const DIFFICULTY_HOURS = {
  Easy: 20,
  Medium: 35,
  Hard: 50,
};

export function calculateStudyGoal(subjects, examDateStr) {
  const totalHours = subjects.reduce(
    (sum, s) => sum + (DIFFICULTY_HOURS[s.difficulty] ?? 20),
    0
  );
  const totalMinutes = totalHours * 60;

  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const examDate = new Date(`${examDateStr}T00:00:00`);
  const diffDays = Math.ceil((examDate - today) / (1000 * 60 * 60 * 24));
  const daysLeft = diffDays > 0 ? diffDays : 1;

  return {
    totalRequiredMinutes: totalMinutes,
    recommendedDailyMinutes: Math.round(totalMinutes / daysLeft),
    daysLeft,
  };
}

export function calculateStreak(sessions) {
  if (!sessions.length) return { currentStreak: 0, longestStreak: 0, activityMap: {} };

  const activityMap = {};
  for (const s of sessions) {
    activityMap[s.date] = (activityMap[s.date] || 0) + Number(s.duration || 0);
  }

  const validDates = Object.entries(activityMap)
    .filter(([, mins]) => mins >= 30)
    .map(([d]) => d)
    .sort();

  if (!validDates.length) {
    return { currentStreak: 0, longestStreak: 0, activityMap };
  }

  let tempStreak = 1;
  let longestStreak = 1;

  const dayDiff = (a, b) => {
    const da = new Date(`${a}T00:00:00`);
    const db = new Date(`${b}T00:00:00`);
    return Math.round((db - da) / (1000 * 60 * 60 * 24));
  };

  for (let i = 1; i < validDates.length; i++) {
    if (dayDiff(validDates[i - 1], validDates[i]) === 1) {
      tempStreak += 1;
    } else {
      tempStreak = 1;
    }
    if (tempStreak > longestStreak) longestStreak = tempStreak;
  }

  const today = new Date();
  const format = (d) => d.toISOString().slice(0, 10);
  const todayStr = format(today);
  const yesterday = new Date(today);
  yesterday.setDate(today.getDate() - 1);
  const yesterdayStr = format(yesterday);

  let currentStreak = 0;
  const lastValid = validDates[validDates.length - 1];
  if (lastValid === todayStr || lastValid === yesterdayStr) {
    currentStreak = 1;
    for (let i = validDates.length - 2; i >= 0; i--) {
      if (dayDiff(validDates[i], validDates[i + 1]) === 1) {
        currentStreak += 1;
      } else {
        break;
      }
    }
  }

  return { currentStreak, longestStreak, activityMap };
}

export function generateTimetable(subjects, sessions, goal, dailyMinutes = 120) {
  let daysToPlan = 7;
  if (goal?.examDate) {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const exam = new Date(`${goal.examDate}T00:00:00`);
    const daysLeft = Math.ceil((exam - today) / (1000 * 60 * 60 * 24));
    if (daysLeft > 0) {
      daysToPlan = Math.min(daysLeft, 30);
    }
  }

  let totalRemainingWork = 0;
  const subjectData = subjects.map((s) => {
    const req = (DIFFICULTY_HOURS[s.difficulty] ?? 20) * 60;
    const studied = sessions
      .filter((sess) => Number(sess.subjectId) === Number(s.id))
      .reduce((acc, sess) => acc + Number(sess.duration || 0), 0);
    const remaining = Math.max(0, req - studied);
    totalRemainingWork += remaining;
    return {
      id: s.id,
      name: s.name,
      difficulty: s.difficulty,
      remaining,
    };
  });

  const activeSubjects = subjectData.filter((s) => s.remaining > 0);
  if (!activeSubjects.length) {
    return {
      schedule: [],
      insight: 'All subjects completed based on base requirements!',
    };
  }

  const insight =
    totalRemainingWork > dailyMinutes * daysToPlan
      ? 'You are behind schedule. Consider increasing your daily study time or focusing on Hard subjects.'
      : 'You are on track! Keep it up.';

  const schedule = [];
  let currentIdx = 0;

  for (let dayNum = 1; dayNum <= daysToPlan; dayNum++) {
    if (dayNum % 7 === 0) {
      schedule.push({
        day: dayNum,
        type: 'Revision',
        subjects: [],
        note: 'Review notes and flashcards for all subjects.',
      });
      continue;
    }

    const todaysPicks = [];
    for (let k = 0; k < 2; k++) {
      const subj = activeSubjects[currentIdx % activeSubjects.length];
      if (!todaysPicks.some((p) => p.id === subj.id)) {
        todaysPicks.push(subj);
      }
      currentIdx += 1;
    }

    const subsetRem = todaysPicks.reduce((acc, p) => acc + p.remaining, 0);
    let allocatedToday = 0;
    const daySubjects = [];

    todaysPicks.forEach((s, idx) => {
      let mins;
      if (idx === todaysPicks.length - 1) {
        mins = dailyMinutes - allocatedToday;
      } else if (subsetRem > 0) {
        mins = Math.floor(dailyMinutes * (s.remaining / subsetRem));
      } else {
        mins = Math.floor(dailyMinutes / todaysPicks.length);
      }

      if (mins <= 5) mins = 15;

      daySubjects.push({
        name: s.name,
        time: mins,
        difficulty: s.difficulty,
      });

      s.remaining = Math.max(0, s.remaining - mins);
      allocatedToday += mins;
    });

    schedule.push({
      day: dayNum,
      type: 'Study',
      subjects: daySubjects,
    });
  }

  return { schedule, insight };
}

export function formatMinutes(mins) {
  const m = Number(mins || 0);
  const hours = Math.floor(m / 60);
  const rem = m % 60;
  if (hours === 0) return `${rem}m`;
  if (rem === 0) return `${hours}h`;
  return `${hours}h ${rem}m`;
}
