from flask import Blueprint, jsonify
from backend.models.assessment import Assessment
from backend.services.scoring_engine import calculate_assessment_scores
from backend.services.recommendation_engine import generate_recommendations
from backend.utils.auth_middleware import token_required

recommendations_bp = Blueprint('recommendations', __name__, url_prefix='/api/recommendations')

@recommendations_bp.route('', methods=['GET'])
@token_required
def get_recommendations(current_user):
    # Fetch latest assessment
    latest_assessment = Assessment.query.filter_by(user_id=current_user.id)\
        .order_by(Assessment.created_at.desc())\
        .first()

    if not latest_assessment:
        return jsonify({
            'has_assessment': False,
            'message': 'No assessment completed yet. Take your first Cyber Hygiene Assessment to unlock personalized recommendations.',
            'recommendations': []
        }), 200

    # Extract answers
    answers_dict = {a.question_id: a.selected_choice for a in latest_assessment.answers}
    scores_result = calculate_assessment_scores(answers_dict)
    recommendations = generate_recommendations(answers_dict, scores_result)

    high_priority_count = sum(1 for r in recommendations if r['priority'] == 'HIGH')
    medium_priority_count = sum(1 for r in recommendations if r['priority'] == 'MEDIUM')
    low_priority_count = sum(1 for r in recommendations if r['priority'] == 'LOW')

    return jsonify({
        'has_assessment': True,
        'assessment_id': latest_assessment.id,
        'overall_score': latest_assessment.overall_score,
        'status_level': latest_assessment.status_level,
        'total_recommendations': len(recommendations),
        'high_priority_count': high_priority_count,
        'medium_priority_count': medium_priority_count,
        'low_priority_count': low_priority_count,
        'recommendations': recommendations
    }), 200
