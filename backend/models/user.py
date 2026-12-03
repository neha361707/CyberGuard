from datetime import datetime, timezone
from werkzeug.security import generate_password_hash, check_password_hash
from backend.database.db import db

class User(db.Model):
    __tablename__ = 'users'

    id = db.Column(db.Integer, primary_key=True)
    name = db.Column(db.String(120), nullable=False)
    email = db.Column(db.String(150), unique=True, nullable=False, index=True)
    password_hash = db.Column(db.String(255), nullable=False)
    created_at = db.Column(db.DateTime, default=lambda: datetime.now(timezone.utc))

    # Relationships
    assessments = db.relationship('Assessment', backref='user', lazy=True, cascade="all, delete-orphan", order_by="Assessment.created_at.desc()")
    checklist_items = db.relationship('ChecklistItem', backref='user', lazy=True, cascade="all, delete-orphan")
    quiz_results = db.relationship('QuizResult', backref='user', lazy=True, cascade="all, delete-orphan", order_by="QuizResult.created_at.desc()")

    def set_password(self, password: str):
        self.password_hash = generate_password_hash(password)

    def check_password(self, password: str) -> bool:
        return check_password_hash(self.password_hash, password)

    def to_dict(self):
        return {
            'id': self.id,
            'name': self.name,
            'email': self.email,
            'created_at': self.created_at.isoformat() if self.created_at else None
        }
