from backend.services.scoring_engine import calculate_assessment_scores
from backend.services.recommendation_engine import generate_recommendations
from backend.services.seed_data import ASSESSMENT_QUESTIONS

def test_perfect_score():
    # Answering 'yes' to all questions
    answers = {q['id']: 'yes' for q in ASSESSMENT_QUESTIONS}
    res = calculate_assessment_scores(answers)

    assert res['password_score'] == 100.0
    assert res['account_score'] == 100.0
    assert res['device_score'] == 100.0
    assert res['phishing_score'] == 100.0
    assert res['browsing_score'] == 100.0
    assert res['overall_score'] == 100.0
    assert res['status_level'] == 'Excellent'
    assert len(res['strengths']) == 5


def test_zero_score():
    # Answering 'no' to all questions
    answers = {q['id']: 'no' for q in ASSESSMENT_QUESTIONS}
    res = calculate_assessment_scores(answers)

    assert res['password_score'] == 0.0
    assert res['account_score'] == 0.0
    assert res['device_score'] == 0.0
    assert res['phishing_score'] == 0.0
    assert res['browsing_score'] == 0.0
    assert res['overall_score'] == 0.0
    assert res['status_level'] == 'Needs Improvement'
    assert len(res['weaknesses']) == 5


def test_mixed_weighted_score():
    answers = {q['id']: 'sometimes' for q in ASSESSMENT_QUESTIONS}
    res = calculate_assessment_scores(answers)

    assert res['password_score'] == 50.0
    assert res['account_score'] == 50.0
    assert res['device_score'] == 50.0
    assert res['phishing_score'] == 50.0
    assert res['browsing_score'] == 50.0
    assert res['overall_score'] == 50.0
    assert res['status_level'] == 'Moderate'


def test_dynamic_recommendations():
    # User with no 2FA and no backups
    answers = {
        'acc_2fa': 'no',
        'dev_backups': 'no',
        'pwd_unique': 'no',
        'phish_verify_links': 'yes'
    }
    recs = generate_recommendations(answers)
    rec_ids = [r['id'] for r in recs]

    assert 'rec_2fa_high' in rec_ids
    assert 'rec_backups' in rec_ids
    assert 'rec_pwd_unique' in rec_ids
    assert recs[0]['priority'] == 'HIGH'
