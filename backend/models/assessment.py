from datetime import datetime, timezone
from backend.database.db import db

class Assessment(db.Model):
    __tablename__ = 'assessments'

    id = db.Column(db.Integer, primary_key=True)
    user_id = db.Column(db.Integer, db.ForeignKey('users.id', ondelete='CASCADE'), nullable=False, index=True)

    # Category scores (0 - 100)
    password_score = db.Column(db.Float, nullable=False, default=0.0)
    account_score = db.Column(db.Float, nullable=False, default=0.0)
    device_score = db.Column(db.Float, nullable=False, default=0.0)
    phishing_score = db.Column(db.Float, nullable=False, default=0.0)
    browsing_score = db.Column(db.Float, nullable=False, default=0.0)

    # Aggregated weighted score (0 - 100)
    overall_score = db.Column(db.Float, nullable=False, default=0.0)
    status_level = db.Column(db.String(50), nullable=False, default='Moderate')  # Excellent, Good, Moderate, Needs Improvement

    created_at = db.Column(db.DateTime, default=lambda: datetime.now(timezone.utc), index=True)

    # Detailed answers
    answers = db.relationship('AssessmentAnswer', backref='assessment', lazy=True, cascade="all, delete-orphan")

    def to_dict(self, include_answers=False):
        data = {
            'id': self.id,
            'user_id': self.user_id,
            'password_score': round(self.password_score, 1),
            'account_score': round(self.account_score, 1),
            'device_score': round(self.device_score, 1),
            'phishing_score': round(self.phishing_score, 1),
            'browsing_score': round(self.browsing_score, 1),
            'overall_score': round(self.overall_score, 1),
            'status_level': self.status_level,
            'created_at': self.created_at.isoformat() if self.created_at else None
        }
        if include_answers:
            data['answers'] = [a.to_dict() for a in self.answers]
        return data


class AssessmentAnswer(db.Model):
    __tablename__ = 'assessment_answers'

    id = db.Column(db.Integer, primary_key=True)
    assessment_id = db.Column(db.Integer, db.ForeignKey('assessments.id', ondelete='CASCADE'), nullable=False, index=True)
    question_id = db.Column(db.String(50), nullable=False)
    category = db.Column(db.String(50), nullable=False)
    selected_choice = db.Column(db.String(50), nullable=False) # 'yes', 'sometimes', 'no'
    score_value = db.Column(db.Float, nullable=False, default=0.0) # 0.0 - 1.0

    def to_dict(self):
        return {
            'id': self.id,
            'assessment_id': self.assessment_id,
            'question_id': self.question_id,
            'category': self.category,
            'selected_choice': self.selected_choice,
            'score_value': self.score_value
        }
