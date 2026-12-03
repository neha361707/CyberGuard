from flask import Blueprint, request, jsonify
from backend.database.db import db
from backend.models.assessment import Assessment, AssessmentAnswer
from backend.services.seed_data import ASSESSMENT_QUESTIONS
from backend.services.scoring_engine import calculate_assessment_scores, CATEGORY_NAMES, WEIGHTS
from backend.services.recommendation_engine import generate_recommendations
from backend.utils.auth_middleware import token_required

assessment_bp = Blueprint('assessment', __name__, url_prefix='/api/assessment')

@assessment_bp.route('/questions', methods=['GET'])
@token_required
def get_questions(current_user):
    return jsonify({
        'total_questions': len(ASSESSMENT_QUESTIONS),
        'categories': [
            {'key': k, 'name': v, 'weight': int(WEIGHTS[k] * 100)}
            for k, v in CATEGORY_NAMES.items()
        ],
        'questions': ASSESSMENT_QUESTIONS
    }), 200


@assessment_bp.route('/submit', methods=['POST'])
@token_required
def submit_assessment(current_user):
    data = request.get_json() or {}
    answers = data.get('answers', {})

    if not isinstance(answers, dict) or not answers:
        return jsonify({'error': 'Please provide assessment answers'}), 400

    # Verify answers
    scores_result = calculate_assessment_scores(answers)

    try:
        new_assessment = Assessment(
            user_id=current_user.id,
            password_score=scores_result['password_score'],
            account_score=scores_result['account_score'],
            device_score=scores_result['device_score'],
            phishing_score=scores_result['phishing_score'],
            browsing_score=scores_result['browsing_score'],
            overall_score=scores_result['overall_score'],
            status_level=scores_result['status_level']
        )
        db.session.add(new_assessment)
        db.session.flush()

        # Save individual answers
        for ans in scores_result['processed_answers']:
            answer_record = AssessmentAnswer(
                assessment_id=new_assessment.id,
                question_id=ans['question_id'],
                category=ans['category'],
                selected_choice=ans['selected_choice'],
                score_value=ans['score_value']
            )
            db.session.add(answer_record)

        db.session.commit()

        # Generate dynamic recommendations based on answers
        recommendations = generate_recommendations(answers, scores_result)

        return jsonify({
            'message': 'Assessment submitted successfully',
            'assessment': new_assessment.to_dict(),
            'category_breakdown': scores_result['category_breakdown'],
            'strengths': scores_result['strengths'],
            'weaknesses': scores_result['weaknesses'],
            'recommendations': recommendations
        }), 201

    except Exception as e:
        db.session.rollback()
        return jsonify({'error': 'Failed to save assessment. Please try again.'}), 500


@assessment_bp.route('/history', methods=['GET'])
@token_required
def get_history(current_user):
    assessments = Assessment.query.filter_by(user_id=current_user.id)\
        .order_by(Assessment.created_at.asc())\
        .all()

    assessment_list = [a.to_dict() for a in assessments]

    # Calculate progression metrics
    current_score = assessment_list[-1]['overall_score'] if assessment_list else 0
    previous_score = assessment_list[-2]['overall_score'] if len(assessment_list) >= 2 else None
    improvement = round(current_score - previous_score, 1) if previous_score is not None else 0
    best_score = max([a['overall_score'] for a in assessment_list]) if assessment_list else 0

    return jsonify({
        'total_assessments': len(assessment_list),
        'current_score': current_score,
        'previous_score': previous_score,
        'improvement': improvement,
        'best_score': best_score,
        'history': assessment_list
    }), 200


@assessment_bp.route('/<int:assessment_id>', methods=['GET'])
@token_required
def get_assessment_detail(current_user, assessment_id):
    assessment = Assessment.query.filter_by(id=assessment_id, user_id=current_user.id).first()
    if not assessment:
        return jsonify({'error': 'Assessment record not found'}), 404

    answers_dict = {a.question_id: a.selected_choice for a in assessment.answers}
    scores_result = calculate_assessment_scores(answers_dict)
    recommendations = generate_recommendations(answers_dict, scores_result)

    return jsonify({
        'assessment': assessment.to_dict(include_answers=True),
        'category_breakdown': scores_result['category_breakdown'],
        'strengths': scores_result['strengths'],
        'weaknesses': scores_result['weaknesses'],
        'recommendations': recommendations
    }), 200
