from app.extensions.database import db
from datetime import datetime


class Reminder(db.Model):
    id = db.Column(db.Integer, primary_key=True)
    user_id = db.Column(db.Integer, db.ForeignKey("user.id"), nullable=False)
    title = db.Column(db.String(120), nullable=False)
    remind_at = db.Column(db.DateTime, default=datetime.utcnow, nullable=False)
    is_completed = db.Column(db.Boolean, default=False)
