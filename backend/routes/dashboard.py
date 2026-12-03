from flask import Blueprint, jsonify
from backend.models.assessment import Assessment
from backend.models.checklist import ChecklistItem
from backend.models.quiz import QuizResult
from backend.services.scoring_engine import calculate_assessment_scores
from backend.services.recommendation_engine import generate_recommendations
from backend.utils.auth_middleware import token_required

dashboard_bp = Blueprint('dashboard', __name__, url_prefix='/api/dashboard')

@dashboard_bp.route('', methods=['GET'])
@token_required
def get_dashboard_summary(current_user):
    # 1. Fetch user's assessments ordered chronologically
    assessments = Assessment.query.filter_by(user_id=current_user.id)\
        .order_by(Assessment.created_at.asc())\
        .all()

    total_assessments = len(assessments)
    latest_assessment = assessments[-1] if assessments else None
    previous_assessment = assessments[-2] if total_assessments >= 2 else None

    # Score Metrics
    if latest_assessment:
        current_score = round(latest_assessment.overall_score, 1)
        status_level = latest_assessment.status_level
        category_scores = {
            'password_score': round(latest_assessment.password_score, 1),
            'account_score': round(latest_assessment.account_score, 1),
            'device_score': round(latest_assessment.device_score, 1),
            'phishing_score': round(latest_assessment.phishing_score, 1),
            'browsing_score': round(latest_assessment.browsing_score, 1)
        }
        assessment_id = latest_assessment.id
        assessed_at = latest_assessment.created_at.isoformat() if latest_assessment.created_at else None
    else:
        current_score = None
        status_level = "Unassessed"
        category_scores = {
            'password_score': 0,
            'account_score': 0,
            'device_score': 0,
            'phishing_score': 0,
            'browsing_score': 0
        }
        assessment_id = None
        assessed_at = None

    # Previous Score & Improvement
    previous_score = round(previous_assessment.overall_score, 1) if previous_assessment else None
    improvement = round(current_score - previous_score, 1) if (current_score is not None and previous_score is not None) else 0

    # 2. Recommendations Preview (Top 4 priority items)
    recommendations_preview = []
    if latest_assessment and latest_assessment.answers:
        answers_dict = {a.question_id: a.selected_choice for a in latest_assessment.answers}
        scores_result = calculate_assessment_scores(answers_dict)
        all_recs = generate_recommendations(answers_dict, scores_result)
        recommendations_preview = all_recs[:4]

    # 3. Checklist status
    checklist_items = ChecklistItem.query.filter_by(user_id=current_user.id).all()
    total_checklist = len(checklist_items)
    completed_checklist = sum(1 for i in checklist_items if i.completed)
    checklist_progress = round((completed_checklist / total_checklist * 100), 1) if total_checklist > 0 else 0

    # 4. Phishing Quiz status
    latest_quiz = QuizResult.query.filter_by(user_id=current_user.id)\
        .order_by(QuizResult.created_at.desc())\
        .first()

    quiz_summary = {
        'taken': latest_quiz is not None,
        'latest_score': latest_quiz.score if latest_quiz else 0,
        'total_questions': latest_quiz.total_questions if latest_quiz else 10,
        'percentage': latest_quiz.percentage if latest_quiz else 0
    }

    # 5. History Trend for mini sparkline/chart
    history_trend = [
        {
            'id': a.id,
            'score': round(a.overall_score, 1),
            'date': a.created_at.strftime('%b %d, %H:%M') if a.created_at else ''
        }
        for a in assessments
    ]

    return jsonify({
        'user': {
            'id': current_user.id,
            'name': current_user.name,
            'email': current_user.email
        },
        'has_completed_assessment': latest_assessment is not None,
        'assessment_id': assessment_id,
        'current_score': current_score,
        'status_level': status_level,
        'previous_score': previous_score,
        'improvement': improvement,
        'assessed_at': assessed_at,
        'category_scores': category_scores,
        'recommendations_preview': recommendations_preview,
        'checklist': {
            'completed': completed_checklist,
            'total': total_checklist,
            'progress_percentage': checklist_progress
        },
        'quiz': quiz_summary,
        'total_assessments': total_assessments,
        'history_trend': history_trend
    }), 200
