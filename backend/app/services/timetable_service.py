from datetime import date
from app.models.subject_model import Subject
from app.models.study_session_model import StudySession
from app.models.goal_model import StudyGoal


def generate_algorithm(user_id, daily_minutes):
    """
    Rule-based generator for study timetable.
    """
    subjects = Subject.query.filter_by(user_id=user_id).all()
    sessions = StudySession.query.filter_by(user_id=user_id).all()
    goal = StudyGoal.query.filter_by(user_id=user_id).first()

    weights = {"Easy": 20, "Medium": 35, "Hard": 50}
    base_minutes = 60

    days_to_plan = 7
    if goal:
        days_left = (goal.exam_date - date.today()).days
        if days_left > 0:
            days_to_plan = min(days_left, 30)

    subject_data = []
    total_remaining_work = 0

    for s in subjects:
        req = weights.get(s.difficulty, 20) * base_minutes
        studied = sum(sess.duration for sess in sessions if sess.subject_id == s.id)
        rem = max(0, req - studied)

        subject_data.append({
            "id": s.id,
            "name": s.name,
            "difficulty": s.difficulty,
            "remaining": rem,
        })
        total_remaining_work += rem

    schedule = []
    insight = "You are on track! Keep it up."

    if total_remaining_work > (daily_minutes * days_to_plan):
        insight = "You are behind schedule. Consider increasing your daily study time or focusing on Hard subjects."

    active_subjects = [s for s in subject_data if s["remaining"] > 0]

    if not active_subjects:
        return [], "All subjects completed based on base requirements!"

    current_idx = 0

    for day_num in range(1, days_to_plan + 1):
        if day_num % 7 == 0:
            schedule.append({
                "day": day_num,
                "type": "Revision",
                "subjects": [],
                "note": "Review notes and flashcards for all subjects.",
            })
            continue

        day_subjects = []
        todays_picks = []
        for _ in range(2):
            subj = active_subjects[current_idx % len(active_subjects)]
            if subj not in todays_picks:
                todays_picks.append(subj)
            current_idx += 1

        subset_rem = sum(p["remaining"] for p in todays_picks)
        allocated_today = 0

        for i, s in enumerate(todays_picks):
            if i == len(todays_picks) - 1:
                mins = daily_minutes - allocated_today
            else:
                if subset_rem > 0:
                    ratio = s["remaining"] / subset_rem
                    mins = int(daily_minutes * ratio)
                else:
                    mins = int(daily_minutes / len(todays_picks))

            if mins <= 5:
                mins = 15

            day_subjects.append({
                "name": s["name"],
                "time": mins,
                "difficulty": s["difficulty"],
            })

            for original in active_subjects:
                if original["id"] == s["id"]:
                    original["remaining"] = max(0, original["remaining"] - mins)

            allocated_today += mins

        schedule.append({
            "day": day_num,
            "type": "Study",
            "subjects": day_subjects,
        })

    return schedule, insight
