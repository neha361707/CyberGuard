from functools import wraps
from datetime import datetime, timezone, timedelta
import jwt
from flask import request, jsonify, current_app
from backend.database.db import db
from backend.models.user import User

def generate_token(user_id: int) -> str:
    secret = current_app.config['JWT_SECRET_KEY']
    expires_hours = current_app.config.get('JWT_ACCESS_TOKEN_EXPIRES_HOURS', 24)
    payload = {
        'sub': str(user_id),
        'iat': datetime.now(timezone.utc),
        'exp': datetime.now(timezone.utc) + timedelta(hours=expires_hours)
    }
    return jwt.encode(payload, secret, algorithm='HS256')


def token_required(f):
    @wraps(f)
    def decorated(*args, **kwargs):
        auth_header = request.headers.get('Authorization')
        if not auth_header:
            return jsonify({'error': 'Authorization header is missing'}), 401

        parts = auth_header.split()
        if len(parts) != 2 or parts[0].lower() != 'bearer':
            return jsonify({'error': 'Invalid Authorization header format. Expected "Bearer <token>"'}), 401

        token = parts[1]
        try:
            payload = jwt.decode(
                token,
                current_app.config['JWT_SECRET_KEY'],
                algorithms=['HS256']
            )
            user_id = int(payload['sub'])
            current_user = db.session.get(User, user_id)
            if not current_user:
                return jsonify({'error': 'User associated with token no longer exists'}), 401
        except jwt.ExpiredSignatureError:
            return jsonify({'error': 'Session token has expired. Please log in again.'}), 401
        except (jwt.InvalidTokenError, Exception) as err:
            return jsonify({'error': f'Invalid authentication token: {str(err)}'}), 401

        return f(current_user, *args, **kwargs)
    return decorated
