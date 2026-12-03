from typing import Dict, List, Any
from backend.services.seed_data import ASSESSMENT_QUESTIONS

# Category Weights
WEIGHTS = {
    'password_score': 0.25,
    'account_score': 0.25,
    'device_score': 0.20,
    'phishing_score': 0.20,
    'browsing_score': 0.10
}

CATEGORY_NAMES = {
    'password_score': 'Password Security',
    'account_score': 'Account Security',
    'device_score': 'Device Security',
    'phishing_score': 'Phishing Awareness',
    'browsing_score': 'Safe Browsing'
}

def get_status_level(overall_score: float) -> str:
    if overall_score >= 90.0:
        return "Excellent"
    elif overall_score >= 75.0:
        return "Good"
    elif overall_score >= 50.0:
        return "Moderate"
    else:
        return "Needs Improvement"


def calculate_assessment_scores(answers_dict: Dict[str, str]) -> Dict[str, Any]:
    """
    Calculates category-wise and overall weighted scores from answers.
    answers_dict format: { 'pwd_unique': 'yes', 'pwd_length': 'sometimes', ... }
    """
    # Build lookup map of questions
    q_map = {q['id']: q for q in ASSESSMENT_QUESTIONS}

    category_earned = {cat: 0.0 for cat in WEIGHTS}
    category_max = {cat: 0.0 for cat in WEIGHTS}
    processed_answers = []

    for q_id, q_data in q_map.items():
        category = q_data['category']
        selected_choice = answers_dict.get(q_id, 'no').lower()

        # Find score value for choice
        choice_score = 0.0
        for opt in q_data['options']:
            if opt['value'] == selected_choice:
                choice_score = opt['score']
                break

        category_earned[category] += choice_score
        category_max[category] += 1.0

        processed_answers.append({
            'question_id': q_id,
            'category': category,
            'selected_choice': selected_choice,
            'score_value': choice_score
        })

    # Compute percentage per category
    category_scores = {}
    for cat in WEIGHTS:
        if category_max[cat] > 0:
            pct = (category_earned[cat] / category_max[cat]) * 100.0
        else:
            pct = 0.0
        category_scores[cat] = round(pct, 1)

    # Compute weighted overall score
    overall = sum(category_scores[cat] * WEIGHTS[cat] for cat in WEIGHTS)
    overall = round(max(0.0, min(100.0, overall)), 1)
    status_level = get_status_level(overall)

    # Identify Strengths (>= 75%) and Weak Areas (< 65%)
    strengths = []
    weaknesses = []

    for cat, score in category_scores.items():
        name = CATEGORY_NAMES[cat]
        if score >= 75.0:
            strengths.append({
                'category': cat,
                'name': name,
                'score': score,
                'badge': 'Strong Posture',
                'description': f'Excellent habits demonstrated in {name}.'
            })
        elif score < 65.0:
            weaknesses.append({
                'category': cat,
                'name': name,
                'score': score,
                'badge': 'Attention Required',
                'description': f'Vulnerabilities identified in {name}; follow recommended actions.'
            })

    # If no weaknesses, add a supportive note
    if not weaknesses and overall >= 75:
        weaknesses.append({
            'category': 'general',
            'name': 'Continuous Vigilance',
            'score': overall,
            'badge': 'Maintain Habits',
            'description': 'No critical weak areas detected. Keep monitoring emerging cyber threats.'
        })

    return {
        'password_score': category_scores['password_score'],
        'account_score': category_scores['account_score'],
        'device_score': category_scores['device_score'],
        'phishing_score': category_scores['phishing_score'],
        'browsing_score': category_scores['browsing_score'],
        'overall_score': overall,
        'status_level': status_level,
        'category_breakdown': [
            {
                'key': cat,
                'name': CATEGORY_NAMES[cat],
                'weight_percentage': int(WEIGHTS[cat] * 100),
                'score': category_scores[cat],
                'earned_points': round(category_earned[cat], 1),
                'total_questions': int(category_max[cat])
            }
            for cat in WEIGHTS
        ],
        'strengths': strengths,
        'weaknesses': weaknesses,
        'processed_answers': processed_answers
    }
