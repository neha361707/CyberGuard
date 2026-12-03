from flask import Blueprint, request, jsonify
from backend.database.db import db
from backend.models.assessment import Assessment
from backend.models.checklist import ChecklistItem
from backend.models.quiz import QuizResult
from backend.utils.auth_middleware import token_required

profile_bp = Blueprint('profile', __name__, url_prefix='/api/profile')

@profile_bp.route('', methods=['GET'])
@token_required
def get_profile(current_user):
    latest_assessment = Assessment.query.filter_by(user_id=current_user.id)\
        .order_by(Assessment.created_at.desc())\
        .first()

    total_assessments = Assessment.query.filter_by(user_id=current_user.id).count()

    checklist_items = ChecklistItem.query.filter_by(user_id=current_user.id).all()
    completed_checklist = sum(1 for i in checklist_items if i.completed)
    total_checklist = len(checklist_items)
    checklist_progress = round((completed_checklist / total_checklist * 100), 1) if total_checklist > 0 else 0

    quiz_results = QuizResult.query.filter_by(user_id=current_user.id).all()
    total_quizzes = len(quiz_results)
    best_quiz_score = max([q.score for q in quiz_results]) if quiz_results else 0

    return jsonify({
        'user': current_user.to_dict(),
        'stats': {
            'current_cyber_score': round(latest_assessment.overall_score, 1) if latest_assessment else None,
            'status_level': latest_assessment.status_level if latest_assessment else 'Unassessed',
            'assessments_completed': total_assessments,
            'checklist_completed': completed_checklist,
            'checklist_total': total_checklist,
            'checklist_percentage': checklist_progress,
            'quizzes_completed': total_quizzes,
            'best_quiz_score': best_quiz_score
        }
    }), 200


@profile_bp.route('', methods=['PUT'])
@token_required
def update_profile(current_user):
    data = request.get_json() or {}
    new_name = data.get('name', '').strip()

    if not new_name or len(new_name) < 2:
        return jsonify({'error': 'Name must be at least 2 characters long'}), 400

    current_user.name = new_name
    db.session.commit()

    return jsonify({
        'message': 'Profile updated successfully',
        'user': current_user.to_dict()
    }), 200
