from datetime import date, timedelta
from app.models.study_session_model import StudySession


def calculate_streak(user_id):
    """
    Calculates current and longest study streak.
    A valid study day requires >= 30 minutes of total study time.
    """
    sessions = (
        StudySession.query.filter_by(user_id=user_id)
        .order_by(StudySession.date)
        .all()
    )

    if not sessions:
        return 0, 0

    daily_minutes = {}
    for s in sessions:
        daily_minutes[s.date] = daily_minutes.get(s.date, 0) + s.duration

    valid_dates = sorted([d for d, mins in daily_minutes.items() if mins >= 30])

    if not valid_dates:
        return 0, 0

    current_streak = 0
    longest_streak = 0

    today = date.today()
    yesterday = today - timedelta(days=1)

    if valid_dates:
        temp_streak = 1
        longest_streak = 1

        for i in range(1, len(valid_dates)):
            delta = (valid_dates[i] - valid_dates[i - 1]).days
            if delta == 1:
                temp_streak += 1
            else:
                temp_streak = 1

            if temp_streak > longest_streak:
                longest_streak = temp_streak

        last_valid = valid_dates[-1]
        if last_valid == today or last_valid == yesterday:
            current_streak = 1
            for i in range(len(valid_dates) - 2, -1, -1):
                if (valid_dates[i + 1] - valid_dates[i]).days == 1:
                    current_streak += 1
                else:
                    break
        else:
            current_streak = 0

    return current_streak, longest_streak
