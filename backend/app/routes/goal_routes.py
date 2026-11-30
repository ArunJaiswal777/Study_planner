from datetime import datetime
from flask import Blueprint, render_template, request, redirect, url_for, session, flash
from app.extensions.database import db
from app.models.subject_model import Subject
from app.models.goal_model import StudyGoal
from app.services.goal_service import calculate_study_goal
from app.utils.auth_utils import login_required

goal_bp = Blueprint("goal", __name__)


@goal_bp.route("/set_goal", methods=["GET", "POST"])
@login_required
def set_goal():
    user_id = session["user_id"]
    user_subjects = Subject.query.filter_by(user_id=user_id).all()
    existing_goal = StudyGoal.query.filter_by(user_id=user_id).first()

    if request.method == "POST":
        date_value = request.form.get("exam_date")
        try:
            exam_date = datetime.strptime(date_value, "%Y-%m-%d").date()
        except (TypeError, ValueError):
            flash("Invalid date.", "error")
            return render_template(
                "set_goal.html",
                subjects=user_subjects,
                existing_goal=existing_goal,
            )

        if not user_subjects:
            flash("Add at least one subject before setting a goal.", "error")
            return render_template(
                "set_goal.html",
                subjects=user_subjects,
                existing_goal=existing_goal,
            )

        total_minutes, daily_mins = calculate_study_goal(user_subjects, exam_date)

        if existing_goal:
            existing_goal.exam_date = exam_date
            existing_goal.total_required_minutes = total_minutes
            existing_goal.recommended_daily_minutes = daily_mins
        else:
            new_goal = StudyGoal(
                user_id=user_id,
                exam_date=exam_date,
                total_required_minutes=total_minutes,
                recommended_daily_minutes=daily_mins,
            )
            db.session.add(new_goal)

        db.session.commit()
        flash("AI study goal updated ✅", "success")
        return redirect(url_for("dashboard.dashboard"))

    return render_template(
        "set_goal.html",
        subjects=user_subjects,
        existing_goal=existing_goal,
    )
