from flask import Blueprint, render_template, request, session
from app.services.timetable_service import generate_algorithm
from app.utils.auth_utils import login_required

timetable_bp = Blueprint("timetable", __name__)


@timetable_bp.route("/timetable", methods=["GET", "POST"])
@login_required
def timetable():
    default_daily = 120

    if request.method == "POST":
        try:
            default_daily = int(request.form.get("daily_time", 120))
        except ValueError:
            pass

    schedule_data, insight = generate_algorithm(session["user_id"], default_daily)

    return render_template(
        "timetable.html",
        schedule=schedule_data,
        insight=insight,
        daily_minutes=default_daily,
    )
