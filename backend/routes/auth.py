import re
from flask import Blueprint, request, jsonify
from backend.database.db import db
from backend.models.user import User
from backend.models.checklist import ChecklistItem
from backend.services.seed_data import DEFAULT_CHECKLIST_ITEMS
from backend.utils.auth_middleware import generate_token, token_required

auth_bp = Blueprint('auth', __name__, url_prefix='/api/auth')

EMAIL_REGEX = r'^[\w\.-]+@[\w\.-]+\.\w+$'

def validate_email(email: str) -> bool:
    if not email or len(email) > 120:
        return False
    return bool(re.match(EMAIL_REGEX, email))


@auth_bp.route('/register', methods=['POST'])
def register():
    data = request.get_json() or {}
    name = data.get('name', '').strip()
    email = data.get('email', '').strip().lower()
    password = data.get('password', '')
    confirm_password = data.get('confirm_password', '')

    # Validations
    if not name or len(name) < 2:
        return jsonify({'error': 'Name must be at least 2 characters long'}), 400

    if not validate_email(email):
        return jsonify({'error': 'Please enter a valid email address'}), 400

    if not password or len(password) < 8:
        return jsonify({'error': 'Password must be at least 8 characters long'}), 400

    if password != confirm_password:
        return jsonify({'error': 'Password and confirmation password do not match'}), 400

    # Check duplicate
    existing_user = User.query.filter_by(email=email).first()
    if existing_user:
        return jsonify({'error': 'An account with this email already exists'}), 409

    try:
        new_user = User(name=name, email=email)
        new_user.set_password(password)
        db.session.add(new_user)
        db.session.flush() # get user ID

        # Initialize default 12 checklist items
        for item in DEFAULT_CHECKLIST_ITEMS:
            chk = ChecklistItem(
                user_id=new_user.id,
                item_key=item['item_key'],
                title=item['title'],
                category=item['category'],
                description=item['description'],
                completed=False
            )
            db.session.add(chk)

        db.session.commit()

        token = generate_token(new_user.id)
        return jsonify({
            'message': 'Account successfully registered',
            'token': token,
            'user': new_user.to_dict()
        }), 201

    except Exception as e:
        db.session.rollback()
        return jsonify({'error': 'Registration failed. Please try again.'}), 500


@auth_bp.route('/login', methods=['POST'])
def login():
    data = request.get_json() or {}
    email = data.get('email', '').strip().lower()
    password = data.get('password', '')

    if not email or not password:
        return jsonify({'error': 'Email and password are required'}), 400

    user = User.query.filter_by(email=email).first()
    if not user or not user.check_password(password):
        return jsonify({'error': 'Invalid email or password'}), 401

    token = generate_token(user.id)
    return jsonify({
        'message': 'Login successful',
        'token': token,
        'user': user.to_dict()
    }), 200


@auth_bp.route('/me', methods=['GET'])
@token_required
def get_me(current_user):
    return jsonify({'user': current_user.to_dict()}), 200


@auth_bp.route('/logout', methods=['POST'])
@token_required
def logout(current_user):
    return jsonify({'message': 'Logged out successfully'}), 200


@auth_bp.route('/password', methods=['PUT'])
@token_required
def change_password(current_user):
    data = request.get_json() or {}
    current_password = data.get('current_password', '')
    new_password = data.get('new_password', '')
    confirm_new_password = data.get('confirm_new_password', '')

    if not current_user.check_password(current_password):
        return jsonify({'error': 'Current password is incorrect'}), 400

    if not new_password or len(new_password) < 8:
        return jsonify({'error': 'New password must be at least 8 characters long'}), 400

    if new_password != confirm_new_password:
        return jsonify({'error': 'New passwords do not match'}), 400

    current_user.set_password(new_password)
    db.session.commit()
    return jsonify({'message': 'Password updated successfully'}), 200
