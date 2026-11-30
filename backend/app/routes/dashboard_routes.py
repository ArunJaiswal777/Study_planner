import calendar
from datetime import datetime
from flask import Blueprint, render_template, session
from app.models.user_model import User
from app.models.subject_model import Subject
from app.models.study_session_model import StudySession
from app.models.goal_model import StudyGoal
from app.services.streak_service import calculate_streak
from app.utils.auth_utils import login_required

dashboard_bp = Blueprint("dashboard", __name__)


@dashboard_bp.route("/dashboard")
@login_required
def dashboard():
    user_id = session["user_id"]
    user = User.query.get_or_404(user_id)

    subjects = Subject.query.filter_by(user_id=user_id).all()
    sessions = (
        StudySession.query.filter_by(user_id=user_id)
        .order_by(StudySession.date.desc())
        .all()
    )

    total_subjects = len(subjects)
    total_sessions = len(sessions)
    total_minutes = sum(s.duration for s in sessions)

    goal = StudyGoal.query.filter_by(user_id=user_id).first()

    progress_percent = None
    if goal and goal.total_required_minutes > 0:
        progress_percent = round(
            (total_minutes / goal.total_required_minutes) * 100,
            1,
        )

    current_streak, longest_streak = calculate_streak(user_id)

    return render_template(
        "dashboard.html",
        username=user.username,
        total_subjects=total_subjects,
        total_sessions=total_sessions,
        total_minutes=total_minutes,
        goal=goal,
        progress_percent=progress_percent,
        current_streak=current_streak,
        longest_streak=longest_streak,
    )


@dashboard_bp.route("/streak_history")
@login_required
def streak_history():
    user_id = session["user_id"]
    current_streak, longest_streak = calculate_streak(user_id)

    sessions = StudySession.query.filter_by(user_id=user_id).all()
    activity_map = {}
    for s in sessions:
        d_str = s.date.strftime("%Y-%m-%d")
        activity_map[d_str] = activity_map.get(d_str, 0) + s.duration

    now = datetime.now()
    year = now.year
    month = now.month

    cal = calendar.monthcalendar(year, month)
    month_name = calendar.month_name[month]

    return render_template(
        "streak_history.html",
        current_streak=current_streak,
        longest_streak=longest_streak,
        activity_map=activity_map,
        calendar_matrix=cal,
        year=year,
        month=month,
        month_name=month_name,
        today_str=now.strftime("%Y-%m-%d"),
    )


@dashboard_bp.route("/summary")
@login_required
def summary():
    user_id = session["user_id"]

    subjects = Subject.query.filter_by(user_id=user_id).all()
    sessions = StudySession.query.filter_by(user_id=user_id).all()

    detailed_sessions = []
    subject_breakdown = {}

    for s in sessions:
        subject = Subject.query.get(s.subject_id)
        name = subject.name if subject else "Unknown"

        detailed_sessions.append({
            "subject_name": name,
            "duration": s.duration,
        })

        if name in subject_breakdown:
            subject_breakdown[name] += s.duration
        else:
            subject_breakdown[name] = s.duration

    total_time = sum(s.duration for s in sessions)

    return render_template(
        "summary.html",
        subjects=subjects,
        sessions=detailed_sessions,
        total_minutes=total_time,
        subject_breakdown=subject_breakdown,
    )
