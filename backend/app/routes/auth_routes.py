import re
from flask import Blueprint, render_template, request, redirect, url_for, session, flash
from app.extensions.database import db
from app.models.user_model import User
from app.utils.auth_utils import login_required

auth_bp = Blueprint("auth", __name__)


@auth_bp.route("/")
@login_required
def home():
    return redirect(url_for("dashboard.dashboard"))


@auth_bp.route("/register", methods=["GET", "POST"])
def register():
    if request.method == "POST":
        username = request.form.get("username", "").strip()
        email = request.form.get("email", "").strip()
        password = request.form.get("password", "")
        confirm_password = request.form.get("confirm_password", "")

        existing = User.query.filter_by(username=username).first()
        if existing:
            flash("Username already exists. Please choose another.", "error")
            return render_template("register.html", username=username, email=email)

        if (
            len(password) < 8
            or not re.search(r"[A-Z]", password)
            or not re.search(r"[a-z]", password)
            or not re.search(r"\d", password)
        ):
            flash(
                "Password must be at least 8 characters and include "
                "one uppercase, one lowercase letter, and one number.",
                "error",
            )
            return render_template("register.html", username=username, email=email)

        if password != confirm_password:
            flash("Passwords do not match.", "error")
            return render_template("register.html", username=username, email=email)

        new_user = User(username=username, email=email)
        new_user.set_password(password)
        db.session.add(new_user)
        db.session.commit()

        session["user_id"] = new_user.id
        flash("Registration successful! 🎉", "success")
        return redirect(url_for("dashboard.dashboard"))

    return render_template("register.html")


@auth_bp.route("/login", methods=["GET", "POST"])
def login():
    if request.method == "POST":
        username = request.form.get("username", "").strip()
        password = request.form.get("password", "")

        user = User.query.filter_by(username=username).first()
        if user and user.check_password(password):
            session["user_id"] = user.id
            flash("Logged in successfully!", "success")
            return redirect(url_for("dashboard.dashboard"))

        flash("Invalid username or password.", "error")
        return render_template("login.html", username=username)

    return render_template("login.html")


@auth_bp.route("/logout")
@login_required
def logout():
    session.clear()
    flash("You have been logged out.", "info")
    return redirect(url_for("auth.login"))


@auth_bp.route("/profile", methods=["GET", "POST"])
@login_required
def profile():
    user = User.query.get_or_404(session["user_id"])

    if request.method == "POST":
        new_username = request.form.get("username", "").strip()
        new_email = request.form.get("email", "").strip()

        if not new_username:
            flash("Username cannot be empty.", "error")
            return render_template("profile.html", user=user)

        other = User.query.filter(
            User.username == new_username,
            User.id != user.id,
        ).first()
        if other:
            flash("That username is already taken.", "error")
            return render_template("profile.html", user=user)

        user.username = new_username
        user.email = new_email
        db.session.commit()

        flash("Profile updated successfully.", "success")
        return redirect(url_for("auth.profile"))

    return render_template("profile.html", user=user)
