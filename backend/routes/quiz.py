from flask import Blueprint, request, jsonify
from backend.database.db import db
from backend.models.quiz import QuizResult, QuizAnswer
from backend.services.seed_data import PHISHING_QUIZ_QUESTIONS
from backend.utils.auth_middleware import token_required

quiz_bp = Blueprint('quiz', __name__, url_prefix='/api/quiz')

@quiz_bp.route('/questions', methods=['GET'])
@token_required
def get_quiz_questions(current_user):
    # Strip correct answers from response to ensure clean client quiz testing
    sanitized_questions = []
    for q in PHISHING_QUIZ_QUESTIONS:
        sanitized_questions.append({
            'id': q['id'],
            'title': q['title'],
            'scenario': q['scenario'],
            'options': q['options']
        })

    return jsonify({
        'total_questions': len(sanitized_questions),
        'questions': sanitized_questions
    }), 200


@quiz_bp.route('/submit', methods=['POST'])
@token_required
def submit_quiz(current_user):
    data = request.get_json() or {}
    user_answers = data.get('answers', {}) # Dict of { "1": 2, "2": 1, ... } (question_id -> selected_option index)

    if not isinstance(user_answers, dict) or not user_answers:
        return jsonify({'error': 'Please provide quiz answers'}), 400

    q_lookup = {q['id']: q for q in PHISHING_QUIZ_QUESTIONS}
    total_q = len(PHISHING_QUIZ_QUESTIONS)
    correct_count = 0
    detailed_feedback = []
    saved_answers = []

    for q_id, q_data in q_lookup.items():
        # User selected option (0-indexed)
        selected = user_answers.get(str(q_id))
        if selected is None:
            selected = user_answers.get(q_id, -1)

        try:
            selected_idx = int(selected)
        except (ValueError, TypeError):
            selected_idx = -1

        is_correct = (selected_idx == q_data['correct_option'])
        if is_correct:
            correct_count += 1

        detailed_feedback.append({
            'question_id': q_id,
            'title': q_data['title'],
            'scenario': q_data['scenario'],
            'options': q_data['options'],
            'selected_option': selected_idx,
            'correct_option': q_data['correct_option'],
            'is_correct': is_correct,
            'explanation': q_data['explanation'],
            'security_tip': q_data['security_tip']
        })

        saved_answers.append({
            'question_id': q_id,
            'selected_option': selected_idx,
            'is_correct': is_correct
        })

    percentage = round((correct_count / total_q) * 100.0, 1)

    # Performance assessment badge
    if percentage >= 90:
        performance = "Cyber Sentinel (Outstanding)"
        recommendation = "You have exceptional phishing detection skills. Keep maintaining strong skepticism regarding unsolicited messages."
    elif percentage >= 70:
        performance = "Security Aware (Good)"
        recommendation = "Good phishing detection instinct. Review subtle red flags like lookalike typo domains and urgency triggers."
    else:
        performance = "Vulnerable (Needs Practice)"
        recommendation = "High vulnerability to social engineering. Always verify message senders independently before clicking any links."

    try:
        new_result = QuizResult(
            user_id=current_user.id,
            score=correct_count,
            total_questions=total_q,
            percentage=percentage
        )
        db.session.add(new_result)
        db.session.flush()

        for ans in saved_answers:
            ans_record = QuizAnswer(
                quiz_result_id=new_result.id,
                question_id=ans['question_id'],
                selected_option=ans['selected_option'],
                is_correct=ans['is_correct']
            )
            db.session.add(ans_record)

        db.session.commit()

        return jsonify({
            'message': 'Quiz completed',
            'result': new_result.to_dict(),
            'performance': performance,
            'recommendation': recommendation,
            'feedback': detailed_feedback
        }), 201

    except Exception as e:
        db.session.rollback()
        return jsonify({'error': 'Failed to save quiz results'}), 500


@quiz_bp.route('/history', methods=['GET'])
@token_required
def get_quiz_history(current_user):
    results = QuizResult.query.filter_by(user_id=current_user.id)\
        .order_by(QuizResult.created_at.desc())\
        .all()

    results_list = [r.to_dict() for r in results]
    best_score = max([r['score'] for r in results_list]) if results_list else 0
    total_quizzes = len(results_list)

    return jsonify({
        'total_quizzes_taken': total_quizzes,
        'best_score': best_score,
        'latest_result': results_list[0] if results_list else None,
        'history': results_list
    }), 200
