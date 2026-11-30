from app.routes.auth_routes import auth_bp
from app.routes.dashboard_routes import dashboard_bp
from app.routes.subject_routes import subject_bp
from app.routes.study_routes import study_bp
from app.routes.goal_routes import goal_bp
from app.routes.timetable_routes import timetable_bp
from app.routes.reminder_routes import reminder_bp
from app.routes.ai_routes import ai_bp

__all__ = [
    "auth_bp",
    "dashboard_bp",
    "subject_bp",
    "study_bp",
    "goal_bp",
    "timetable_bp",
    "reminder_bp",
    "ai_bp",
]
