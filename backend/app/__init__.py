from flask import Flask
from app.config.settings import Config
from app.extensions.database import db
from app.routes import (
    auth_bp,
    dashboard_bp,
    subject_bp,
    study_bp,
    goal_bp,
    timetable_bp,
    reminder_bp,
    ai_bp,
)


def create_app():
    app = Flask(__name__)
    app.config.from_object(Config)

    db.init_app(app)

    app.register_blueprint(auth_bp)
    app.register_blueprint(dashboard_bp)
    app.register_blueprint(subject_bp)
    app.register_blueprint(study_bp)
    app.register_blueprint(goal_bp)
    app.register_blueprint(timetable_bp)
    app.register_blueprint(reminder_bp)
    app.register_blueprint(ai_bp)

    with app.app_context():
        db.create_all()

    return app
