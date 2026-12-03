from backend.tests.conftest import register_and_login
from backend.services.seed_data import ASSESSMENT_QUESTIONS

def test_user_data_isolation(client):
    # Register User A and User B
    token_a, user_a = register_and_login(client, name="User A", email="usera@isolation.local")
    token_b, user_b = register_and_login(client, name="User B", email="userb@isolation.local")

    headers_a = {'Authorization': f'Bearer {token_a}'}
    headers_b = {'Authorization': f'Bearer {token_b}'}

    # User A submits an assessment
    answers_a = {q['id']: 'yes' for q in ASSESSMENT_QUESTIONS}
    sub_a = client.post('/api/assessment/submit', headers=headers_a, json={'answers': answers_a})
    assessment_a_id = sub_a.get_json()['assessment']['id']

    # User B should NOT be able to view User A's assessment
    view_attempt = client.get(f'/api/assessment/{assessment_a_id}', headers=headers_b)
    assert view_attempt.status_code == 404

    # User B's history should be empty
    hist_b = client.get('/api/assessment/history', headers=headers_b)
    assert hist_b.get_json()['total_assessments'] == 0

    # User B should NOT be able to toggle User A's checklist items
    items_a = client.get('/api/checklist', headers=headers_a).get_json()['items']
    item_a_id = items_a[0]['id']

    toggle_attempt = client.put(f'/api/checklist/{item_a_id}', headers=headers_b, json={'completed': True})
    assert toggle_attempt.status_code == 404

    # User A's item should remain uncompleted
    item_a_verify = client.get('/api/checklist', headers=headers_a).get_json()['items'][0]
    assert item_a_verify['completed'] is False
