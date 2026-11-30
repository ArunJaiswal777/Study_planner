from flask import Blueprint, jsonify, session
from app.models.reminder_model import Reminder
from app.utils.auth_utils import login_required

reminder_bp = Blueprint("reminder", __name__)


@reminder_bp.route("/reminders")
@login_required
def list_reminders():
    reminders = Reminder.query.filter_by(user_id=session["user_id"]).all()
    return jsonify([
        {
            "id": r.id,
            "title": r.title,
            "remind_at": r.remind_at.isoformat(),
            "is_completed": r.is_completed,
        }
        for r in reminders
    ])
