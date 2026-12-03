from datetime import datetime, timezone
from backend.database.db import db

class QuizResult(db.Model):
    __tablename__ = 'quiz_results'

    id = db.Column(db.Integer, primary_key=True)
    user_id = db.Column(db.Integer, db.ForeignKey('users.id', ondelete='CASCADE'), nullable=False, index=True)
    score = db.Column(db.Integer, nullable=False)
    total_questions = db.Column(db.Integer, nullable=False, default=10)
    percentage = db.Column(db.Float, nullable=False)
    created_at = db.Column(db.DateTime, default=lambda: datetime.now(timezone.utc), index=True)

    # Detailed recorded answers
    answers = db.relationship('QuizAnswer', backref='quiz_result', lazy=True, cascade="all, delete-orphan")

    def to_dict(self, include_answers=False):
        data = {
            'id': self.id,
            'user_id': self.user_id,
            'score': self.score,
            'total_questions': self.total_questions,
            'percentage': round(self.percentage, 1),
            'created_at': self.created_at.isoformat() if self.created_at else None
        }
        if include_answers:
            data['answers'] = [a.to_dict() for a in self.answers]
        return data


class QuizAnswer(db.Model):
    __tablename__ = 'quiz_answers'

    id = db.Column(db.Integer, primary_key=True)
    quiz_result_id = db.Column(db.Integer, db.ForeignKey('quiz_results.id', ondelete='CASCADE'), nullable=False, index=True)
    question_id = db.Column(db.Integer, nullable=False)
    selected_option = db.Column(db.Integer, nullable=False)
    is_correct = db.Column(db.Boolean, nullable=False)

    def to_dict(self):
        return {
            'id': self.id,
            'quiz_result_id': self.quiz_result_id,
            'question_id': self.question_id,
            'selected_option': self.selected_option,
            'is_correct': self.is_correct
        }
