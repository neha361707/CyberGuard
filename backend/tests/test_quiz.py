from backend.tests.conftest import register_and_login
from backend.services.seed_data import PHISHING_QUIZ_QUESTIONS

def test_quiz_lifecycle(client):
    token, user = register_and_login(client, email='quizuser@test.local')
    headers = {'Authorization': f'Bearer {token}'}

    # 1. Fetch questions
    q_res = client.get('/api/quiz/questions', headers=headers)
    assert q_res.status_code == 200
    q_data = q_res.get_json()
    assert q_data['total_questions'] == 10
    # Verify answers are NOT in the public question payload
    for q in q_data['questions']:
        assert 'correct_option' not in q

    # 2. Submit all correct answers
    correct_answers = {str(q['id']): q['correct_option'] for q in PHISHING_QUIZ_QUESTIONS}
    sub_res = client.post('/api/quiz/submit', headers=headers, json={'answers': correct_answers})
    assert sub_res.status_code == 201
    sub_data = sub_res.get_json()
    assert sub_data['result']['score'] == 10
    assert sub_data['result']['percentage'] == 100.0
    assert len(sub_data['feedback']) == 10

    # 3. Check quiz history
    hist_res = client.get('/api/quiz/history', headers=headers)
    assert hist_res.status_code == 200
    hist_data = hist_res.get_json()
    assert hist_data['total_quizzes_taken'] == 1
    assert hist_data['best_score'] == 10
