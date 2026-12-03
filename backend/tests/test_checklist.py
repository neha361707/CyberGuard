from backend.tests.conftest import register_and_login

def test_checklist_default_seed_and_toggle(client):
    token, user = register_and_login(client, email='checkuser@test.local')
    headers = {'Authorization': f'Bearer {token}'}

    # Fetch initial checklist
    res = client.get('/api/checklist', headers=headers)
    assert res.status_code == 200
    data = res.get_json()
    assert data['total_items'] == 12
    assert data['completed_count'] == 0
    assert data['progress_percentage'] == 0.0

    # Toggle first item
    first_item_id = data['items'][0]['id']
    toggle_res = client.put(f'/api/checklist/{first_item_id}', headers=headers, json={'completed': True})
    assert toggle_res.status_code == 200
    toggle_data = toggle_res.get_json()
    assert toggle_data['completed_count'] == 1
    assert toggle_data['item']['completed'] is True
    assert toggle_data['progress_percentage'] > 0

    # Toggle off
    toggle_off = client.put(f'/api/checklist/{first_item_id}', headers=headers, json={'completed': False})
    assert toggle_off.status_code == 200
    assert toggle_off.get_json()['completed_count'] == 0
