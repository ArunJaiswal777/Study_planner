from flask import Blueprint, render_template, request, redirect, url_for, session, flash
from app.extensions.database import db
from app.models.subject_model import Subject
from app.utils.auth_utils import login_required

subject_bp = Blueprint("subject", __name__)


@subject_bp.route("/subject")
@login_required
def subject_page():
    user_subjects = Subject.query.filter_by(user_id=session["user_id"]).all()
    return render_template("subject.html", subjects=user_subjects)


@subject_bp.route("/add_subject", methods=["GET", "POST"])
@login_required
def add_subject():
    if request.method == "POST":
        name = request.form.get("name", "").strip()
        difficulty = request.form.get("difficulty", "Easy")

        if not name:
            flash("Subject name cannot be empty.", "error")
            return render_template("add_subject.html")

        new_subject = Subject(
            name=name,
            difficulty=difficulty,
            user_id=session["user_id"],
        )
        db.session.add(new_subject)
        db.session.commit()

        flash("Subject added successfully.", "success")
        return redirect(url_for("subject.subject_page"))

    return render_template("add_subject.html")


@subject_bp.route("/edit_subject/<int:sid>", methods=["GET", "POST"])
@login_required
def edit_subject(sid):
    subject = Subject.query.filter_by(
        id=sid,
        user_id=session["user_id"],
    ).first_or_404()

    if request.method == "POST":
        name = request.form.get("name", "").strip()
        difficulty = request.form.get("difficulty", "Easy")

        if not name:
            flash("Subject name cannot be empty.", "error")
            return render_template("edit_subject.html", subject=subject)

        subject.name = name
        subject.difficulty = difficulty
        db.session.commit()

        flash("Subject updated.", "success")
        return redirect(url_for("subject.subject_page"))

    return render_template("edit_subject.html", subject=subject)


@subject_bp.route("/delete_subject/<int:sid>")
@login_required
def delete_subject(sid):
    subject = Subject.query.filter_by(
        id=sid,
        user_id=session["user_id"],
    ).first_or_404()

    db.session.delete(subject)
    db.session.commit()
    flash("Subject deleted.", "info")
    return redirect(url_for("subject.subject_page"))
