from datetime import date


def calculate_study_goal(user_subjects, exam_date):
    """
    Simple AI-ish rule-based logic.
    Later we can replace this with ML easily.
    """
    difficulty_hours = {
        "Easy": 20,
        "Medium": 35,
        "Hard": 50,
    }

    total_hours = 0
    for s in user_subjects:
        total_hours += difficulty_hours.get(s.difficulty, 20)

    total_minutes = total_hours * 60

    days_left = (exam_date - date.today()).days
    if days_left <= 0:
        days_left = 1

    recommended_daily_minutes = round(total_minutes / days_left)

    return total_minutes, recommended_daily_minutes
