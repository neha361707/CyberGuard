from backend.tests.conftest import register_and_login

def test_register_success(client):
    response = client.post('/api/auth/register', json={
        'name': 'Bob Tester',
        'email': 'bob@tester.local',
        'password': 'StrongPassword2026!',
        'confirm_password': 'StrongPassword2026!'
    })
    assert response.status_code == 201
    data = response.get_json()
    assert 'token' in data
    assert data['user']['email'] == 'bob@tester.local'
    assert data['user']['name'] == 'Bob Tester'


def test_register_duplicate_email(client):
    register_and_login(client, email='duplicate@test.local')
    response = client.post('/api/auth/register', json={
        'name': 'Duplicate User',
        'email': 'duplicate@test.local',
        'password': 'Password123!',
        'confirm_password': 'Password123!'
    })
    assert response.status_code == 409
    data = response.get_json()
    assert 'already exists' in data['error']


def test_register_password_mismatch(client):
    response = client.post('/api/auth/register', json={
        'name': 'Mismatch User',
        'email': 'mismatch@test.local',
        'password': 'Password123!',
        'confirm_password': 'DifferentPassword456!'
    })
    assert response.status_code == 400
    data = response.get_json()
    assert 'match' in data['error']


def test_login_success(client):
    register_and_login(client, email='loginuser@test.local', password='MyPassword123!')
    response = client.post('/api/auth/login', json={
        'email': 'loginuser@test.local',
        'password': 'MyPassword123!'
    })
    assert response.status_code == 200
    data = response.get_json()
    assert 'token' in data
    assert data['user']['email'] == 'loginuser@test.local'


def test_login_invalid_password(client):
    register_and_login(client, email='validuser@test.local', password='RightPassword123!')
    response = client.post('/api/auth/login', json={
        'email': 'validuser@test.local',
        'password': 'WrongPassword999!'
    })
    assert response.status_code == 401
    data = response.get_json()
    assert 'Invalid email or password' in data['error']


def test_get_me_protected_route(client):
    token, user = register_and_login(client, email='meuser@test.local')
    # Without token -> 401
    resp_no_token = client.get('/api/auth/me')
    assert resp_no_token.status_code == 401

    # With valid token -> 200
    resp_token = client.get('/api/auth/me', headers={'Authorization': f'Bearer {token}'})
    assert resp_token.status_code == 200
    assert resp_token.get_json()['user']['email'] == 'meuser@test.local'
