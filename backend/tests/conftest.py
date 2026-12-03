import sys
import os
import pytest

# Ensure cyberguard project root is in sys.path
BASE_DIR = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..'))
if BASE_DIR not in sys.path:
    sys.path.insert(0, BASE_DIR)

from backend.app import create_app
from backend.config import TestConfig
from backend.database.db import db
from backend.models.user import User

@pytest.fixture
def app():
    app = create_app(TestConfig)
    with app.app_context():
        db.create_all()
        yield app
        db.session.remove()
        db.drop_all()

@pytest.fixture
def client(app):
    return app.test_client()

@pytest.fixture
def runner(app):
    return app.test_cli_runner()

def register_and_login(client, name="Alice Security", email="alice@test.local", password="SecurePassword123!"):
    # Register
    reg_resp = client.post('/api/auth/register', json={
        'name': name,
        'email': email,
        'password': password,
        'confirm_password': password
    })
    token = reg_resp.get_json()['token']
    user = reg_resp.get_json()['user']
    return token, user
