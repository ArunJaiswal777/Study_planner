from datetime import datetime, date
from flask import Blueprint, render_template, request, redirect, url_for, session, flash
from app.extensions.database import db
from app.models.subject_model import Subject
from app.models.study_session_model import StudySession
from app.utils.auth_utils import login_required

study_bp = Blueprint("study", __name__)


@study_bp.route("/session")
@login_required
def session_page():
    user_id = session["user_id"]
    sessions = (
        db.session.query(StudySession, Subject)
        .join(Subject, StudySession.subject_id == Subject.id)
        .filter(StudySession.user_id == user_id)
        .order_by(StudySession.date.desc())
        .all()
    )
    subjects = Subject.query.filter_by(user_id=user_id).all()
    return render_template("session.html", sessions=sessions, subjects=subjects)


@study_bp.route("/add_session", methods=["GET", "POST"])
@login_required
def add_session():
    user_id = session["user_id"]
    subjects = Subject.query.filter_by(user_id=user_id).all()

    if request.method == "POST":
        subject_id = request.form.get("subject_id")
        duration = request.form.get("duration")
        date_value = request.form.get("date")

        try:
            duration_int = int(duration)
        except (TypeError, ValueError):
            flash("Duration must be a number.", "error")
            return render_template("session.html", subjects=subjects)

        try:
            date_obj = datetime.strptime(date_value, "%Y-%m-%d").date()
        except (TypeError, ValueError):
            flash("Invalid date.", "error")
            return render_template("session.html", subjects=subjects)

        new_session = StudySession(
            user_id=user_id,
            subject_id=subject_id,
            duration=duration_int,
            date=date_obj,
        )
        db.session.add(new_session)
        db.session.commit()

        flash("Study session added.", "success")
        return redirect(url_for("study.session_page"))

    today = date.today()
    return render_template("add_session.html", subjects=subjects, today=today)


@study_bp.route("/edit_session/<int:sid>", methods=["GET", "POST"])
@login_required
def edit_session(sid):
    user_id = session["user_id"]
    session_obj = StudySession.query.filter_by(
        id=sid,
        user_id=user_id,
    ).first_or_404()

    subjects = Subject.query.filter_by(user_id=user_id).all()

    if request.method == "POST":
        subject_id = request.form.get("subject_id")
        duration = request.form.get("duration")
        date_value = request.form.get("date")

        try:
            duration_int = int(duration)
        except (TypeError, ValueError):
            flash("Duration must be a number.", "error")
            return render_template(
                "edit_session.html",
                session=session_obj,
                subjects=subjects,
            )

        try:
            date_obj = datetime.strptime(date_value, "%Y-%m-%d").date()
        except (TypeError, ValueError):
            flash("Invalid date.", "error")
            return render_template(
                "edit_session.html",
                session=session_obj,
                subjects=subjects,
            )

        session_obj.subject_id = subject_id
        session_obj.duration = duration_int
        session_obj.date = date_obj
        db.session.commit()

        flash("Session updated.", "success")
        return redirect(url_for("study.session_page"))

    return render_template(
        "edit_session.html",
        study_session=session_obj,
        subjects=subjects,
    )


@study_bp.route("/delete_session/<int:sid>")
@login_required
def delete_session(sid):
    user_id = session["user_id"]
    session_obj = StudySession.query.filter_by(
        id=sid,
        user_id=user_id,
    ).first_or_404()

    db.session.delete(session_obj)
    db.session.commit()
    flash("Session deleted.", "info")
    return redirect(url_for("study.session_page"))
